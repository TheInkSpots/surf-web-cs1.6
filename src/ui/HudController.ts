// src/ui/HudController.ts
import { MoveState } from '../core/constants';
import { KeyState } from '../gameplay/InputController';
import { RunTracker } from '../gameplay/RunTracker';
import { RoundPhase } from '../gameplay/GameRulesEngine';
import { BombSiteId } from '../physics/BrushBuilder';
import { PlayerVitalState, SourceVehicle } from '../physics/GoldSrcPhysicsEngine';
import { TeamId } from '../core/memoryAbi';

export interface KillFeedEntry {
  id: number;
  killerName: string;
  killerTeam: TeamId;
  victimName: string;
  victimTeam: TeamId;
  weapon: string;
  headshot: boolean;
  isLocalInvolved?: boolean;
  expiresAtMs: number;
}

export interface ScoreboardRow {
  actorId: number;
  name: string;
  team: TeamId;
  alive: boolean;
  hp: number;
  kills: number;
  deaths: number;
  cash: number;
  isLocal?: boolean;
}

export interface MatchHudState {
  active: boolean;
  tScore: number;
  ctScore: number;
  tAlive: number;
  ctAlive: number;
  roundNumber: number;
  roundTimerSec: number;
  phase: RoundPhase;
  plantedSite?: BombSiteId | null;
  winBanner?: string | null;
  spawnProtected?: boolean;
  winBonus?: number;
  lossBonus?: number;
  rows?: ScoreboardRow[];
}
export interface HeldPropTelemetry {
  id: string;
  mass: number;
  holdDistance: number;
}

export interface LadderTelemetry {
  id: string;
  progressPct: number; // 0..100
  posZ: number;
  velZ: number;
}

export interface InteractPrompt {
  key: string;
  label: string;
}

export interface SubsystemTelemetry {
  activeBodies: number;
  totalBodies: number;
  intactJoints: number;
  totalJoints: number;
  waterSubmersion: number; // 0..1
  heldProp: HeldPropTelemetry | null;
  ladder: LadderTelemetry | null;
  drivingVehicle: {
    vehicle: SourceVehicle;
    speedUnits: number;
  } | null;
  interactPrompt: InteractPrompt | null;
  vitals: Readonly<PlayerVitalState>;
}

export interface HudGrenadeBadge {
  count: number;
  maxCount: number;
}

export interface HudSnapshot {
  now: number;
  spdXY: number;
  spd3D: number;
  velZ: number;
  simMsAvg: number;
  syncPct: number;
  smoothYawVisual: number;
  moveState: number;
  ducking: boolean;
  keys: KeyState;
  cvarLabel: string;
  subsystems?: SubsystemTelemetry;
  grenade?: HudGrenadeBadge;
  match?: MatchHudState;
}

type MovementKey = 'w' | 'a' | 's' | 'd' | 'jump' | 'duck';

export class HudController {
  private readonly runTracker: RunTracker;

  private readonly elSpeedXY = document.getElementById('speed-xy')!;
  private readonly elSpeed3D = document.getElementById('speed-3d')!;
  private readonly elSpeedPeak = document.getElementById('speed-peak')!;
  private readonly elSpeedZ = document.getElementById('speed-z')!;
  private readonly elSpeedGain = document.getElementById('speed-gain')!;
  private readonly elRunTime = document.getElementById('run-time')!;
  private readonly elRunDelta = document.getElementById('run-delta')!;
  private readonly elTimerState = document.getElementById('timer-state')!;
  private readonly elPbDisplay = document.getElementById('pb-display')!;
  private readonly elTop3Display = document.getElementById('top3-display')!;
  private readonly elSyncPct = document.getElementById('sync-pct')!;
  private readonly elSyncBar = document.getElementById('sync-bar')!;
  private readonly elYawPip = document.getElementById('yaw-pip')!;
  private readonly elNgFps = document.getElementById('ng-fps')!;
  private readonly elNgSim = document.getElementById('ng-sim')!;
  private readonly elNgState = document.getElementById('ng-state')!;
  private readonly elNgHull = document.getElementById('ng-hull')!;
  private readonly elNgSync = document.getElementById('ng-sync')!;
  private readonly elNgCvars = document.getElementById('ng-cvars')!;
  private readonly elToast = document.getElementById('event-toast')!;
  private readonly elFlash = document.getElementById('screen-flash')!;
  private readonly elStrafeOverlay = document.getElementById('strafe-overlay')!;
  private readonly elSpdSlot1 = document.getElementById('spd-slot-1')!;
  private readonly elCrosshair = document.getElementById('crosshair');

