// src/gameplay/TeamMatchManager.ts
import {
  ACTOR_I32_BASE_INDEX,
  ACTOR_I32_STRIDE,
  ActorI32,
  MAX_ACTORS,
  PhysicsMemoryAbi,
  TeamId,
} from '../core/memoryAbi';
import { GoldSrcPhysicsEngine, SpawnPoint } from '../physics/GoldSrcPhysicsEngine';
import { BotController } from './BotController';
import { CS16_START_CASH, EconomySystem } from './EconomySystem';
import { BotMatchConfig, DEFAULT_BOT_MATCH_CONFIG } from '../ui/MenuController';

export interface TeamSpawnConfig {
  tSpawns?: readonly SpawnPoint[];
  ctSpawns?: readonly SpawnPoint[];
  fallbackSpawn: SpawnPoint;
}

export interface RoundScoreSnapshot {
  tScore: number;
  ctScore: number;
  winBonus: number;
  lossBonus: number;
}

export class TeamMatchManager {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly bots: BotController;
  private readonly economy?: EconomySystem;

  private spawnConfig: TeamSpawnConfig;
  private playerTeam: TeamId = TeamId.CT;
  private botConfig: BotMatchConfig = { ...DEFAULT_BOT_MATCH_CONFIG };

  private tScore = 0;
  private ctScore = 0;
  private roundEnded = false;

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    bots: BotController,
    spawnConfig: TeamSpawnConfig,
    economy?: EconomySystem,
  ) {
    this.abi = abi;
    this.physics = physics;
    this.bots = bots;
    this.spawnConfig = spawnConfig;
    this.economy = economy;
  }

  public resetScores(): void {
    this.tScore = 0;
    this.ctScore = 0;
    this.roundEnded = false;
  }

  public configure(
    spawnConfig: TeamSpawnConfig,
    playerTeam: TeamId,
    botConfig: BotMatchConfig,
  ): SpawnPoint {
    this.spawnConfig = spawnConfig;
    this.playerTeam = playerTeam;
    this.botConfig = { ...botConfig };
    this.economy?.resetMatch();
    return this.startNewRound(0, false);
  }

  public startNewRound(_tick: number, preserveSurvivors = true): SpawnPoint {
    this.roundEnded = false;
    const i32 = this.abi.i32;

    const ctPool =
      this.spawnConfig.ctSpawns && this.spawnConfig.ctSpawns.length > 0
        ? this.spawnConfig.ctSpawns
        : [this.spawnConfig.fallbackSpawn];
    const tPool =
      this.spawnConfig.tSpawns && this.spawnConfig.tSpawns.length > 0
        ? this.spawnConfig.tSpawns
        : [this.spawnConfig.fallbackSpawn];

    let ctCursor = 0;
    let tCursor = 0;
    const nextSpawnFor = (team: TeamId): SpawnPoint => {
      if (team === TeamId.CT) {
        const sp = ctPool[ctCursor % ctPool.length];
        ctCursor++;
        return sp;
      }
      const sp = tPool[tCursor % tPool.length];
      tCursor++;
      return sp;
    };

    // 1. Spawn local human player (Actor 0)
    const pIdx = ACTOR_I32_BASE_INDEX;
    const pWasAlive = preserveSurvivors && i32[pIdx + ActorI32.ALIVE] === 1;
    const pCash = this.economy ? this.economy.getCash(0) : CS16_START_CASH;
    const pArmor = pWasAlive ? i32[pIdx + ActorI32.ARMOR] : 0;
    const pHelmet = pWasAlive && i32[pIdx + ActorI32.HAS_HELMET] === 1;
    const playerSpawn = nextSpawnFor(this.playerTeam);

    this.physics.spawnActor(0, this.playerTeam, playerSpawn, false, {
      cash: pCash,
      armor: pArmor,
      helmet: pHelmet,
      activeSlot: 1,
    });

    // 2. Spawn or deactivate bot slots (1..MAX_ACTORS-1)
    if (!this.botConfig.enabled) {
      for (let id = 1; id < MAX_ACTORS; id++) {
        const idx = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
        i32[idx + ActorI32.ACTIVE] = 0;
        i32[idx + ActorI32.ALIVE] = 0;
        i32[idx + ActorI32.TEAM] = TeamId.SPEC;
      }
      this.bots.reset();
      this.economy?.onNewRound();
      return playerSpawn;
    }

    let remCt = Math.max(0, this.botConfig.ctCount);
    let remT = Math.max(0, this.botConfig.tCount);

    for (let id = 1; id < MAX_ACTORS; id++) {
      const idx = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      let team: TeamId | null = null;
      if (remCt > 0 && remT > 0) {
        team = id % 2 === 1 ? TeamId.CT : TeamId.T;
        if (team === TeamId.CT) remCt--;
        else remT--;
      } else if (remCt > 0) {
        team = TeamId.CT;
        remCt--;
      } else if (remT > 0) {
        team = TeamId.T;
        remT--;
      }

      if (team === null) {
        i32[idx + ActorI32.ACTIVE] = 0;
        i32[idx + ActorI32.ALIVE] = 0;
        i32[idx + ActorI32.TEAM] = TeamId.SPEC;
        continue;
      }

      const bWasAlive = preserveSurvivors && i32[idx + ActorI32.ALIVE] === 1;
      const bCash = this.economy ? this.economy.getCash(id) : CS16_START_CASH;
      const bArmor = bWasAlive ? i32[idx + ActorI32.ARMOR] : 0;
      const bHelmet = bWasAlive && i32[idx + ActorI32.HAS_HELMET] === 1;
      const bSpawn = nextSpawnFor(team);

      this.physics.spawnActor(id, team, bSpawn, true, {
        cash: bCash,
        armor: bArmor,
        helmet: bHelmet,
        activeSlot: 1,
      });
    }

    this.economy?.onNewRound();
    this.bots.setAccuracy(this.botConfig.accuracyPct);
    this.bots.reset();
    return playerSpawn;
  }

  public awardFrag(killerId: number): void {
    if (killerId < 0 || killerId >= MAX_ACTORS) return;
    if (!this.economy) {
      const idx = ACTOR_I32_BASE_INDEX + killerId * ACTOR_I32_STRIDE + ActorI32.CASH;
      this.abi.i32[idx] = Math.min(16000, this.abi.i32[idx] + 300);
    }
  }

  public forceRoundWin(winner: TeamId, viaObjective = false): RoundScoreSnapshot {
    if (this.roundEnded) {
      return { tScore: this.tScore, ctScore: this.ctScore, winBonus: 0, lossBonus: 0 };
    }
    this.roundEnded = true;
    if (winner === TeamId.CT) this.ctScore += 1;
    else if (winner === TeamId.T) this.tScore += 1;

    const payout = this.economy
      ? this.economy.settleRoundEnd(winner, viaObjective)
      : { winBonus: 3250, lossBonus: 1400 };

    return {
      tScore: this.tScore,
      ctScore: this.ctScore,
      winBonus: payout.winBonus,
      lossBonus: payout.lossBonus,
    };
  }

  public evaluateRound(
    _tick: number,
    c4Planted = false,
  ): { winner: TeamId | null; snapshot: RoundScoreSnapshot } {
    if (!this.botConfig.enabled || this.roundEnded) {
      return {
        winner: null,
        snapshot: { tScore: this.tScore, ctScore: this.ctScore, winBonus: 0, lossBonus: 0 },
      };
    }

    const i32 = this.abi.i32;
    let tTotal = 0;
    let ctTotal = 0;
    let tAlive = 0;
    let ctAlive = 0;

    for (let id = 0; id < MAX_ACTORS; id++) {
      const idx = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (i32[idx + ActorI32.ACTIVE] !== 1) continue;
      const team = i32[idx + ActorI32.TEAM] as TeamId;
      const alive = i32[idx + ActorI32.ALIVE] === 1;
      if (team === TeamId.T) {
        tTotal++;
        if (alive) tAlive++;
      } else if (team === TeamId.CT) {
        ctTotal++;
        if (alive) ctAlive++;
      }
    }

    if (tTotal === 0 || ctTotal === 0) {
      return {
        winner: null,
        snapshot: { tScore: this.tScore, ctScore: this.ctScore, winBonus: 0, lossBonus: 0 },
      };
    }

    // Authentic CS 1.6 rule: if C4 is planted, eliminating all Ts does not end the round until CT defuses
    if (tAlive === 0 && !c4Planted) {
      return { winner: TeamId.CT, snapshot: this.forceRoundWin(TeamId.CT, false) };
    }
    if (ctAlive === 0) {
      return { winner: TeamId.T, snapshot: this.forceRoundWin(TeamId.T, false) };
    }

    return {
      winner: null,
      snapshot: { tScore: this.tScore, ctScore: this.ctScore, winBonus: 0, lossBonus: 0 },
    };
  }
}
