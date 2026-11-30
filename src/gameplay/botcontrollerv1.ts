// src/gameplay/BotController.ts
import { f32, FL_DUCKING, FL_ONGROUND, HULL_DUCK, HULL_STAND, IN_DUCK, IN_JUMP } from '../core/constants';
import {
  ACTOR_F32_BASE_INDEX,
  ACTOR_F32_STRIDE,
  ACTOR_I32_BASE_INDEX,
  ACTOR_I32_STRIDE,
  ActorF32,
  ActorI32,
  HitGroup,
  MAX_ACTORS,
  PhysicsMemoryAbi,
  TeamId,
} from '../core/memoryAbi';
import {
  computeAngleVectors,
  GoldSrcPhysicsEngine,
  IN_ATTACK,
  Vec3,
  WeaponSlot,
} from '../physics/GoldSrcPhysicsEngine';
import { getWeaponSpec, WeaponId } from './WeaponCatalog';

export type NavFlag =
  | 'ct_spawn'
  | 't_spawn'
  | 'bombsite_a'
  | 'bombsite_b'
  | 'mid'
  | 'long_a'
  | 'short_a'
  | 'tunnels'
  | 'sniper'
  | 'jump'
  | 'crouch'
  | string;

export interface NavEdge {
  to: number;
  cost?: number;
  jump?: boolean;
  crouch?: boolean;
}

export interface NavWaypoint {
  id: number;
  x: number;
  y: number;
  z: number;
  radius?: number;
  flags?: NavFlag[];
  edges: NavEdge[];
}

export interface MapNavGraph {
  waypoints: NavWaypoint[];
}

export interface BotFiredEvent {
  shooterId: number;
  origin: Vec3;
  hitPoint: Vec3;
  slot: number;
  weaponId: WeaponId;
  hitActorId?: number;
  hitGroup?: HitGroup;
  killed: boolean;
}

export interface BotControllerCallbacks {
  onBotFired?: (event: BotFiredEvent) => void;
  onObjectiveComplete?: (actorId: number, team: TeamId) => void;
}

interface BotBrain {
  path: number[];
  pathCursor: number;
  repathTick: number;
  targetActorId: number;
  lastKnownTargetPos: Vec3 | null;
  lastSawTargetTick: number;
  heardPos: Vec3 | null;
  heardUntilTick: number;
  nextFireTick: number;
  burstShotsLeft: number;
  strafeDir: -1 | 0 | 1;
  nextStrafeTick: number;
  stuckTicks: number;
  lastCheckTick: number;
  lastCheckX: number;
  lastCheckY: number;
  primaryWeapon: WeaponId;
  secondaryWeapon: WeaponId;
  activeWeapon: WeaponId;
  patrolBias: number;
}

