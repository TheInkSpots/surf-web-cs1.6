// src/gameplay/EconomySystem.ts
import {
  ACTOR_F32_BASE_INDEX,
  ACTOR_F32_STRIDE,
  ACTOR_I32_BASE_INDEX,
  ACTOR_I32_STRIDE,
  ActorF32,
  ActorI32,
  MAX_ACTORS,
  PhysicsMemoryAbi,
  TeamId,
} from '../core/memoryAbi';
import { SpawnPoint, Vec3 } from '../physics/GoldSrcPhysicsEngine';
import { TriggerVolume } from '../physics/BrushBuilder';

export const CS16_START_CASH = 800;
export const CS16_MAX_CASH = 16000;
export const CS16_WIN_PAYOUT = 3250;
export const CS16_OBJECTIVE_WIN_PAYOUT = 3500;
export const CS16_LOSS_BONUS_TABLE = [1400, 1900, 2400, 2900, 3400] as const;

export const PRICE_KEVLAR = 650;
export const PRICE_KEVLAR_HELMET = 1000;
export const PRICE_HELMET_UPGRADE = 350;
export const PRICE_DEFUSE_KIT = 400;
export const PRICE_HE_GRENADE = 300;

export interface BuyZoneTrigger {
  id: string;
  team: TeamId; // TeamId.SPEC = shared buyzone
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}

export interface BuyZoneCheckResult {
  allowed: boolean;
  inZone: boolean;
  timeRemainingSec: number;
  reason?: string;
}

export interface EconomySnapshot {
  cash: number;
  armor: number;
  hasHelmet: boolean;
  hasDefuseKit: boolean;
  tLossStreak: number;
  ctLossStreak: number;
  buyTimeRemainingSec: number;
  inBuyZone: boolean;
}

export class EconomySystem {
  private readonly abi: PhysicsMemoryAbi;
  private readonly defuseKits = new Uint8Array(MAX_ACTORS);
  private buyZones: BuyZoneTrigger[] = [];

  /** Configurable mp_buytime in seconds (authentic 15–30s window, default 25s) */
  public buyTimeSec = 25;
  private roundElapsedSec = 0;

  private tLossStreak = 0;
  private ctLossStreak = 0;

  constructor(abi: PhysicsMemoryAbi, buyTimeSec = 25) {
    this.abi = abi;
    this.buyTimeSec = Math.max(15, Math.min(30, buyTimeSec));
  }

  /**
   * Build BuyZoneTriggers from explicit map triggers (type === 'buyzone') or
   * automatically synthesize spawn-zone volumes around CT/T spawns.
   */
  public configureBuyZones(
    triggers: readonly TriggerVolume[],
    ctSpawns?: readonly SpawnPoint[],
    tSpawns?: readonly SpawnPoint[],
    fallbackSpawn?: SpawnPoint,
  ): void {
    this.buyZones = [];

    for (let i = 0; i < triggers.length; i++) {
      const tr = triggers[i];
      if ((tr.type as string) === 'buyzone') {
        const metaTeam = (tr.meta as Record<string, unknown> | undefined)?.team as
          | number
          | undefined;
        this.buyZones.push({
          id: tr.id,
          team:
            metaTeam === TeamId.CT
              ? TeamId.CT
              : metaTeam === TeamId.T
                ? TeamId.T
                : TeamId.SPEC,
          minX: tr.minX,
          minY: tr.minY,
          minZ: tr.minZ,
          maxX: tr.maxX,
          maxY: tr.maxY,
          maxZ: tr.maxZ,
        });
      }
    }

    if (this.buyZones.length > 0) return;

    const addBoxFromSpawns = (id: string, team: TeamId, spawns?: readonly SpawnPoint[]) => {
      if (!spawns || spawns.length === 0) return;
      let minX = Infinity,
        minY = Infinity,
        minZ = Infinity;
      let maxX = -Infinity,
        maxY = -Infinity,
        maxZ = -Infinity;
      for (let i = 0; i < spawns.length; i++) {
        const s = spawns[i];
        if (s.x < minX) minX = s.x;
        if (s.y < minY) minY = s.y;
        if (s.z < minZ) minZ = s.z;
        if (s.x > maxX) maxX = s.x;
        if (s.y > maxY) maxY = s.y;
        if (s.z > maxZ) maxZ = s.z;
      }
      const padXY = 260;
      this.buyZones.push({
        id,
        team,
        minX: minX - padXY,
        minY: minY - padXY,
        minZ: minZ - 96,
        maxX: maxX + padXY,
        maxY: maxY + padXY,
        maxZ: maxZ + 180,
      });
    };

    addBoxFromSpawns('auto_buyzone_ct', TeamId.CT, ctSpawns);
    addBoxFromSpawns('auto_buyzone_t', TeamId.T, tSpawns);

    if (this.buyZones.length === 0 && fallbackSpawn) {
      addBoxFromSpawns('auto_buyzone_shared', TeamId.SPEC, [fallbackSpawn]);
    }
  }

