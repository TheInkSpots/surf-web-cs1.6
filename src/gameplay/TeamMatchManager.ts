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
import { BotMatchConfig, DEFAULT_BOT_MATCH_CONFIG } from '../ui/MenuController';

export interface TeamSpawnConfig {
  tSpawns?: SpawnPoint[];
  ctSpawns?: SpawnPoint[];
  fallbackSpawn: SpawnPoint;
}

export interface MatchScoreSnapshot {
  tScore: number;
  ctScore: number;
  tAlive: number;
  ctAlive: number;
  roundNumber: number;
  roundTimeLeftSec: number;
  playerTeam: TeamId;
}

export class TeamMatchManager {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly bots: BotController;
  private spawns: TeamSpawnConfig;
  private tScore = 0;
  private ctScore = 0;
  private roundNumber = 1;
  private roundEndTick = 0;
  private botConfig: BotMatchConfig = { ...DEFAULT_BOT_MATCH_CONFIG };
  private playerTeam: TeamId = TeamId.CT;

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    bots: BotController,
    spawns: TeamSpawnConfig,
  ) {
    this.abi = abi;
    this.physics = physics;
    this.bots = bots;
    this.spawns = spawns;
  }

  public resetScores(): void {
    this.tScore = 0;
    this.ctScore = 0;
    this.roundNumber = 1;
  }

  public configure(
    spawns: TeamSpawnConfig,
    playerTeam: TeamId,
    botConfig: BotMatchConfig = DEFAULT_BOT_MATCH_CONFIG,
  ): SpawnPoint {
    this.spawns = spawns;
    this.playerTeam = playerTeam;
    this.botConfig = { ...botConfig };
    this.bots.setAccuracy(this.botConfig.accuracyPct);
    return this.startNewRound(0);
  }

  public startNewRound(currentTick: number): SpawnPoint {
    this.bots.clearBots();
    this.bots.setAccuracy(this.botConfig.accuracyPct);
    this.roundEndTick = currentTick + 115 * 100; // 1:55 round timer at 100 Hz

    // Deactivate and clear all actor slots first
    for (let id = 0; id < MAX_ACTORS; id++) {
      const idx = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      this.abi.i32[idx + ActorI32.ACTIVE] = 0;
      this.abi.i32[idx + ActorI32.ALIVE] = 0;
      this.abi.i32[idx + ActorI32.IS_BOT] = 0;
      this.abi.i32[idx + ActorI32.TEAM] = TeamId.SPEC;
    }

    // Slot 0 = Local human player
    const pSpawn = this.pickSpawn(this.playerTeam, 0);
    this.physics.spawnActor(0, this.playerTeam, pSpawn, false, {
      cash: 1600,
      armor: 100,
      helmet: true,
    });

    // Solo mode (without bots): leave slots 1..15 inactive
    if (!this.botConfig.enabled) {
      return pSpawn;
    }

    let nextId = 1;

    // Populate exact Terrorist bot count configured in menu
    const tSpawnOffset = this.playerTeam === TeamId.T ? 1 : 0;
    for (let k = 0; k < this.botConfig.tCount && nextId < MAX_ACTORS; k++, nextId++) {
      this.physics.spawnActor(
        nextId,
        TeamId.T,
        this.pickSpawn(TeamId.T, k + tSpawnOffset),
        true,
        { cash: 3200 },
      );
      this.bots.registerBot(nextId);
    }

    // Populate exact Counter-Terrorist bot count configured in menu
    const ctSpawnOffset = this.playerTeam === TeamId.CT ? 1 : 0;
    for (let k = 0; k < this.botConfig.ctCount && nextId < MAX_ACTORS; k++, nextId++) {
      this.physics.spawnActor(
        nextId,
        TeamId.CT,
        this.pickSpawn(TeamId.CT, k + ctSpawnOffset),
        true,
        { cash: 3200 },
      );
      this.bots.registerBot(nextId);
    }

    return pSpawn;
  }

  public awardFrag(killerId: number): void {
    if (killerId < 0 || killerId >= MAX_ACTORS) return;
    const i = ACTOR_I32_BASE_INDEX + killerId * ACTOR_I32_STRIDE;
    this.abi.i32[i + ActorI32.CASH] = Math.min(16000, this.abi.i32[i + ActorI32.CASH] + 300);
  }

  public evaluateRound(currentTick: number): { winner: TeamId | null; snapshot: MatchScoreSnapshot } {
    let tAlive = 0;
    let ctAlive = 0;
    let tTotal = 0;
    let ctTotal = 0;

    for (let id = 0; id < MAX_ACTORS; id++) {
      const i = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (this.abi.i32[i + ActorI32.ACTIVE] !== 1) continue;
      const team = this.abi.i32[i + ActorI32.TEAM] as TeamId;
      const alive = this.abi.i32[i + ActorI32.ALIVE] === 1;
      if (team === TeamId.T) {
        tTotal++;
        if (alive) tAlive++;
      } else if (team === TeamId.CT) {
        ctTotal++;
        if (alive) ctAlive++;
      }
    }

    let winner: TeamId | null = null;
    if (this.botConfig.enabled && tTotal > 0 && ctTotal > 0) {
      if (tAlive === 0) winner = TeamId.CT;
      else if (ctAlive === 0) winner = TeamId.T;
      else if (currentTick >= this.roundEndTick) winner = TeamId.CT;
    }

    if (winner === TeamId.T) {
      this.tScore++;
      this.roundNumber++;
    } else if (winner === TeamId.CT) {
      this.ctScore++;
      this.roundNumber++;
    }

    return {
      winner,
      snapshot: {
        tScore: this.tScore,
        ctScore: this.ctScore,
        tAlive,
        ctAlive,
        roundNumber: this.roundNumber,
        roundTimeLeftSec: Math.max(0, (this.roundEndTick - currentTick) * 0.01),
        playerTeam: this.playerTeam,
      },
    };
  }

  private pickSpawn(team: TeamId, index: number): SpawnPoint {
    const list = team === TeamId.T ? this.spawns.tSpawns : this.spawns.ctSpawns;
    if (list && list.length > 0) {
      return list[index % list.length];
    }
    // Fallback grid offset around map's single spawn so bots never start overlapping
    const row = Math.floor(index / 4);
    const col = index % 4;
    const sideOffset = team === TeamId.T ? 180 : -60;
    return {
      x: this.spawns.fallbackSpawn.x + sideOffset + row * 48,
      y: this.spawns.fallbackSpawn.y + (col - 1.5) * 48,
      z: this.spawns.fallbackSpawn.z,
      yaw: team === TeamId.T ? Math.PI : this.spawns.fallbackSpawn.yaw,
      pitch: 0,
    };
  }
}