function wrapAngleRad(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function approachAngleRad(current: number, target: number, maxStep: number): number {
  const diff = wrapAngleRad(target - current);
  if (Math.abs(diff) <= maxStep) return wrapAngleRad(target);
  return wrapAngleRad(current + Math.sign(diff) * maxStep);
}

export class BotController1 {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly callbacks: BotControllerCallbacks;
  private readonly brains = new Map<number, BotBrain>();
  private readonly actorWeaponMap = new Map<number, WeaponId>();

  private navGraph: MapNavGraph = { waypoints: [] };
  private waypointById = new Map<number, NavWaypoint>();
  private accuracy = 0.55; // 0..1
  private medievalMode = false;

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    callbacks: BotControllerCallbacks = {},
  ) {
    this.abi = abi;
    this.physics = physics;
    this.callbacks = callbacks;
  }

  public setNavGraph(graph: MapNavGraph): void {
    this.navGraph = graph ?? { waypoints: [] };
    this.waypointById.clear();
    for (let i = 0; i < this.navGraph.waypoints.length; i++) {
      const wp = this.navGraph.waypoints[i];
      this.waypointById.set(wp.id, wp);
    }
    this.reset();
  }

  public setAccuracy(accuracyPct: number): void {
    this.accuracy = Math.max(0, Math.min(1, accuracyPct / 100));
  }

  public setMedievalMode(enabled: boolean): void {
    if (this.medievalMode === enabled) return;
    this.medievalMode = enabled;
    this.reset();
  }

  /** Clear cached paths, targets, and fire cooldowns on map reload or round restart */
  public reset(): void {
    this.brains.clear();
    this.actorWeaponMap.clear();
  }

  public getActorWeaponsMap(): ReadonlyMap<number, WeaponId> {
    return this.actorWeaponMap;
  }

  public notifySoundEvent(
    sourceActorId: number,
    origin: Vec3,
    radiusHu: number,
    tick: number,
  ): void {
    if (radiusHu <= 0) return;
    const f32Arr = this.abi.f32;
    const i32Arr = this.abi.i32;
    const sourceTeam =
      sourceActorId >= 0 && sourceActorId < MAX_ACTORS
        ? (i32Arr[ACTOR_I32_BASE_INDEX + sourceActorId * ACTOR_I32_STRIDE + ActorI32.TEAM] as TeamId)
        : TeamId.SPEC;

    for (let id = 1; id < MAX_ACTORS; id++) {
      if (id === sourceActorId) continue;
      const idxI = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (i32Arr[idxI + ActorI32.ACTIVE] !== 1 || i32Arr[idxI + ActorI32.ALIVE] !== 1) continue;
      const team = i32Arr[idxI + ActorI32.TEAM] as TeamId;
      if (team === TeamId.SPEC || team === sourceTeam) continue;

      const idxF = ACTOR_F32_BASE_INDEX + id * ACTOR_F32_STRIDE;
      const dist = Math.hypot(
        f32Arr[idxF + ActorF32.POS_X] - origin.x,
        f32Arr[idxF + ActorF32.POS_Y] - origin.y,
        f32Arr[idxF + ActorF32.POS_Z] - origin.z,
      );
      if (dist <= radiusHu) {
        const brain = this.getOrCreateBrain(id, team, tick);
        brain.heardPos = { x: origin.x, y: origin.y, z: origin.z };
        brain.heardUntilTick = tick + 320;
      }
    }
  }

  public stepTick(tick: number): void {
    const f32Arr = this.abi.f32;
    const i32Arr = this.abi.i32;

    for (let id = 1; id < MAX_ACTORS; id++) {
      const idxI = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      const active = i32Arr[idxI + ActorI32.ACTIVE] === 1;
      const alive = i32Arr[idxI + ActorI32.ALIVE] === 1;
      const team = i32Arr[idxI + ActorI32.TEAM] as TeamId;

      if (!active || !alive || team === TeamId.SPEC) {
        this.brains.delete(id);
        this.actorWeaponMap.delete(id);
        continue;
      }

      const idxF = ACTOR_F32_BASE_INDEX + id * ACTOR_F32_STRIDE;
      const brain = this.getOrCreateBrain(id, team, tick);

      const bx = f32Arr[idxF + ActorF32.POS_X];
      const by = f32Arr[idxF + ActorF32.POS_Y];
      const bz = f32Arr[idxF + ActorF32.POS_Z];
      const viewOfs =
        f32Arr[idxF + ActorF32.VIEW_OFS_Z] > 4
          ? f32Arr[idxF + ActorF32.VIEW_OFS_Z]
          : HULL_STAND.eyeZ;
      const eye: Vec3 = { x: bx, y: by, z: bz + viewOfs };
      let yaw = f32Arr[idxF + ActorF32.YAW];
      let pitch = f32Arr[idxF + ActorF32.PITCH];

      // 1. Scan for visible enemies (3D LOS + FOV cone + 360° close-range hearing)
      const visible = this.findBestVisibleEnemy(id, team, eye, yaw);
      if (visible) {
        brain.targetActorId = visible.actorId;
        brain.lastKnownTargetPos = { ...visible.aimPos };
        brain.lastSawTargetTick = tick;
      } else {
        brain.targetActorId = -1;
      }

      // 2. Select active weapon & slot for current range / mode
      const enemyDist = visible
        ? visible.dist
        : brain.lastKnownTargetPos
          ? Math.hypot(brain.lastKnownTargetPos.x - bx, brain.lastKnownTargetPos.y - by)
          : 600;

      if (this.medievalMode) {
        brain.activeWeapon = enemyDist > 260 ? 'longbow' : 'broadsword';
      } else if (enemyDist < 85 && visible) {
        brain.activeWeapon = 'knife';
      } else {
        brain.activeWeapon = brain.primaryWeapon;
      }

      const activeSpec = getWeaponSpec(brain.activeWeapon);
      const slot: WeaponSlot =
        activeSpec.slot === 1 || activeSpec.slot === 2 || activeSpec.slot === 3 || activeSpec.slot === 5
          ? activeSpec.slot
          : 1;
      i32Arr[idxI + ActorI32.ACTIVE_SLOT] = slot;
      this.actorWeaponMap.set(id, brain.activeWeapon);

      // 3. Compute steering & movement intent
      let fmove = 0;
      let smove = 0;
      let buttons = 0;
      let desiredYaw = yaw;
      let desiredPitch = 0;

      if (visible) {
        const dx = visible.aimPos.x - eye.x;
        const dy = visible.aimPos.y - eye.y;
        const dz = visible.aimPos.z - eye.z;
        const horiz = Math.max(1, Math.hypot(dx, dy));

        desiredYaw = Math.atan2(dy, dx);
        // Source pitch convention: negative looks UP, positive looks DOWN
        desiredPitch = Math.max(-1.35, Math.min(1.35, -Math.atan2(dz, horiz)));

        if (tick >= brain.nextStrafeTick) {
          const choices: Array<-1 | 0 | 1> = [-1, 1, -1, 1, 0];
          brain.strafeDir = choices[(id + Math.floor(tick / 35)) % choices.length];
          brain.nextStrafeTick = tick + 32 + ((id * 11) % 38);
        }

        if (this.medievalMode && brain.activeWeapon === 'broadsword') {
          fmove = activeSpec.maxSpeed;
          smove = brain.strafeDir * 110;
        } else if (visible.dist > 560) {
          fmove = activeSpec.maxSpeed * 0.92;
          smove = brain.strafeDir * 150;
        } else if (visible.dist < 170) {
          fmove = -activeSpec.maxSpeed * 0.55;
          smove = brain.strafeDir * 185;
        } else {
          // Tactical counter-strafe duel
          fmove = brain.burstShotsLeft > 0 ? 0 : 75;
          smove = brain.strafeDir * (brain.burstShotsLeft > 0 ? 90 : 195);
        }
      } else {
        // Navigate toward last seen enemy, gunfire sound, or map NavGraph objective
        const navGoal = this.resolveNavigationTarget(id, team, bx, by, bz, brain, tick);
        if (navGoal) {
          const dx = navGoal.x - bx;
          const dy = navGoal.y - by;
          const dz = navGoal.z - bz;
          const horiz = Math.max(1, Math.hypot(dx, dy));
          desiredYaw = Math.atan2(dy, dx);
          desiredPitch = Math.max(-0.45, Math.min(0.45, -Math.atan2(dz, horiz) * 0.35));
          fmove = activeSpec.maxSpeed;
          if (navGoal.jump) {
            buttons |= IN_JUMP;
          }
        } else {
          // Fallback perimeter roam so bots never stand frozen even on empty navgraphs
          desiredYaw = wrapAngleRad(yaw + 0.015 * brain.patrolBias);
          desiredPitch = 0;
          fmove = activeSpec.maxSpeed * 0.85;
        }
      }

      // 4. Obstacle & ledge unstuck recovery (crouch-jump + lateral sidestep)
      if (tick - brain.lastCheckTick >= 24) {
        const moved = Math.hypot(bx - brain.lastCheckX, by - brain.lastCheckY);
        if (Math.abs(fmove) > 40 && moved < 14) {
          brain.stuckTicks += 24;
          brain.strafeDir = brain.strafeDir >= 0 ? -1 : 1;
          brain.path = []; // force fresh route on next tick
        } else {
          brain.stuckTicks = 0;
        }
        brain.lastCheckTick = tick;
        brain.lastCheckX = bx;
        brain.lastCheckY = by;
      }

      if (brain.stuckTicks >= 24) {
        buttons |= IN_JUMP | IN_DUCK;
        smove = brain.strafeDir * 220;
      }

      // 5. Smooth aim rotation scaled by bot accuracy skill
      const turnRate = visible
        ? 0.075 + this.accuracy * 0.14
        : 0.065 + this.accuracy * 0.05;
      yaw = approachAngleRad(yaw, desiredYaw, turnRate);
      pitch = pitch + (desiredPitch - pitch) * Math.min(1, 0.16 + this.accuracy * 0.22);

      // 6. Attack execution when enemy is in sight and aim error is within engagement cone
      if (visible && tick >= brain.nextFireTick) {
        const yawErr = Math.abs(wrapAngleRad(desiredYaw - yaw));
        const maxEngageCone = 0.34 - this.accuracy * 0.14; // ~11°–19°
        if (yawErr <= maxEngageCone && visible.dist <= activeSpec.range) {
          buttons |= IN_ATTACK;
          this.executeBotAttack(id, eye, yaw, pitch, slot, activeSpec, brain, tick);
        }
      }

      this.physics.setActorInput(id, {
        fmove,
        smove,
        yaw,
        pitch,
        buttons,
      });
    }
  }

  private getOrCreateBrain(actorId: number, team: TeamId, tick: number): BotBrain {
    let brain = this.brains.get(actorId);
    if (brain) return brain;

    const i32Arr = this.abi.i32;
    const f32Arr = this.abi.f32;
    const idxI = ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE;
    const idxF = ACTOR_F32_BASE_INDEX + actorId * ACTOR_F32_STRIDE;
    const cash = i32Arr[idxI + ActorI32.CASH];

    let primaryWeapon: WeaponId;
    let secondaryWeapon: WeaponId;

    if (this.medievalMode) {
      primaryWeapon = actorId % 3 === 0 ? 'longbow' : 'broadsword';
      secondaryWeapon = 'shield';
    } else if (team === TeamId.T) {
      secondaryWeapon = cash >= 1450 ? 'deagle' : 'glock18';
      if (cash >= 4750 && actorId % 5 === 0) primaryWeapon = 'awp';
      else if (cash >= 2500) primaryWeapon = 'ak47';
      else if (cash >= 1500) primaryWeapon = 'mp5';
      else primaryWeapon = secondaryWeapon;
    } else {
      secondaryWeapon = cash >= 1450 ? 'deagle' : 'usp';
      if (cash >= 4750 && actorId % 5 === 1) primaryWeapon = 'awp';
      else if (cash >= 3100) primaryWeapon = 'm4a1';
      else if (cash >= 2250) primaryWeapon = 'famas';
      else if (cash >= 1500) primaryWeapon = 'mp5';
      else primaryWeapon = secondaryWeapon;
    }

    brain = {
      path: [],
      pathCursor: 0,
      repathTick: tick,
      targetActorId: -1,
      lastKnownTargetPos: null,
      lastSawTargetTick: -9999,
      heardPos: null,
      heardUntilTick: -9999,
      nextFireTick: tick + 15 + ((actorId * 7) % 25),
      burstShotsLeft: 0,
      strafeDir: actorId % 2 === 0 ? 1 : -1,
      nextStrafeTick: tick + 30,
      stuckTicks: 0,
      lastCheckTick: tick,
      lastCheckX: f32Arr[idxF + ActorF32.POS_X],
      lastCheckY: f32Arr[idxF + ActorF32.POS_Y],
      primaryWeapon,
      secondaryWeapon,
      activeWeapon: primaryWeapon,
      patrolBias: actorId % 2 === 0 ? 1 : -1,
    };

    this.brains.set(actorId, brain);
    this.actorWeaponMap.set(actorId, primaryWeapon);
    return brain;
  }

  private findBestVisibleEnemy(
    botId: number,
    botTeam: TeamId,
    eye: Vec3,
    botYaw: number,
  ): { actorId: number; aimPos: Vec3; dist: number } | null {
    const f32Arr = this.abi.f32;
    const i32Arr = this.abi.i32;
    const fwdX = Math.cos(botYaw);
    const fwdY = Math.sin(botYaw);

    let best: { actorId: number; aimPos: Vec3; dist: number } | null = null;
    let bestScore = Infinity;

    for (let other = 0; other < MAX_ACTORS; other++) {
      if (other === botId) continue;
      const idxI = ACTOR_I32_BASE_INDEX + other * ACTOR_I32_STRIDE;
      if (i32Arr[idxI + ActorI32.ACTIVE] !== 1 || i32Arr[idxI + ActorI32.ALIVE] !== 1) continue;

      const otherTeam = i32Arr[idxI + ActorI32.TEAM] as TeamId;
      if (otherTeam === TeamId.SPEC || otherTeam === botTeam) continue;

      const idxF = ACTOR_F32_BASE_INDEX + other * ACTOR_F32_STRIDE;
      const ox = f32Arr[idxF + ActorF32.POS_X];
      const oy = f32Arr[idxF + ActorF32.POS_Y];
      const oz = f32Arr[idxF + ActorF32.POS_Z];
      const ducking = (i32Arr[idxI + ActorI32.FLAGS] & FL_DUCKING) !== 0;
      const halfZ = ducking ? HULL_DUCK.hz : HULL_STAND.hz;
      const aimZ = oz - halfZ + (ducking ? 24 : 48); // upper chest / neck height

      const dx = ox - eye.x;
      const dy = oy - eye.y;
      const dz = aimZ - eye.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 3800 || dist < 1) continue;

      const horiz = Math.hypot(dx, dy);
      const facingDot = horiz > 1e-3 ? (dx * fwdX + dy * fwdY) / horiz : 1;

      // 360° close-quarters awareness (< 320u), otherwise ~210° forward vision cone
      if (dist > 320 && facingDot < -0.25) continue;

      const dir: Vec3 = { x: dx / dist, y: dy / dist, z: dz / dist };
      const trace = this.physics.traceRayWithActors(eye, dir, dist + 24, botId);

      // Visible if ray strikes the target actor or reaches target center without hitting a solid wall
      const hasLos = trace.actorId === other || trace.distance >= dist - 28;
      if (!hasLos) continue;

      const score = dist * (1.35 - Math.max(0, facingDot) * 0.35);
      if (score < bestScore) {
        bestScore = score;
        best = { actorId: other, aimPos: { x: ox, y: oy, z: aimZ }, dist };
      }
    }

    return best;
  }

  private resolveNavigationTarget(
    botId: number,
    botTeam: TeamId,
    bx: number,
    by: number,
    bz: number,
    brain: BotBrain,
    tick: number,
  ): { x: number; y: number; z: number; jump?: boolean } | null {
    // Priority 1: Recent last-seen enemy position (within 4.5s)
    if (brain.lastKnownTargetPos && tick - brain.lastSawTargetTick < 450) {
      const d = Math.hypot(brain.lastKnownTargetPos.x - bx, brain.lastKnownTargetPos.y - by);
      if (d > 48) {
        return brain.lastKnownTargetPos;
      }
      brain.lastKnownTargetPos = null;
    }

    // Priority 2: Recent gunfire sound alert
    if (brain.heardPos && tick < brain.heardUntilTick) {
      const d = Math.hypot(brain.heardPos.x - bx, brain.heardPos.y - by);
      if (d > 72) {
        return brain.heardPos;
      }
      brain.heardPos = null;
    }

    // Priority 3: MapNavGraph A* waypoint routing
    if (this.navGraph.waypoints.length > 0) {
      if (
        brain.path.length === 0 ||
        brain.pathCursor >= brain.path.length ||
        tick >= brain.repathTick
      ) {
        const startWp = this.findNearestWaypoint(bx, by, bz);
        const goalWp = this.pickGoalWaypoint(botId, botTeam, startWp?.id ?? -1, tick);
        if (startWp && goalWp) {
          brain.path = this.findAStarPath(startWp.id, goalWp.id);
          brain.pathCursor = 0;
          brain.repathTick = tick + 420 + ((botId * 23) % 180);
        }
      }

      if (brain.path.length > 0 && brain.pathCursor < brain.path.length) {
        const wp = this.waypointById.get(brain.path[brain.pathCursor]);
        if (wp) {
          const reachRadius = (wp.radius ?? 48) + 26;
          const distXY = Math.hypot(wp.x - bx, wp.y - by);
          const distZ = Math.abs(wp.z - bz);
          if (distXY <= reachRadius && distZ <= 120) {
            brain.pathCursor++;
            if (brain.pathCursor < brain.path.length) {
              const nextWp = this.waypointById.get(brain.path[brain.pathCursor]);
              if (nextWp) {
                return {
                  x: nextWp.x,
                  y: nextWp.y,
                  z: nextWp.z,
                  jump: nextWp.flags?.includes('jump'),
                };
              }
            }
          } else {
            return {
              x: wp.x,
              y: wp.y,
              z: wp.z,
              jump: wp.flags?.includes('jump'),
            };
          }
        }
      }
    }

    // Priority 4: Direct pursuit toward nearest living enemy actor (for open surf decks / arenas)
    const enemyPos = this.findNearestEnemyPosition(botId, botTeam, bx, by);
    if (enemyPos) {
      return enemyPos;
    }

    return null;
  }

  private findNearestEnemyPosition(
    botId: number,
    botTeam: TeamId,
    bx: number,
    by: number,
  ): Vec3 | null {
    const f32Arr = this.abi.f32;
    const i32Arr = this.abi.i32;
    let bestPos: Vec3 | null = null;
    let bestDist = Infinity;

    for (let other = 0; other < MAX_ACTORS; other++) {
      if (other === botId) continue;
      const idxI = ACTOR_I32_BASE_INDEX + other * ACTOR_I32_STRIDE;
      if (i32Arr[idxI + ActorI32.ACTIVE] !== 1 || i32Arr[idxI + ActorI32.ALIVE] !== 1) continue;
      const otherTeam = i32Arr[idxI + ActorI32.TEAM] as TeamId;
      if (otherTeam === TeamId.SPEC || otherTeam === botTeam) continue;

      const idxF = ACTOR_F32_BASE_INDEX + other * ACTOR_F32_STRIDE;
      const ox = f32Arr[idxF + ActorF32.POS_X];
      const oy = f32Arr[idxF + ActorF32.POS_Y];
      const oz = f32Arr[idxF + ActorF32.POS_Z];
      const d = Math.hypot(ox - bx, oy - by);
      if (d < bestDist) {
        bestDist = d;
        bestPos = { x: ox, y: oy, z: oz };
      }
    }
    return bestPos;
  }

  private findNearestWaypoint(x: number, y: number, z: number): NavWaypoint | null {
    let best: NavWaypoint | null = null;
    let bestScore = Infinity;
    for (let i = 0; i < this.navGraph.waypoints.length; i++) {
      const wp = this.navGraph.waypoints[i];
      const dXY = Math.hypot(wp.x - x, wp.y - y);
      const dZ = Math.abs(wp.z - z) * 2.2;
      const score = dXY + dZ;
      if (score < bestScore) {
        bestScore = score;
        best = wp;
      }
    }
    return best;
  }

  private pickGoalWaypoint(
    botId: number,
    botTeam: TeamId,
    excludeId: number,
    tick: number,
  ): NavWaypoint | null {
    const wps = this.navGraph.waypoints;
    if (wps.length === 0) return null;
    if (wps.length === 1) return wps[0];

    const preferredFlags: NavFlag[] =
      botTeam === TeamId.T
        ? ['bombsite_a', 'bombsite_b', 'mid', 'ct_spawn', 't_spawn']
        : ['bombsite_a', 'bombsite_b', 'mid', 't_spawn', 'ct_spawn'];

    const candidates = wps.filter(
      (w) =>
        w.id !== excludeId &&
        w.flags !== undefined &&
        w.flags.some((f) => preferredFlags.includes(f)),
    );
    const pool = candidates.length > 0 ? candidates : wps.filter((w) => w.id !== excludeId);
    const pickIdx = (botId * 7 + Math.floor(tick / 120)) % pool.length;
    return pool[pickIdx] ?? wps[0];
  }

  private findAStarPath(startId: number, goalId: number): number[] {
    if (startId === goalId) return [goalId];
    const start = this.waypointById.get(startId);
    const goal = this.waypointById.get(goalId);
    if (!start || !goal) return [goalId];

    const open = new Set<number>([startId]);
    const cameFrom = new Map<number, number>();
    const gScore = new Map<number, number>([[startId, 0]]);
    const fScore = new Map<number, number>([
      [startId, Math.hypot(goal.x - start.x, goal.y - start.y, goal.z - start.z)],
    ]);

    let guard = 0;
    while (open.size > 0 && guard++ < 256) {
      let currentId = -1;
      let lowestF = Infinity;
      for (const id of open) {
        const f = fScore.get(id) ?? Infinity;
        if (f < lowestF) {
          lowestF = f;
          currentId = id;
        }
      }
      if (currentId === -1) break;
      if (currentId === goalId) {
        const path = [currentId];
        let cur = currentId;
        while (cameFrom.has(cur)) {
          cur = cameFrom.get(cur)!;
          path.push(cur);
        }
        path.reverse();
        return path;
      }

      open.delete(currentId);
      const curWp = this.waypointById.get(currentId);
      if (!curWp) continue;

      for (let i = 0; i < curWp.edges.length; i++) {
        const edge = curWp.edges[i];
        const neighbor = this.waypointById.get(edge.to);
        if (!neighbor) continue;

        const stepCost =
          edge.cost ??
          Math.hypot(neighbor.x - curWp.x, neighbor.y - curWp.y, neighbor.z - curWp.z);
        const tentativeG = (gScore.get(currentId) ?? Infinity) + stepCost;
        if (tentativeG < (gScore.get(edge.to) ?? Infinity)) {
          cameFrom.set(edge.to, currentId);
          gScore.set(edge.to, tentativeG);
          const h = Math.hypot(goal.x - neighbor.x, goal.y - neighbor.y, goal.z - neighbor.z);
          fScore.set(edge.to, tentativeG + h);
          open.add(edge.to);
        }
      }
    }

    return [goalId];
  }

  private executeBotAttack(
    botId: number,
    eye: Vec3,
    yaw: number,
    pitch: number,
    slot: number,
    spec: ReturnType<typeof getWeaponSpec>,
    brain: BotBrain,
    tick: number,
  ): void {
    const { forward, right, up } = computeAngleVectors(pitch, yaw, 0);

    // Scale inaccuracy cone from BotMatchConfig accuracyPct (0..100%)
    const jitterScale = (1 - this.accuracy) * 0.11 + 0.008 + spec.baseSpreadRad;
    const jx = (Math.random() - 0.5) * 2 * jitterScale;
    const jy = (Math.random() - 0.5) * 2 * jitterScale;

    const dx = forward.x + right.x * jx + up.x * jy;
    const dy = forward.y + right.y * jx + up.y * jy;
    const dz = forward.z + right.z * jx + up.z * jy;
    const inv = 1 / Math.max(1e-6, Math.hypot(dx, dy, dz));
    const shotDir: Vec3 = { x: f32(dx * inv), y: f32(dy * inv), z: f32(dz * inv) };

    const muzzleOrigin: Vec3 = {
      x: f32(eye.x + forward.x * 22 + right.x * 6),
      y: f32(eye.y + forward.y * 22 + right.y * 6),
      z: f32(eye.z + forward.z * 22 - 4),
    };

    const pellets = spec.pellets ?? 1;
    for (let p = 0; p < pellets; p++) {
      const pDir: Vec3 =
        p === 0
          ? shotDir
          : (() => {
              const sx = (Math.random() - 0.5) * 0.12;
              const sy = (Math.random() - 0.5) * 0.12;
              const rx = shotDir.x + right.x * sx + up.x * sy;
              const ry = shotDir.y + right.y * sx + up.y * sy;
              const rz = shotDir.z + right.z * sx + up.z * sy;
              const il = 1 / Math.max(1e-6, Math.hypot(rx, ry, rz));
              return { x: f32(rx * il), y: f32(ry * il), z: f32(rz * il) };
            })();

      const hit = this.physics.traceRayWithActors(eye, pDir, spec.range, botId);
      const hitPoint: Vec3 = hit.hit
        ? hit.point
        : {
            x: f32(eye.x + pDir.x * Math.min(spec.range, 2400)),
            y: f32(eye.y + pDir.y * Math.min(spec.range, 2400)),
            z: f32(eye.z + pDir.z * Math.min(spec.range, 2400)),
          };

      if (hit.hit && hit.actorId !== undefined) {
        const hitGroup = hit.hitGroup ?? HitGroup.CHEST;
        const res = this.physics.applyActorDamage(
          hit.actorId,
          spec.damage,
          hitGroup,
          spec.armorRatio,
          hitPoint,
          pDir,
          spec.impulse,
        );
        this.callbacks.onBotFired?.({
          shooterId: botId,
          origin: muzzleOrigin,
          hitPoint,
          slot,
          weaponId: brain.activeWeapon,
          hitActorId: hit.actorId,
          hitGroup,
          killed: res.killed,
        });
      } else {
        if (hit.hit && hit.kind === 'rigidBody' && hit.body) {
          this.physics.applyPointImpulse(hit.body, hitPoint, pDir, spec.impulse, spec.damage);
        }
        if (p === 0) {
          this.callbacks.onBotFired?.({
            shooterId: botId,
            origin: muzzleOrigin,
            hitPoint,
            slot,
            weaponId: brain.activeWeapon,
            killed: false,
          });
        }
      }
    }

    // Cadence: burst rifles fire 2-3 quick shots, then pause briefly
    const baseTicks = Math.max(10, Math.round(spec.fireIntervalSec * 100));
    if (spec.automatic) {
      if (brain.burstShotsLeft <= 0) {
        brain.burstShotsLeft = 2 + Math.floor(this.accuracy * 2);
      }
      brain.burstShotsLeft -= 1;
      brain.nextFireTick =
        brain.burstShotsLeft > 0
          ? tick + Math.max(10, baseTicks)
          : tick + Math.round(38 - this.accuracy * 16);
    } else {
      brain.nextFireTick = tick + Math.max(18, baseTicks + Math.round((1 - this.accuracy) * 18));
    }
  }
}