  public resetMatch(): void {
    this.tLossStreak = 0;
    this.ctLossStreak = 0;
    this.roundElapsedSec = 0;
    this.defuseKits.fill(0);

    for (let id = 0; id < MAX_ACTORS; id++) {
      const i = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      this.abi.i32[i + ActorI32.CASH] = CS16_START_CASH;
      this.abi.i32[i + ActorI32.ARMOR] = 0;
      this.abi.i32[i + ActorI32.HAS_HELMET] = 0;
    }
  }

  public onNewRound(): void {
    this.roundElapsedSec = 0;
    // Clear defuse kits from dead actors; living CTs retain their kits & Kevlar
    for (let id = 0; id < MAX_ACTORS; id++) {
      const i = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (this.abi.i32[i + ActorI32.ALIVE] !== 1) {
        this.defuseKits[id] = 0;
        this.abi.i32[i + ActorI32.ARMOR] = 0;
        this.abi.i32[i + ActorI32.HAS_HELMET] = 0;
      }
    }
  }

  public stepRoundTime(dtSec: number): void {
    this.roundElapsedSec += dtSec;
  }

  public getBuyTimeRemainingSec(): number {
    return Math.max(0, this.buyTimeSec - this.roundElapsedSec);
  }

  public isPointInBuyZone(pos: Vec3, team: TeamId): boolean {
    for (let i = 0; i < this.buyZones.length; i++) {
      const z = this.buyZones[i];
      if (z.team !== TeamId.SPEC && z.team !== team) continue;
      if (
        pos.x >= z.minX &&
        pos.x <= z.maxX &&
        pos.y >= z.minY &&
        pos.y <= z.maxY &&
        pos.z >= z.minZ &&
        pos.z <= z.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  public canActorBuy(actorId: number, matchActive: boolean): BuyZoneCheckResult {
    const timeRemainingSec = this.getBuyTimeRemainingSec();
    const pos = this.getActorPosition(actorId);
    const team = this.getActorTeam(actorId);
    const inZone = this.isPointInBuyZone(pos, team);

    if (!matchActive) {
      return { allowed: true, inZone: true, timeRemainingSec: this.buyTimeSec };
    }

    if (!inZone) {
      return {
        allowed: false,
        inZone: false,
        timeRemainingSec,
        reason: 'YOU MUST BE IN YOUR SPAWN BUY ZONE TO PURCHASE',
      };
    }

    if (timeRemainingSec <= 0) {
      return {
        allowed: false,
        inZone: true,
        timeRemainingSec: 0,
        reason: `${this.buyTimeSec}s BUY TIME HAS EXPIRED`,
      };
    }

    return { allowed: true, inZone: true, timeRemainingSec };
  }

  public getCash(actorId: number): number {
    return this.abi.i32[ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE + ActorI32.CASH];
  }

  public addCash(actorId: number, delta: number): number {
    const idx = ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE + ActorI32.CASH;
    const next = Math.max(0, Math.min(CS16_MAX_CASH, this.abi.i32[idx] + Math.round(delta)));
    this.abi.i32[idx] = next;
    return next;
  }

  public spendCash(actorId: number, cost: number): boolean {
    const cur = this.getCash(actorId);
    if (cur < cost) return false;
    this.addCash(actorId, -cost);
    return true;
  }

  public awardKill(killerId: number, reward: number): number {
    if (killerId < 0 || killerId >= MAX_ACTORS) return 0;
    this.addCash(killerId, reward);
    return reward;
  }

  /**
   * Apply authentic CS 1.6 round-end payouts:
   * - Winners: $3250 (or $3500 for C4 detonation / defusal)
   * - Losers: Consecutive loss bonus scaling $1400 -> $1900 -> $2400 -> $2900 -> $3400
   */
  public settleRoundEnd(
    winner: TeamId,
    viaObjective = false,
  ): { winBonus: number; lossBonus: number } {
    const winBonus = viaObjective ? CS16_OBJECTIVE_WIN_PAYOUT : CS16_WIN_PAYOUT;

    let lossIdx = 0;
    if (winner === TeamId.CT) {
      this.ctLossStreak = 0;
      lossIdx = Math.min(CS16_LOSS_BONUS_TABLE.length - 1, this.tLossStreak);
      this.tLossStreak = Math.min(CS16_LOSS_BONUS_TABLE.length - 1, this.tLossStreak + 1);
    } else {
      this.tLossStreak = 0;
      lossIdx = Math.min(CS16_LOSS_BONUS_TABLE.length - 1, this.ctLossStreak);
      this.ctLossStreak = Math.min(CS16_LOSS_BONUS_TABLE.length - 1, this.ctLossStreak + 1);
    }
    const lossBonus = CS16_LOSS_BONUS_TABLE[lossIdx];

    for (let id = 0; id < MAX_ACTORS; id++) {
      const idx = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (this.abi.i32[idx + ActorI32.ACTIVE] !== 1) continue;
      const team = this.abi.i32[idx + ActorI32.TEAM] as TeamId;
      if (team === winner) {
        this.addCash(id, winBonus);
      } else if (team === TeamId.T || team === TeamId.CT) {
        this.addCash(id, lossBonus);
      }
    }

    return { winBonus, lossBonus };
  }

  public buyKevlar(actorId: number): { ok: boolean; message: string } {
    const idx = ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE;
    if (this.abi.i32[idx + ActorI32.ARMOR] >= 100) {
      return { ok: false, message: 'KEVLAR ALREADY AT 100%' };
    }
    if (!this.spendCash(actorId, PRICE_KEVLAR)) {
      return { ok: false, message: `INSUFFICIENT FUNDS (NEED $${PRICE_KEVLAR})` };
    }
    this.abi.i32[idx + ActorI32.ARMOR] = 100;
    return { ok: true, message: 'PURCHASED KEVLAR VEST (-$650)' };
  }

  public buyKevlarAndHelmet(actorId: number): { ok: boolean; message: string } {
    const idx = ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE;
    const armor = this.abi.i32[idx + ActorI32.ARMOR];
    const hasHelmet = this.abi.i32[idx + ActorI32.HAS_HELMET] === 1;

    if (armor >= 100 && hasHelmet) {
      return { ok: false, message: 'KEVLAR + HELMET ALREADY FULL' };
    }

    // Authentic CS 1.6 rule: $350 helmet-only upgrade if Kevlar is still at 100
    const cost = armor >= 100 && !hasHelmet ? PRICE_HELMET_UPGRADE : PRICE_KEVLAR_HELMET;
    if (!this.spendCash(actorId, cost)) {
      return { ok: false, message: `INSUFFICIENT FUNDS (NEED $${cost})` };
    }
    this.abi.i32[idx + ActorI32.ARMOR] = 100;
    this.abi.i32[idx + ActorI32.HAS_HELMET] = 1;
    return {
      ok: true,
      message:
        cost === PRICE_HELMET_UPGRADE
          ? 'UPGRADED HELMET (-$350)'
          : 'PURCHASED KEVLAR + HELMET (-$1000)',
    };
  }

  public buyDefuseKit(actorId: number): { ok: boolean; message: string } {
    if (this.getActorTeam(actorId) !== TeamId.CT) {
      return { ok: false, message: 'DEFUSE KIT IS COUNTER-TERRORIST ONLY' };
    }
    if (this.defuseKits[actorId] === 1) {
      return { ok: false, message: 'DEFUSE KIT ALREADY OWNED' };
    }
    if (!this.spendCash(actorId, PRICE_DEFUSE_KIT)) {
      return { ok: false, message: `INSUFFICIENT FUNDS (NEED $${PRICE_DEFUSE_KIT})` };
    }
    this.defuseKits[actorId] = 1;
    return { ok: true, message: 'PURCHASED DEFUSE KIT (-$400 • 5s DEFUSE)' };
  }

  public hasDefuseKit(actorId: number): boolean {
    return this.defuseKits[actorId] === 1;
  }

  public getSnapshot(actorId = 0): EconomySnapshot {
    const idx = ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE;
    const team = this.getActorTeam(actorId);
    return {
      cash: this.abi.i32[idx + ActorI32.CASH],
      armor: this.abi.i32[idx + ActorI32.ARMOR],
      hasHelmet: this.abi.i32[idx + ActorI32.HAS_HELMET] === 1,
      hasDefuseKit: this.defuseKits[actorId] === 1,
      tLossStreak: this.tLossStreak,
      ctLossStreak: this.ctLossStreak,
      buyTimeRemainingSec: this.getBuyTimeRemainingSec(),
      inBuyZone: this.isPointInBuyZone(this.getActorPosition(actorId), team),
    };
  }

  private getActorTeam(actorId: number): TeamId {
    return this.abi.i32[
      ACTOR_I32_BASE_INDEX + actorId * ACTOR_I32_STRIDE + ActorI32.TEAM
    ] as TeamId;
  }

  private getActorPosition(actorId: number): Vec3 {
    const f = ACTOR_F32_BASE_INDEX + actorId * ACTOR_F32_STRIDE;
    return {
      x: this.abi.f32[f + ActorF32.POS_X],
      y: this.abi.f32[f + ActorF32.POS_Y],
      z: this.abi.f32[f + ActorF32.POS_Z],
    };
  }
}