  // Slot 5 (HE Grenade) badge in the main HUD weapon bar
  private elSlot5Badge: HTMLElement | null = null;
  private elSlot5Container: HTMLElement | null = null;

  // Subsystem HUD nodes (optional lookup keeps backwards compatibility)
  private readonly elInteractPrompt = document.getElementById('interact-prompt');
  private readonly elInteractKey = document.getElementById('interact-key');
  private readonly elInteractLabel = document.getElementById('interact-label');

  private readonly elPhysHeld = document.getElementById('phys-held-panel');
  private readonly elHeldName = document.getElementById('held-body-name');
  private readonly elHeldMass = document.getElementById('held-body-mass');
  private readonly elHeldDist = document.getElementById('held-body-dist');

  private readonly elLadderHud = document.getElementById('ladder-hud');
  private readonly elLadderId = document.getElementById('ladder-id');
  private readonly elLadderZ = document.getElementById('ladder-z');
  private readonly elLadderVz = document.getElementById('ladder-vz');
  private readonly elLadderBar = document.getElementById('ladder-bar');

  private readonly elVehHud = document.getElementById('vehicle-hud');
  private readonly elVehKmh = document.getElementById('veh-kmh');
  private readonly elVehHb = document.getElementById('veh-hb-badge');
  private readonly elVehThrottle = document.getElementById('veh-throttle-fill');
  private readonly elVehSteerPip = document.getElementById('veh-steer-pip');
  private readonly elWheelCells = [0, 1, 2, 3].map((i) => document.getElementById(`whl-${i}`));
  private readonly elWheelBars = [0, 1, 2, 3].map((i) => document.getElementById(`whl-bar-${i}`));

  private readonly elVitalHp = document.getElementById('vital-hp');
  private readonly elVitalBlood = document.getElementById('vital-blood');

  private readonly elNgBodies = document.getElementById('ng-bodies');
  private readonly elNgJoints = document.getElementById('ng-joints');
  private readonly elNgWater = document.getElementById('ng-water');
  private readonly elNgSubsys = document.getElementById('ng-subsys');

  private readonly elKeys: Record<MovementKey, HTMLElement> = {
    w: document.getElementById('key-w')!,
    a: document.getElementById('key-a')!,
    s: document.getElementById('key-s')!,
    d: document.getElementById('key-d')!,
    jump: document.getElementById('key-jump')!,
    duck: document.getElementById('key-duck')!,
  };

  private toastTimer: number | null = null;
  private sessionPeakSpeed = 0;
  private prevHorizSpeed = 0;
  private fpsCounter = 0;
  private fpsTimer = performance.now();
  private lastTopRunsCount = -1;
  private lastBestRun = -1;
  private lastGrenadeText = '';

