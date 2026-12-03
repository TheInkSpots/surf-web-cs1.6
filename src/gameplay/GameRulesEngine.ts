// src/gameplay/GameRulesEngine.ts
import { TeamId } from '../core/memoryAbi';
import { BombSiteId, MapType } from '../physics/BrushBuilder';
import { EconomySystem } from './EconomySystem';
import { RoundScoreSnapshot, TeamMatchManager } from './TeamMatchManager';

export type RoundPhase =
  | 'Invulnerable_TIME'
  | 'LIVE_ROUND'
  | 'BOMB_PLANTED'
  | 'ROUND_END';

export interface GameRulesConfig {
  /** Spawn protection / round-start grace period (3..5s, default 4.0s) */
  invulnerableTimeSec: number;
  /** Standard live round clock (105..120s = 1:45..2:00, default 115s = 1:55) */
  liveRoundTimeSec: number;
  /** C4 countdown duration overriding round clock (default 45s) */
  bombTimerSec: number;
  /** Round-end banner & cash settlement delay before next round (default 5.0s) */
  roundEndTimeSec: number;
}

export const DEFAULT_GAME_RULES_CONFIG: GameRulesConfig = {
  invulnerableTimeSec: 4.0,
  liveRoundTimeSec: 115,
  bombTimerSec: 45,
  roundEndTimeSec: 5.0,
};

export interface GameRulesSnapshot {
  mapType: MapType;
  matchActive: boolean;
  phase: RoundPhase;
  phaseTimerSec: number;
  roundNumber: number;
  tScore: number;
  ctScore: number;
  spawnProtected: boolean;
  plantedSite: BombSiteId | null;
  lastWinner: TeamId | null;
  winBanner: string | null;
  winBonus: number;
  lossBonus: number;
}

export interface GameRulesCallbacks {
  onPhaseChange?: (
    phase: RoundPhase,
    prevPhase: RoundPhase,
    state: GameRulesSnapshot,
  ) => void;
  onSpawnProtectionChanged?: (active: boolean) => void;
  onRoundEnd?: (
    winner: TeamId,
    viaObjective: boolean,
    bannerText: string,
    snapshot: RoundScoreSnapshot,
    state: GameRulesSnapshot,
  ) => void;
  onNextRoundStart?: (roundNumber: number, state: GameRulesSnapshot) => void;
}

/**
 * Maps have their own default bot enablement based on MapType:
 * - Surf maps default to NO bots unless the player explicitly enables bots.
 * - Bomb, Medieval, and Zombie Escape maps default to bots enabled.
 */
export function getDefaultBotsEnabledForMapType(mapType: MapType): boolean {
  return mapType !== 'surf';
}

export function formatMapTypeLabel(mapType: MapType): string {
  switch (mapType) {
    case 'bomb':
      return 'BOMB DEFUSAL';
    case 'surf':
      return 'SURF';
    case 'zombie_escape':
      return 'ZOMBIE ESCAPE';
    case 'medieval':
      return 'TF2 MEDIEVAL';
  }
}

export class GameRulesEngine {
  private readonly matchManager: TeamMatchManager;
  private readonly economy: EconomySystem;
  private readonly callbacks: GameRulesCallbacks;
  private readonly config: GameRulesConfig;

  private mapType: MapType = 'surf';
  private matchActive = false;
  private phase: RoundPhase = 'LIVE_ROUND';
  private phaseTimerSec = DEFAULT_GAME_RULES_CONFIG.liveRoundTimeSec;
  private roundNumber = 1;
  private tScore = 0;
  private ctScore = 0;
  private plantedSite: BombSiteId | null = null;
  private lastWinner: TeamId | null = null;
  private winBanner: string | null = null;
  private winBonus = 0;
  private lossBonus = 0;
  private spawnProtected = false;

  constructor(
    matchManager: TeamMatchManager,
    economy: EconomySystem,
    callbacks: GameRulesCallbacks = {},
    config: Partial<GameRulesConfig> = {},
  ) {
    this.matchManager = matchManager;
    this.economy = economy;
    this.callbacks = callbacks;
    this.config = {
      invulnerableTimeSec: Math.max(
        3,
        Math.min(5, config.invulnerableTimeSec ?? DEFAULT_GAME_RULES_CONFIG.invulnerableTimeSec),
      ),
      liveRoundTimeSec: Math.max(
        105,
        Math.min(120, config.liveRoundTimeSec ?? DEFAULT_GAME_RULES_CONFIG.liveRoundTimeSec),
      ),
      bombTimerSec: Math.max(10, config.bombTimerSec ?? DEFAULT_GAME_RULES_CONFIG.bombTimerSec),
      roundEndTimeSec: Math.max(
        1,
        config.roundEndTimeSec ?? DEFAULT_GAME_RULES_CONFIG.roundEndTimeSec,
      ),
    };
  }

