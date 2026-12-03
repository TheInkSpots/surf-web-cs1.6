// src/maps/mapRegistry.ts
import { MapType } from '../physics/BrushBuilder';
import { buildSurfSandbox01, MapBuildResult } from './surfSandbox01';
import { buildSurfSandbox02 } from './surfSandbox02';
import { buildSurfSandbox03 } from './surfSandbox03';
import { buildSurfSandbox04 } from './surfSandbox04';
import { buildDeDust2 } from './deDust2';
import { buildDeDust2Authentic } from './de_dust2_auth';
export type { MapType };

export type MapId =
  | 'surf_sandbox_01'
  | 'surf_sandbox_02'
  | 'surf_sandbox_03'
  | 'surf_sandbox_04'
  | 'de_dust2_auth'
  | 'de_dust2';

export interface MapDefinition {
  id: MapId;
  name: string;
  shortName: string;
  mapType: MapType;
  /** Default bot toggle for this map (surf maps default to false unless player enables bots) */
  defaultBotsEnabled: boolean;
  stages: number;
  difficulty: 'TIER 1' | 'TIER 2' | 'TIER 3' | 'TIER 4';
  description: string;
  build: () => MapBuildResult;
}

export const MAP_LIST: readonly MapDefinition[] = [
  {
    id: 'surf_sandbox_01',
    name: 'Surf Sandbox 01 — Citadel Course',
    shortName: 'MAP 01: SANDBOX',
    mapType: 'surf',
    defaultBotsEnabled: false,
    stages: 4,
    difficulty: 'TIER 1',
    description: '4-stage classic surf course + calibration & VPhysics prop lab.',
    build: buildSurfSandbox01,
  },
  {
    id: 'surf_sandbox_02',
    name: 'Surf Sandbox 02 — Combat Range',
    shortName: 'MAP 02: COMBAT',
    mapType: 'surf',
    defaultBotsEnabled: false,
    stages: 3,
    difficulty: 'TIER 2',
    description: '3-stage combat surf with armory, bleeding targets & finish arena.',
    build: buildSurfSandbox02,
  },
  {
    id: 'surf_sandbox_03',
    name: 'Surf Sandbox 03 — Citadel Gauntlet',
    shortName: 'MAP 03: GAUNTLET',
    mapType: 'surf',
    defaultBotsEnabled: false,
    stages: 5,
    difficulty: 'TIER 3',
    description: '5-stage extended course with 16u step-up stairs, dual split, 90° bank & armories.',
    build: buildSurfSandbox03,
  },
  {
    id: 'surf_sandbox_04',
    name: 'Surf Sandbox 04',
    shortName: 'MAP 04: Final Test',
    mapType: 'surf',
    defaultBotsEnabled: false,
    stages: 6,
    difficulty: 'TIER 4',
    description: 'Rigid body, grav gun, vehicle, and ladder testing (solo by default).',
    build: buildSurfSandbox04,
  },
  {
    id: 'de_dust2_auth',
    name: 'de_dust2 Auth (Bomb Defusal)',
    shortName: 'de_dust2 Auth (Bomb)',
    mapType: 'bomb',
    defaultBotsEnabled: true,
    stages: 7,
    difficulty: 'TIER 4',
    description: 'CS 1.6 Bomb Defusal (Sites A & B) • Long A / Mid / B Tunnels • Full NavGraph',
    build: buildDeDust2Authentic,
  },
  {
    id: 'de_dust2',
    name: 'de_dust2 (Bomb Defusal)',
    shortName: 'de_dust2 (Bomb)',
    mapType: 'bomb',
    defaultBotsEnabled: true,
    stages: 7,
    difficulty: 'TIER 4',
    description: 'CS 1.6 Bomb Defusal (Sites A & B) • Long A / Mid / B Tunnels • Full NavGraph',
    build: buildDeDust2,
  },
];

export const DEFAULT_MAP_ID: MapId = 'surf_sandbox_04';

export function getMapById(id: MapId): MapDefinition {
  return MAP_LIST.find((m) => m.id === id) ?? MAP_LIST[0];
}