  // Match HUD, Kill Feed, Round Banner & Scoreboard DOM refs
  private readonly elMatchHud = document.getElementById('match-hud');
  private readonly elScoreT = document.getElementById('score-t');
  private readonly elScoreCt = document.getElementById('score-ct');
  private readonly elAliveT = document.getElementById('alive-t');
  private readonly elAliveCt = document.getElementById('alive-ct');
  private readonly elRoundTimer = document.getElementById('round-timer');
  private readonly elRoundPhase = document.getElementById('round-phase');
  private readonly elRoundNum = document.getElementById('round-num');
  private readonly elKillFeed = document.getElementById('kill-feed');
  private readonly elScoreboard = document.getElementById('scoreboard-overlay');
  private readonly elSbRoundMeta = document.getElementById('sb-round-meta');
  private readonly elSbScoreT = document.getElementById('sb-score-t');
  private readonly elSbScoreCt = document.getElementById('sb-score-ct');
  private readonly elSbBodyT = document.getElementById('sb-body-t');
  private readonly elSbBodyCt = document.getElementById('sb-body-ct');
  private elRoundBanner: HTMLElement | null = null;
  private elRoundBannerTitle: HTMLElement | null = null;
  private elRoundBannerSub: HTMLElement | null = null;

  private readonly killFeed: KillFeedEntry[] = [];
  private nextKillId = 1;
  private scoreboardVisible = false;
  private lastScoreboardRenderMs = 0;

  public setScoreboardVisible(visible: boolean): void {
    this.scoreboardVisible = visible;
    this.elScoreboard?.classList.toggle('hidden', !visible);
  }

  public pushKillFeed(entry: Omit<KillFeedEntry, 'id' | 'expiresAtMs'>, ttlMs = 5000): void {
    this.killFeed.unshift({
      ...entry,
      id: this.nextKillId++,
      expiresAtMs: performance.now() + ttlMs,
    });
    if (this.killFeed.length > 5) this.killFeed.length = 5;
    this.renderKillFeed(performance.now());
  }

  private renderKillFeed(nowMs: number): void {
    if (!this.elKillFeed) return;
    let changed = false;
    for (let i = this.killFeed.length - 1; i >= 0; i--) {
      if (nowMs >= this.killFeed[i].expiresAtMs) {
        this.killFeed.splice(i, 1);
        changed = true;
      }
    }
    if (!changed && this.elKillFeed.childElementCount === this.killFeed.length) return;

    this.elKillFeed.innerHTML = '';
    for (const k of this.killFeed) {
      const row = document.createElement('div');
      row.className = `kf-item${k.isLocalInvolved ? ' kf-local' : ''}`;

      const killer = document.createElement('span');
      killer.className = k.killerTeam === TeamId.T ? 'kf-t' : 'kf-ct';
      killer.textContent = k.killerName;

      const wpn = document.createElement('span');
      wpn.className = 'kf-wpn';
      wpn.textContent = k.weapon.toUpperCase();

      const victim = document.createElement('span');
      victim.className = k.victimTeam === TeamId.T ? 'kf-t' : 'kf-ct';
      victim.textContent = k.victimName;

      row.append(killer, wpn);
      if (k.headshot) {
        const hs = document.createElement('span');
        hs.className = 'kf-hs';
        hs.textContent = '[HS]';
        row.append(hs);
      }
      row.append(victim);
      this.elKillFeed.append(row);
    }
  }

  private formatPhaseLabel(match: MatchHudState): string {
    switch (match.phase) {
      case 'Invulnerable_TIME':
        return 'SPAWN PROTECT';
      case 'LIVE_ROUND':
        return 'LIVE';
      case 'BOMB_PLANTED':
        return match.plantedSite ? `C4 SITE ${match.plantedSite}` : 'C4 LIVE';
      case 'ROUND_END':
        return 'ROUND END';
    }
  }