  public getMapType(): MapType {
    return this.mapType;
  }

  public isBombMode(): boolean {
    return this.mapType === 'bomb';
  }

  public isMedievalMap(): boolean {
    return this.mapType === 'medieval';
  }

  public isMatchActive(): boolean {
    return this.matchActive;
  }

  public getPhase(): RoundPhase {
    return this.phase;
  }

  public isSpawnProtected(): boolean {
    return this.spawnProtected;
  }

  public getConfig(): Readonly<GameRulesConfig> {
    return this.config;
  }

  public getSnapshot(): GameRulesSnapshot {
    return {
      mapType: this.mapType,
      matchActive: this.matchActive,
      phase: this.phase,
      phaseTimerSec: this.phaseTimerSec,
      roundNumber: this.roundNumber,
      tScore: this.tScore,
      ctScore: this.ctScore,
      spawnProtected: this.spawnProtected,
      plantedSite: this.plantedSite,
      lastWinner: this.lastWinner,
      winBanner: this.winBanner,
      winBonus: this.winBonus,
      lossBonus: this.lossBonus,
    };
  }

  /**
   * Configure the active MapType & match state (e.g. on map load, team swap, or bot toggle).
   */
  public configureMatch(mapType: MapType, matchActive: boolean, resetScores = true): void {
    this.mapType = mapType;
    this.matchActive = matchActive;

    if (resetScores) {
      this.tScore = 0;
      this.ctScore = 0;
      this.roundNumber = 1;
      this.matchManager.resetScores();
    }

    this.beginRound(this.roundNumber, false);
  }

  /**
   * Enter a fresh round: starts in Invulnerable_TIME (3-5s spawn protection)
   * when a bot/team match is active, or LIVE_ROUND in solo sandbox mode.
   */
  public beginRound(roundNumber = this.roundNumber, emitPhaseEvent = true): void {
    const prev = this.phase;
    this.roundNumber = roundNumber;
    this.plantedSite = null;
    this.lastWinner = null;
    this.winBanner = null;
    this.winBonus = 0;
    this.lossBonus = 0;

    if (this.matchActive) {
      this.phase = 'Invulnerable_TIME';
      this.phaseTimerSec = this.config.invulnerableTimeSec;
      this.setSpawnProtected(true);
    } else {
      this.phase = 'LIVE_ROUND';
      this.phaseTimerSec = this.config.liveRoundTimeSec;
      this.setSpawnProtected(false);
    }

    if (emitPhaseEvent && prev !== this.phase) {
      this.callbacks.onPhaseChange?.(this.phase, prev, this.getSnapshot());
    }
  }

  /**
   * Override the round clock with the 45s C4 countdown when Terrorists plant at A/B.
   */
  public onBombPlanted(site: BombSiteId | null, countdownSec = this.config.bombTimerSec): void {
    if (this.phase === 'ROUND_END') return;
    const prev = this.phase;
    this.plantedSite = site;
    this.phase = 'BOMB_PLANTED';
    this.phaseTimerSec = Math.max(0, countdownSec);
    this.setSpawnProtected(false);
    this.callbacks.onPhaseChange?.(this.phase, prev, this.getSnapshot());
  }

  public onBombDefused(): void {
    if (this.phase === 'ROUND_END') return;
    const siteTag = this.plantedSite ? ` AT SITE ${this.plantedSite}` : '';
    this.finishRound(
      TeamId.CT,
      true,
      `BOMB DEFUSED${siteTag} — COUNTER-TERRORISTS WIN`,
    );
  }

  public onBombDetonated(): void {
    if (this.phase === 'ROUND_END') return;
    const siteTag = this.plantedSite ? `SITE ${this.plantedSite}` : 'TARGET';
    this.finishRound(
      TeamId.T,
      true,
      `${siteTag} BOMBED — TERRORISTS WIN`,
    );
  }