  private updateMatchHud(match: MatchHudState, nowMs: number): void {
    if (this.elMatchHud) {
      this.elMatchHud.classList.toggle('hidden', !match.active);
    }
    if (!match.active) {
      this.elRoundBanner?.classList.remove('visible');
      return;
    }

    const secs = Math.max(0, Math.ceil(match.roundTimerSec));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    const clockStr = `${mm}:${ss}`;
    const phaseLabel = this.formatPhaseLabel(match);

    if (this.elScoreT) this.elScoreT.textContent = String(match.tScore);
    if (this.elScoreCt) this.elScoreCt.textContent = String(match.ctScore);
    if (this.elAliveT) this.elAliveT.textContent = `${match.tAlive} alive`;
    if (this.elAliveCt) this.elAliveCt.textContent = `${match.ctAlive} alive`;
    if (this.elRoundNum) this.elRoundNum.textContent = `R${match.roundNumber}`;
    if (this.elRoundPhase) {
      this.elRoundPhase.textContent = phaseLabel;
      this.elRoundPhase.classList.toggle('phase-protect', match.phase === 'Invulnerable_TIME');
      this.elRoundPhase.classList.toggle('phase-bomb', match.phase === 'BOMB_PLANTED');
      this.elRoundPhase.classList.toggle('phase-end', match.phase === 'ROUND_END');
    }
    if (this.elRoundTimer) {
      this.elRoundTimer.textContent = clockStr;
      this.elRoundTimer.classList.toggle(
        'low',
        match.phase === 'BOMB_PLANTED' || (match.phase === 'LIVE_ROUND' && secs <= 15),
      );
    }

    // Centered Round-End Win Banner or Spawn Protection notice
    if (this.elRoundBanner && this.elRoundBannerTitle && this.elRoundBannerSub) {
      if (match.phase === 'ROUND_END' && match.winBanner) {
        this.elRoundBannerTitle.textContent = match.winBanner;
        const payoutNote =
          match.winBonus || match.lossBonus
            ? ` • WIN +$${match.winBonus ?? 0} / LOSS +$${match.lossBonus ?? 0}`
            : '';
        this.elRoundBannerSub.textContent = `CT ${match.ctScore} : ${match.tScore} T${payoutNote} • NEXT ROUND IN ${secs}s`;
        this.elRoundBanner.classList.add('visible');
        this.elRoundBanner.classList.remove('banner-protect');
      } else if (match.phase === 'Invulnerable_TIME' && match.spawnProtected) {
        this.elRoundBannerTitle.textContent = `ROUND ${match.roundNumber} — SPAWN PROTECTION`;
        this.elRoundBannerSub.textContent = `INVULNERABLE FOR ${match.roundTimerSec.toFixed(1)}s • PRESS [B] TO BUY LOADOUT`;
        this.elRoundBanner.classList.add('visible', 'banner-protect');
      } else {
        this.elRoundBanner.classList.remove('visible', 'banner-protect');
      }
    }

    // Re-render full scoreboard at ~5 Hz while visible
    if (this.scoreboardVisible && match.rows && nowMs - this.lastScoreboardRenderMs > 180) {
      this.lastScoreboardRenderMs = nowMs;
      if (this.elSbRoundMeta) {
        this.elSbRoundMeta.textContent = `ROUND ${match.roundNumber} • ${phaseLabel} • ${clockStr}`;
      }
      if (this.elSbScoreT) this.elSbScoreT.textContent = String(match.tScore);
      if (this.elSbScoreCt) this.elSbScoreCt.textContent = String(match.ctScore);
      this.fillScoreboardTeam(this.elSbBodyT, match.rows, TeamId.T);
      this.fillScoreboardTeam(this.elSbBodyCt, match.rows, TeamId.CT);
    }
  }

  private fillScoreboardTeam(
    tbody: HTMLElement | null,
    rows: ScoreboardRow[],
    team: TeamId,
  ): void {
    if (!tbody) return;
    const filtered = rows
      .filter((r) => r.team === team)
      .sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);

    tbody.innerHTML = '';
    for (const r of filtered) {
      const tr = document.createElement('tr');
      if (!r.alive) tr.classList.add('sb-row-dead');
      if (r.isLocal) tr.classList.add('sb-row-local');
      tr.innerHTML = `
        <td>${r.name}</td>
        <td>${r.alive ? r.hp : 'DEAD'}</td>
        <td>${r.kills}</td>
        <td>${r.deaths}</td>
        <td>$${r.cash}</td>
      `;
      tbody.append(tr);
    }
  }

  constructor(runTracker: RunTracker) {
    this.runTracker = runTracker;
    this.ensureSlot5Element();
    this.ensureRoundBannerElement();
    this.refreshPbDisplay();
  }

  /** Create centered round win / spawn protection banner inside #hud if missing */
  private ensureRoundBannerElement(): void {
    const existing = document.getElementById('round-banner');
    if (existing) {
      this.elRoundBanner = existing;
      this.elRoundBannerTitle = existing.querySelector<HTMLElement>('.rb-title');
      this.elRoundBannerSub = existing.querySelector<HTMLElement>('.rb-sub');
      return;
    }
    const hudRoot = document.getElementById('hud') ?? document.body;
    const banner = document.createElement('div');
    banner.id = 'round-banner';
    banner.innerHTML = `
      <div class="rb-title"></div>
      <div class="rb-sub"></div>
    `;
    hudRoot.appendChild(banner);
    this.elRoundBanner = banner;
    this.elRoundBannerTitle = banner.querySelector<HTMLElement>('.rb-title');
    this.elRoundBannerSub = banner.querySelector<HTMLElement>('.rb-sub');
  }

  /** Locate existing Slot 5 weapon card or inject one next to the existing .weapon-slot cards */
  private ensureSlot5Element(): void {
    const existing = document.querySelector<HTMLElement>('.weapon-slot[data-slot="5"]');
    if (existing) {
      this.elSlot5Container = existing;
      this.elSlot5Badge =
        existing.querySelector<HTMLElement>('#ammo-slot-5') ??
        existing.querySelector<HTMLElement>('.slot-spd');
      return;
    }

    const firstSlot = document.querySelector<HTMLElement>('.weapon-slot');
    const bar = firstSlot?.parentElement;
    if (!bar) return;

    const slot5 = document.createElement('div');
    slot5.className = 'weapon-slot';
    slot5.dataset.slot = '5';
    slot5.innerHTML = `
      <span class="slot-num">5</span>
      <span class="slot-name">HE GRENADE</span>
      <span class="slot-spd" id="ammo-slot-5">5/5 HE</span>
    `;
    bar.appendChild(slot5);

    this.elSlot5Container = slot5;
    this.elSlot5Badge = slot5.querySelector<HTMLElement>('#ammo-slot-5');
  }

  public showToast(msg: string, borderColor = 'rgba(34,211,238,0.5)'): void {
    this.elToast.textContent = msg;
    this.elToast.style.borderColor = borderColor;
    this.elToast.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.elToast.classList.remove('visible');
    }, 2200);
  }

  public flashScreen(colorRgba: string): void {
    this.elFlash.style.background = `radial-gradient(circle, transparent 35%, ${colorRgba} 100%)`;
    this.elFlash.style.opacity = '1';
    requestAnimationFrame(() => {
      window.setTimeout(() => {
        this.elFlash.style.opacity = '0';
      }, 60);
    });
  }

  public setScoutSpeedLabel(legacy260: boolean): void {
    this.elSpdSlot1.textContent = legacy260 ? '260 u/s ★' : '250 u/s';
  }

  public setGrenadeAmmo(count: number, maxCount: number): void {
    const label = count > 0 ? `${count}/${maxCount} HE` : 'EMPTY [R]';
    if (label === this.lastGrenadeText) return;
    this.lastGrenadeText = label;

    if (this.elSlot5Badge) {
      this.elSlot5Badge.textContent = label;
      this.elSlot5Badge.style.color = count > 0 ? '#fdba74' : '#fb7185';
    }
    if (this.elSlot5Container) {
      this.elSlot5Container.style.opacity = count > 0 ? '1' : '0.55';
    }
  }

  public setStrafeHudVisible(visible: boolean): void {
    this.elStrafeOverlay.classList.toggle('hidden', !visible);
  }

  public setActiveWeaponSlot(slot: number): void {
    document.querySelectorAll<HTMLElement>('.weapon-slot').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.slot) === slot);
    });
  }

  public update(snap: HudSnapshot): void {
    // FPS counter
    this.fpsCounter++;
    if (snap.now - this.fpsTimer >= 400) {
      const fps = Math.round((this.fpsCounter * 1000) / (snap.now - this.fpsTimer));
      this.fpsCounter = 0;
      this.fpsTimer = snap.now;
      this.elNgFps.textContent = String(fps);
    }

    if (snap.spdXY > this.sessionPeakSpeed) {
      this.sessionPeakSpeed = snap.spdXY;
    }

    this.elSpeedXY.textContent = String(Math.round(snap.spdXY));
    this.elSpeed3D.textContent = String(Math.round(snap.spd3D));
    this.elSpeedPeak.textContent = String(Math.round(this.sessionPeakSpeed));
    this.elSpeedZ.textContent = String(Math.round(snap.velZ));
    this.updateSpeedColor(snap.spdXY);

    const dSpd = snap.spdXY - this.prevHorizSpeed;
    this.prevHorizSpeed = snap.spdXY;
    if (dSpd > 2.5) {
      this.elSpeedGain.textContent = '▲';
      this.elSpeedGain.style.color = '#34d399';
    } else if (dSpd < -2.5) {
      this.elSpeedGain.textContent = '▼';
      this.elSpeedGain.style.color = '#fb7185';
    } else {
      this.elSpeedGain.textContent = '';
    }

    // Live keycaps
    this.elKeys.w.classList.toggle('active', snap.keys.w);
    this.elKeys.a.classList.toggle('active', snap.keys.a);
    this.elKeys.s.classList.toggle('active', snap.keys.s);
    this.elKeys.d.classList.toggle('active', snap.keys.d);
    this.elKeys.jump.classList.toggle('active', snap.keys.jump);
    this.elKeys.duck.classList.toggle('active', snap.keys.duck);

    // Strafe sync bar & yaw indicator
    this.elSyncPct.textContent = `${snap.syncPct}%`;
    this.elSyncBar.style.width = `${snap.syncPct}%`;
    this.elNgSync.textContent = `${snap.syncPct}%`;
    this.elYawPip.style.left = `${50 - snap.smoothYawVisual * 45}%`;

    // Run timer & PB delta
    this.refreshPbDisplay();
    this.elRunTime.textContent = RunTracker.formatTime(this.runTracker.elapsedSec);
    this.elTimerState.textContent = this.runTracker.state;
    this.elTimerState.className =
      'timer-badge' +
      (this.runTracker.state === 'RUNNING'
        ? ' running'
        : this.runTracker.state === 'FINISHED'
          ? ' finished'
          : '');

    if (this.runTracker.state === 'FINISHED' && this.runTracker.lastFinishDelta !== null) {
      const d = this.runTracker.lastFinishDelta;
      this.elRunDelta.textContent = `${d <= 0 ? '' : '+'}${d.toFixed(2)}s`;
      this.elRunDelta.className = d <= 0 ? 'delta-ahead' : 'delta-behind';
    } else if (this.runTracker.state === 'RUNNING' && this.runTracker.topRuns.length > 0) {
      const diff = this.runTracker.elapsedSec - this.runTracker.topRuns[0];
      this.elRunDelta.textContent = `${diff <= 0 ? '' : '+'}${diff.toFixed(2)}s`;
      this.elRunDelta.className = diff <= 0 ? 'delta-ahead' : 'delta-behind';
    } else {
      this.elRunDelta.textContent = '--.--';
      this.elRunDelta.className = 'delta-neutral';
    }

    // net_graph state & CVars
    this.elNgSim.textContent = snap.simMsAvg.toFixed(2);
    this.elNgCvars.textContent = snap.cvarLabel;

    if (snap.moveState === MoveState.LADDER) {
      this.elNgState.textContent = 'LADDER';
      this.elNgState.className = 'ng-ladder';
    } else if (snap.moveState === MoveState.WATER) {
      this.elNgState.textContent = 'WATER';
      this.elNgState.className = 'ng-water';
    } else if (snap.moveState === MoveState.SURF) {
      this.elNgState.textContent = 'SURF';
      this.elNgState.className = 'ng-surf';
    } else if (snap.moveState === MoveState.AIR) {
      this.elNgState.textContent = 'AIR';
      this.elNgState.className = 'ng-air';
    } else {
      this.elNgState.textContent = 'GROUND';
      this.elNgState.className = 'ng-gnd';
    }

    this.elNgHull.textContent = snap.ducking ? '36u (DUCK)' : '72u (STAND)';

    // Slot 5 grenade badge
    if (snap.grenade) {
      this.setGrenadeAmmo(snap.grenade.count, snap.grenade.maxCount);
    }

    // Subsystem overlays
    if (snap.subsystems) {
      this.updateSubsystems(snap.subsystems);
    }
    this.renderKillFeed(snap.now);
    if (snap.match) {
      this.updateMatchHud(snap.match, snap.now);
    }
  }

  private updateSubsystems(sub: SubsystemTelemetry): void {
    // 1. Contextual interact prompt
    if (this.elInteractPrompt && this.elInteractKey && this.elInteractLabel) {
      if (sub.interactPrompt) {
        this.elInteractKey.textContent = sub.interactPrompt.key;
        this.elInteractLabel.textContent = sub.interactPrompt.label;
        this.elInteractPrompt.classList.add('visible');
      } else {
        this.elInteractPrompt.classList.remove('visible');
      }
    }

    // Crosshair feedback
    if (this.elCrosshair) {
      this.elCrosshair.classList.toggle('grav-holding', sub.heldProp !== null);
      this.elCrosshair.classList.toggle('can-interact', sub.interactPrompt !== null);
    }

    // 2. Gravity Gun held prop PID panel
    if (this.elPhysHeld) {
      const held = sub.heldProp;
      this.elPhysHeld.classList.toggle('visible', held !== null);
      if (held && this.elHeldName && this.elHeldMass && this.elHeldDist) {
        this.elHeldName.textContent = held.id.toUpperCase();
        this.elHeldMass.textContent = `${Math.round(held.mass)} kg`;
        this.elHeldDist.textContent = `${Math.round(held.holdDistance)}u`;
      }
    }

    // 3. Ladder climb panel
    if (this.elLadderHud) {
      const lad = sub.ladder;
      this.elLadderHud.classList.toggle('visible', lad !== null);
      if (lad && this.elLadderId && this.elLadderZ && this.elLadderVz && this.elLadderBar) {
        this.elLadderId.textContent = lad.id.toUpperCase();
        this.elLadderZ.textContent = `${Math.round(lad.posZ)}u`;
        this.elLadderVz.textContent = `${Math.round(lad.velZ)} u/s`;
        this.elLadderBar.style.width = `${Math.max(0, Math.min(100, lad.progressPct))}%`;
      }
    }

    // 4. Raycast Vehicle panel
    if (this.elVehHud) {
      const drv = sub.drivingVehicle;
      this.elVehHud.classList.toggle('visible', drv !== null);
      if (drv) {
        const { vehicle, speedUnits } = drv;
        // 1 Hammer unit ~= 0.01905m -> u/s * 0.06858 ~= km/h
        if (this.elVehKmh) this.elVehKmh.textContent = String(Math.round(speedUnits * 0.06858));
        if (this.elVehHb) this.elVehHb.classList.toggle('active', vehicle.handbrake > 0.5);
        if (this.elVehThrottle) {
          this.elVehThrottle.style.width = `${Math.round(Math.abs(vehicle.throttle) * 100)}%`;
          this.elVehThrottle.style.background = vehicle.throttle >= 0 ? '#34d399' : '#fb7185';
        }
        if (this.elVehSteerPip) {
          this.elVehSteerPip.style.left = `${50 - vehicle.steer * 42}%`;
        }
        for (let i = 0; i < 4; i++) {
          const w = vehicle.wheels[i];
          const cell = this.elWheelCells[i];
          const bar = this.elWheelBars[i];
          if (!w || !cell || !bar) continue;
          cell.classList.toggle('contact', w.inContact);
          const pct = Math.max(0, Math.min(100, (w.compression / Math.max(1, w.restLength)) * 100));
          bar.style.width = `${Math.round(pct)}%`;
        }
      }
    }

    // 5. Vitals
    if (this.elVitalHp) {
      this.elVitalHp.textContent = String(sub.vitals.hp);
      this.elVitalHp.classList.toggle('low', sub.vitals.hp <= 30);
    }
    if (this.elVitalBlood) {
      this.elVitalBlood.textContent = `${sub.vitals.bloodMl} mL`;
      this.elVitalBlood.classList.toggle('low', sub.vitals.bloodMl <= 1800);
    }

    // 6. net_graph subsystem counters
    if (this.elNgBodies) this.elNgBodies.textContent = `${sub.activeBodies}/${sub.totalBodies}`;
    if (this.elNgJoints) this.elNgJoints.textContent = `${sub.intactJoints}/${sub.totalJoints}`;
    if (this.elNgWater) this.elNgWater.textContent = `${Math.round(sub.waterSubmersion * 100)}%`;
    if (this.elNgSubsys) {
      this.elNgSubsys.textContent = sub.drivingVehicle
        ? 'SUBSYS: VEHICLE'
        : sub.heldProp
          ? 'SUBSYS: GRAV-PID'
          : sub.ladder
            ? 'SUBSYS: LADDER'
            : sub.waterSubmersion > 0.05
              ? 'SUBSYS: BUOYANCY'
              : 'SUBSYS: IDLE';
    }
  }

  private refreshPbDisplay(): void {
    const runs = this.runTracker.topRuns;
    const best = runs.length > 0 ? runs[0] : -1;
    if (runs.length === this.lastTopRunsCount && best === this.lastBestRun) return;

    this.lastTopRunsCount = runs.length;
    this.lastBestRun = best;

    if (runs.length === 0) {
      this.elPbDisplay.textContent = '--:--.--';
      this.elTop3Display.textContent = 'TOP 3: --';
    } else {
      this.elPbDisplay.textContent = RunTracker.formatTime(runs[0]);
      this.elTop3Display.textContent =
        'TOP 3: ' + runs.map((t, i) => `#${i + 1} ${RunTracker.formatTime(t)}`).join('  •  ');
    }
  }

  private updateSpeedColor(speed: number): void {
    if (speed >= 3000) {
      this.elSpeedXY.style.color = '#e879f9';
      this.elSpeedXY.style.textShadow = '0 0 18px rgba(232, 121, 249, 0.72)';
    } else if (speed >= 2000) {
      this.elSpeedXY.style.color = '#fbbf24';
      this.elSpeedXY.style.textShadow = '0 0 14px rgba(251, 191, 36, 0.55)';
    } else if (speed >= 1000) {
      this.elSpeedXY.style.color = '#22d3ee';
      this.elSpeedXY.style.textShadow = '0 0 12px rgba(34, 211, 238, 0.45)';
    } else {
      this.elSpeedXY.style.color = '#f8fafc';
      this.elSpeedXY.style.textShadow = '0 2px 10px rgba(0, 0, 0, 0.5)';
    }
  }
}