  public finishRound(winner: TeamId, viaObjective: boolean, bannerText: string): void {
    if (this.phase === 'ROUND_END') return;
    const snap = this.matchManager.forceRoundWin(winner, viaObjective);
    this.enterRoundEnd(winner, viaObjective, bannerText, snap);
  }

  /**
   * Advance the round state machine deterministically on every 100 Hz physics tick.
   */
  public stepTick(
    tick: number,
    dtSec: number,
    c4Planted: boolean,
    c4CountdownSec?: number,
  ): void {
    if (!this.matchActive) {
      if (this.spawnProtected) this.setSpawnProtected(false);
      return;
    }

    if (
      this.phase === 'Invulnerable_TIME' ||
      this.phase === 'LIVE_ROUND' ||
      this.phase === 'BOMB_PLANTED'
    ) {
      this.economy.stepRoundTime(dtSec);
    }

    if (this.phase === 'Invulnerable_TIME') {
      this.phaseTimerSec = Math.max(0, this.phaseTimerSec - dtSec);
      if (this.phaseTimerSec <= 0) {
        const prev = this.phase;
        this.phase = 'LIVE_ROUND';
        this.phaseTimerSec = this.config.liveRoundTimeSec;
        this.setSpawnProtected(false);
        this.callbacks.onPhaseChange?.(this.phase, prev, this.getSnapshot());
      }
      return;
    }

    if (this.phase === 'LIVE_ROUND') {
      if (c4Planted) {
        this.onBombPlanted(this.plantedSite, c4CountdownSec ?? this.config.bombTimerSec);
        return;
      }

      this.phaseTimerSec = Math.max(0, this.phaseTimerSec - dtSec);

      const { winner, snapshot } = this.matchManager.evaluateRound(tick, false);
      if (winner !== null) {
        const winText =
          winner === TeamId.CT ? 'COUNTER-TERRORISTS WIN' : 'TERRORISTS WIN';
        this.enterRoundEnd(winner, false, winText, snapshot);
        return;
      }

      if (this.phaseTimerSec <= 0) {
        this.finishRound(TeamId.CT, false, 'ROUND TIME EXPIRED — COUNTER-TERRORISTS WIN');
      }
      return;
    }

    if (this.phase === 'BOMB_PLANTED') {
      if (c4CountdownSec !== undefined) {
        this.phaseTimerSec = Math.max(0, c4CountdownSec);
      } else {
        this.phaseTimerSec = Math.max(0, this.phaseTimerSec - dtSec);
      }

      // While C4 is planted, eliminating all Ts does NOT end the round (CTs must defuse),
      // while eliminating all CTs ends the round as a Terrorist win.
      const { winner, snapshot } = this.matchManager.evaluateRound(tick, true);
      if (winner !== null) {
        const winText =
          winner === TeamId.CT ? 'COUNTER-TERRORISTS WIN' : 'TERRORISTS WIN';
        this.enterRoundEnd(winner, false, winText, snapshot);
      }
      return;
    }

    if (this.phase === 'ROUND_END') {
      this.phaseTimerSec = Math.max(0, this.phaseTimerSec - dtSec);
      if (this.phaseTimerSec <= 0) {
        this.roundNumber += 1;
        this.beginRound(this.roundNumber, true);
        this.callbacks.onNextRoundStart?.(this.roundNumber, this.getSnapshot());
      }
    }
  }

  private enterRoundEnd(
    winner: TeamId,
    viaObjective: boolean,
    bannerText: string,
    snapshot: RoundScoreSnapshot,
  ): void {
    const prev = this.phase;
    this.phase = 'ROUND_END';
    this.phaseTimerSec = this.config.roundEndTimeSec;
    this.tScore = snapshot.tScore;
    this.ctScore = snapshot.ctScore;
    this.lastWinner = winner;
    this.winBanner = bannerText;
    this.winBonus = snapshot.winBonus;
    this.lossBonus = snapshot.lossBonus;
    this.setSpawnProtected(false);

    const state = this.getSnapshot();
    this.callbacks.onPhaseChange?.(this.phase, prev, state);
    this.callbacks.onRoundEnd?.(winner, viaObjective, bannerText, snapshot, state);
  }

  private setSpawnProtected(active: boolean): void {
    if (this.spawnProtected === active) return;
    this.spawnProtected = active;
    this.callbacks.onSpawnProtectionChanged?.(active);
  }
}
