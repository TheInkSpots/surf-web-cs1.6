// src/gameplay/WeaponCatalog.ts
import { TeamId } from '../core/memoryAbi';

export type WeaponId =
  // Pistols (Slot 2)
  | 'glock18'
  | 'usp'
  | 'deagle'
  // Shotguns (Slot 1)
  | 'm3'
  // SMGs (Slot 1)
  | 'mp5'
  // Rifles & Snipers (Slot 1)
  | 'famas'
  | 'ak47'
  | 'm4a1'
  | 'scout'
  | 'awp'
  // Machine Guns (Slot 1)
  | 'm249'
  // Melee (Slot 3)
  | 'knife'
  | 'broadsword'
  // Utility & Objective (Slots 5 & 6)
  | 'hegrenade'
  | 'c4'
  // Medieval Mode Gear (Slots 1, 2, 5)
  | 'longbow'
  | 'shield'
  | 'banner';

export type BuyCategory =
  | 'pistols'
  | 'shotguns'
  | 'smgs'
  | 'rifles'
  | 'machineguns'
  | 'equipment'
  | 'medieval';

export interface SprayStep {
  /** Upward camera punch in degrees */
  pitchDeg: number;
  /** Horizontal yaw pull in degrees (+left, -right) */
  yawDeg: number;
  /** Additional projectile spread in radians */
  spreadRad: number;
}

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  shortName: string;
  slot: 1 | 2 | 3 | 5 | 6;
  category: BuyCategory;
  price: number;
  killReward: number;
  /** Team restriction; undefined means available to both teams */
  teamOnly?: TeamId;
  /** Authentic CS 1.6 movement cap (Hammer u/s) */
  maxSpeed: number;
  /** Scoped or charging movement cap (Hammer u/s) */
  altMaxSpeed?: number;
  damage: number;
  silencedDamage?: number;
  /** Fraction of damage passing through Kevlar/Helmet (CS 1.6 armor penetration) */
  armorRatio: number;
  fireIntervalSec: number;
  reloadSec: number;
  clipMax: number;
  reserveMax: number;
  automatic: boolean;
  pellets?: number;
  range: number;
  impulse: number;
  soundRadius: number;
  silencedSoundRadius?: number;
  /** Base standing spread (rad) */
  baseSpreadRad: number;
  /** Unscoped spread for sniper rifles (rad) */
  unscopedSpreadRad?: number;
  /** Movement spread penalty multiplier */
  moveSpreadScale: number;
  /** Jump/airborne spread penalty (rad) */
  airSpreadRad: number;
  hasScope?: boolean;
  hasSilencer?: boolean;
  hasBurst?: boolean;
  isMedieval?: boolean;
  tracerColor: number;
  /** Deterministic CS 1.6 recoil spray table */
  sprayTable?: readonly SprayStep[];
}

/** Deterministic CS 1.6 AK-47 30-round T-shaped spray pattern (pitch/yaw punch per shot) */
const AK47_SPRAY: readonly SprayStep[] = [
  { pitchDeg: 0.72, yawDeg: 0.02, spreadRad: 0.0016 },
  { pitchDeg: 1.05, yawDeg: 0.08, spreadRad: 0.0035 },
  { pitchDeg: 1.38, yawDeg: -0.14, spreadRad: 0.0065 },
  { pitchDeg: 1.62, yawDeg: 0.28, spreadRad: 0.0105 },
  { pitchDeg: 1.55, yawDeg: 0.52, spreadRad: 0.015 },
  { pitchDeg: 1.25, yawDeg: 0.85, spreadRad: 0.02 },
  { pitchDeg: 0.88, yawDeg: 1.05, spreadRad: 0.024 },
  { pitchDeg: 0.45, yawDeg: 0.92, spreadRad: 0.027 },
  { pitchDeg: 0.18, yawDeg: -0.65, spreadRad: 0.029 },
  { pitchDeg: 0.12, yawDeg: -1.18, spreadRad: 0.031 },
  { pitchDeg: 0.1, yawDeg: -1.24, spreadRad: 0.032 },
  { pitchDeg: 0.08, yawDeg: -0.95, spreadRad: 0.033 },
  { pitchDeg: 0.12, yawDeg: 0.45, spreadRad: 0.033 },
  { pitchDeg: 0.14, yawDeg: 1.15, spreadRad: 0.034 },
  { pitchDeg: 0.1, yawDeg: 1.28, spreadRad: 0.035 },
  { pitchDeg: 0.08, yawDeg: 0.75, spreadRad: 0.035 },
  { pitchDeg: 0.1, yawDeg: -0.78, spreadRad: 0.036 },
  { pitchDeg: 0.12, yawDeg: -1.12, spreadRad: 0.036 },
  { pitchDeg: 0.08, yawDeg: -0.64, spreadRad: 0.036 },
  { pitchDeg: 0.1, yawDeg: 0.82, spreadRad: 0.036 },
];

/** Deterministic CS 1.6 M4A1 spray pattern (tighter vertical climb, smoother horizontal sweep) */
const M4A1_SPRAY: readonly SprayStep[] = [
  { pitchDeg: 0.54, yawDeg: 0.0, spreadRad: 0.0014 },
  { pitchDeg: 0.78, yawDeg: -0.06, spreadRad: 0.003 },
  { pitchDeg: 1.02, yawDeg: 0.12, spreadRad: 0.0055 },
  { pitchDeg: 1.18, yawDeg: -0.22, spreadRad: 0.0085 },
  { pitchDeg: 1.12, yawDeg: -0.48, spreadRad: 0.012 },
  { pitchDeg: 0.92, yawDeg: -0.72, spreadRad: 0.0155 },
  { pitchDeg: 0.65, yawDeg: -0.82, spreadRad: 0.019 },
  { pitchDeg: 0.35, yawDeg: 0.45, spreadRad: 0.021 },
  { pitchDeg: 0.18, yawDeg: 0.92, spreadRad: 0.023 },
  { pitchDeg: 0.14, yawDeg: 0.96, spreadRad: 0.024 },
  { pitchDeg: 0.1, yawDeg: 0.62, spreadRad: 0.025 },
  { pitchDeg: 0.1, yawDeg: -0.55, spreadRad: 0.026 },
  { pitchDeg: 0.12, yawDeg: -0.94, spreadRad: 0.026 },
  { pitchDeg: 0.1, yawDeg: -0.68, spreadRad: 0.027 },
  { pitchDeg: 0.08, yawDeg: 0.58, spreadRad: 0.027 },
  { pitchDeg: 0.08, yawDeg: 0.84, spreadRad: 0.028 },
];

const FAMAS_SPRAY: readonly SprayStep[] = [
  { pitchDeg: 0.56, yawDeg: 0.04, spreadRad: 0.0018 },
  { pitchDeg: 0.85, yawDeg: -0.1, spreadRad: 0.0042 },
  { pitchDeg: 1.08, yawDeg: 0.2, spreadRad: 0.0075 },
  { pitchDeg: 1.15, yawDeg: 0.44, spreadRad: 0.0115 },
  { pitchDeg: 0.9, yawDeg: 0.68, spreadRad: 0.016 },
  { pitchDeg: 0.55, yawDeg: -0.58, spreadRad: 0.02 },
  { pitchDeg: 0.25, yawDeg: -0.86, spreadRad: 0.023 },
  { pitchDeg: 0.15, yawDeg: 0.72, spreadRad: 0.025 },
];

const MP5_SPRAY: readonly SprayStep[] = [
  { pitchDeg: 0.38, yawDeg: 0.02, spreadRad: 0.0045 },
  { pitchDeg: 0.52, yawDeg: -0.12, spreadRad: 0.0065 },
  { pitchDeg: 0.64, yawDeg: 0.18, spreadRad: 0.009 },
  { pitchDeg: 0.58, yawDeg: 0.36, spreadRad: 0.012 },
  { pitchDeg: 0.42, yawDeg: -0.42, spreadRad: 0.015 },
  { pitchDeg: 0.24, yawDeg: -0.58, spreadRad: 0.018 },
  { pitchDeg: 0.18, yawDeg: 0.55, spreadRad: 0.02 },
];

const M249_SPRAY: readonly SprayStep[] = [
  { pitchDeg: 0.78, yawDeg: 0.12, spreadRad: 0.006 },
  { pitchDeg: 1.12, yawDeg: -0.25, spreadRad: 0.011 },
  { pitchDeg: 1.35, yawDeg: 0.55, spreadRad: 0.017 },
  { pitchDeg: 1.25, yawDeg: 0.92, spreadRad: 0.024 },
  { pitchDeg: 0.85, yawDeg: -0.98, spreadRad: 0.031 },
  { pitchDeg: 0.45, yawDeg: -1.35, spreadRad: 0.038 },
  { pitchDeg: 0.32, yawDeg: 1.28, spreadRad: 0.042 },
];

export const WEAPON_CATALOG: Record<WeaponId, WeaponSpec> = {
  // ---- PISTOLS (Slot 2) ----
  glock18: {
    id: 'glock18',
    name: '9x19mm Sidearm (Glock-18)',
    shortName: 'GLOCK-18',
    slot: 2,
    category: 'pistols',
    price: 400,
    killReward: 300,
    maxSpeed: 250,
    damage: 25,
    armorRatio: 0.47,
    fireIntervalSec: 0.15,
    reloadSec: 1.65,
    clipMax: 20,
    reserveMax: 120,
    automatic: false,
    range: 4096,
    impulse: 6800,
    soundRadius: 1650,
    baseSpreadRad: 0.009,
    moveSpreadScale: 0.000018,
    airSpreadRad: 0.045,
    hasBurst: true,
    tracerColor: 0xfde047,
  },
  usp: {
    id: 'usp',
    name: 'K&M .45 Tactical (USP)',
    shortName: 'USP .45',
    slot: 2,
    category: 'pistols',
    price: 500,
    killReward: 300,
    maxSpeed: 250,
    damage: 34,
    silencedDamage: 30,
    armorRatio: 0.5,
    fireIntervalSec: 0.16,
    reloadSec: 1.85,
    clipMax: 12,
    reserveMax: 100,
    automatic: false,
    range: 4096,
    impulse: 8200,
    soundRadius: 1800,
    silencedSoundRadius: 850,
    baseSpreadRad: 0.0075,
    moveSpreadScale: 0.000018,
    airSpreadRad: 0.045,
    hasSilencer: true,
    tracerColor: 0xfde047,
  },
  deagle: {
    id: 'deagle',
    name: 'Night Hawk .50C (Deagle)',
    shortName: 'DEAGLE .50',
    slot: 2,
    category: 'pistols',
    price: 650,
    killReward: 300,
    maxSpeed: 250,
    damage: 54,
    armorRatio: 0.75, // 54 * 4.0 * 0.75 = 162 HS through helmet (1-Deag)
    fireIntervalSec: 0.25,
    reloadSec: 1.9,
    clipMax: 7,
    reserveMax: 35,
    automatic: false,
    range: 4096,
    impulse: 15500,
    soundRadius: 2300,
    baseSpreadRad: 0.006,
    moveSpreadScale: 0.000032,
    airSpreadRad: 0.08,
    tracerColor: 0xfef08a,
  },

  // ---- SHOTGUNS (Slot 1) ----
  m3: {
    id: 'm3',
    name: 'Leone 12 Gauge Super (M3)',
    shortName: 'M3 SHOTGUN',
    slot: 1,
    category: 'shotguns',
    price: 1700,
    killReward: 300,
    maxSpeed: 230,
    damage: 20, // x9 pellets = 180 point-blank
    armorRatio: 0.5,
    fireIntervalSec: 0.88,
    reloadSec: 2.1,
    clipMax: 8,
    reserveMax: 32,
    automatic: false,
    pellets: 9,
    range: 2048,
    impulse: 6500,
    soundRadius: 2400,
    baseSpreadRad: 0.068,
    moveSpreadScale: 0.000015,
    airSpreadRad: 0.035,
    tracerColor: 0xfba94c,
  },

  // ---- SMGs (Slot 1) ----
  mp5: {
    id: 'mp5',
    name: 'K&M Sub-Machine Gun (MP5)',
    shortName: 'MP5 NAVY',
    slot: 1,
    category: 'smgs',
    price: 1500,
    killReward: 300,
    maxSpeed: 250,
    damage: 26,
    armorRatio: 0.5,
    fireIntervalSec: 0.08, // 750 RPM
    reloadSec: 2.0,
    clipMax: 30,
    reserveMax: 120,
    automatic: true,
    range: 4096,
    impulse: 7000,
    soundRadius: 1900,
    baseSpreadRad: 0.006,
    moveSpreadScale: 0.000016,
    airSpreadRad: 0.04,
    tracerColor: 0xfde047,
    sprayTable: MP5_SPRAY,
  },

  // ---- RIFLES & SNIPERS (Slot 1) ----
  famas: {
    id: 'famas',
    name: 'Clarion 5.56 (FAMAS)',
    shortName: 'FAMAS',
    slot: 1,
    category: 'rifles',
    price: 2250,
    killReward: 300,
    teamOnly: TeamId.CT,
    maxSpeed: 240,
    altMaxSpeed: 220,
    damage: 30,
    armorRatio: 0.7,
    fireIntervalSec: 0.09,
    reloadSec: 2.25,
    clipMax: 25,
    reserveMax: 90,
    automatic: true,
    range: 8192,
    impulse: 10500,
    soundRadius: 2300,
    baseSpreadRad: 0.004,
    moveSpreadScale: 0.000038,
    airSpreadRad: 0.075,
    hasBurst: true,
    tracerColor: 0xfef08a,
    sprayTable: FAMAS_SPRAY,
  },
  ak47: {
    id: 'ak47',
    name: 'CV-47 (AK-47)',
    shortName: 'AK-47',
    slot: 1,
    category: 'rifles',
    price: 2500,
    killReward: 300,
    teamOnly: TeamId.T,
    maxSpeed: 221,
    damage: 36,
    armorRatio: 0.775, // 36 * 4.0 * 0.775 = 111.6 -> authentic 1-tap helmet lethality
    fireIntervalSec: 0.0955, // ~600 RPM
    reloadSec: 2.2,
    clipMax: 30,
    reserveMax: 90,
    automatic: true,
    range: 8192,
    impulse: 13200,
    soundRadius: 2600,
    baseSpreadRad: 0.0022,
    moveSpreadScale: 0.00005,
    airSpreadRad: 0.09,
    tracerColor: 0xfde047,
    sprayTable: AK47_SPRAY,
  },
  m4a1: {
    id: 'm4a1',
    name: 'Maverick M4A1 Carbine',
    shortName: 'M4A1',
    slot: 1,
    category: 'rifles',
    price: 3100,
    killReward: 300,
    teamOnly: TeamId.CT,
    maxSpeed: 230,
    damage: 33,
    silencedDamage: 32,
    armorRatio: 0.7, // 33 * 4.0 * 0.70 = 92.4 vs helmet (authentic dink)
    fireIntervalSec: 0.0875, // ~685 RPM
    reloadSec: 2.25,
    clipMax: 30,
    reserveMax: 90,
    automatic: true,
    range: 8192,
    impulse: 11800,
    soundRadius: 2450,
    silencedSoundRadius: 1050,
    baseSpreadRad: 0.002,
    moveSpreadScale: 0.000042,
    airSpreadRad: 0.08,
    hasSilencer: true,
    tracerColor: 0xfef08a,
    sprayTable: M4A1_SPRAY,
  },
  scout: {
    id: 'scout',
    name: 'Schmidt Scout (.308)',
    shortName: 'SCOUT',
    slot: 1,
    category: 'rifles',
    price: 2750,
    killReward: 300,
    maxSpeed: 250, // 260 if LEGACY_SCOUT cvar active
    altMaxSpeed: 220,
    damage: 75,
    armorRatio: 0.85,
    fireIntervalSec: 1.25,
    reloadSec: 1.8,
    clipMax: 10,
    reserveMax: 90,
    automatic: false,
    range: 8192,
    impulse: 19500,
    soundRadius: 2400,
    baseSpreadRad: 0.0004,
    unscopedSpreadRad: 0.022, // tighter CS 1.6 unscoped Scout spread
    moveSpreadScale: 0.000018,
    airSpreadRad: 0.014, // classic lighter air spread for Scout
    hasScope: true,
    tracerColor: 0xfef08a,
  },
  awp: {
    id: 'awp',
    name: 'Magnum Sniper Rifle (AWP)',
    shortName: 'AWP',
    slot: 1,
    category: 'rifles',
    price: 4750,
    killReward: 300,
    maxSpeed: 210,
    altMaxSpeed: 150,
    damage: 115,
    armorRatio: 0.975, // 112+ chest/stomach/head, 86 legs
    fireIntervalSec: 1.45,
    reloadSec: 2.6,
    clipMax: 10,
    reserveMax: 30,
    automatic: false,
    range: 8192,
    impulse: 32000,
    soundRadius: 3400,
    baseSpreadRad: 0.0002,
    unscopedSpreadRad: 0.085, // heavy authentic AWP unscoped inaccuracy
    moveSpreadScale: 0.000085,
    airSpreadRad: 0.12,
    hasScope: true,
    tracerColor: 0xffffff,
  },

  // ---- MACHINE GUNS (Slot 1) ----
  m249: {
    id: 'm249',
    name: 'ES M249 Para',
    shortName: 'M249 SAW',
    slot: 1,
    category: 'machineguns',
    price: 5750,
    killReward: 300,
    maxSpeed: 220,
    damage: 32,
    armorRatio: 0.75,
    fireIntervalSec: 0.098,
    reloadSec: 3.6,
    clipMax: 100,
    reserveMax: 200,
    automatic: true,
    range: 8192,
    impulse: 14500,
    soundRadius: 2900,
    baseSpreadRad: 0.006,
    moveSpreadScale: 0.000055,
    airSpreadRad: 0.1,
    tracerColor: 0xfbbf24,
    sprayTable: M249_SPRAY,
  },

  // ---- MELEE (Slot 3) ----
  knife: {
    id: 'knife',
    name: 'Combat Knife',
    shortName: 'KNIFE',
    slot: 3,
    category: 'equipment',
    price: 0,
    killReward: 1500, // Authentic CS 1.6 $1500 knife kill reward
    maxSpeed: 250,
    damage: 25,
    armorRatio: 0.85,
    fireIntervalSec: 0.36,
    reloadSec: 0,
    clipMax: 0,
    reserveMax: 0,
    automatic: true,
    range: 72,
    impulse: 9000,
    soundRadius: 420,
    baseSpreadRad: 0,
    moveSpreadScale: 0,
    airSpreadRad: 0,
    isMedieval: true,
    tracerColor: 0xcbd5e1,
  },
  broadsword: {
    id: 'broadsword',
    name: 'Highland Claymore',
    shortName: 'CLAYMORE',
    slot: 3,
    category: 'medieval',
    price: 0,
    killReward: 1500,
    maxSpeed: 250,
    damage: 65, // Heavy medieval melee, extended reach
    armorRatio: 0.9,
    fireIntervalSec: 0.62,
    reloadSec: 0,
    clipMax: 0,
    reserveMax: 0,
    automatic: true,
    range: 104,
    impulse: 19500,
    soundRadius: 650,
    baseSpreadRad: 0,
    moveSpreadScale: 0,
    airSpreadRad: 0,
    isMedieval: true,
    tracerColor: 0xe2e8f0,
  },

  // ---- UTILITY & OBJECTIVE (Slots 5 & 6) ----
  hegrenade: {
    id: 'hegrenade',
    name: 'HE Grenade',
    shortName: 'HE GRENADE',
    slot: 5,
    category: 'equipment',
    price: 300,
    killReward: 300,
    maxSpeed: 250,
    damage: 98,
    armorRatio: 0.5,
    fireIntervalSec: 0.72,
    reloadSec: 0.85,
    clipMax: 1,
    reserveMax: 0,
    automatic: false,
    range: 560,
    impulse: 85000,
    soundRadius: 2800,
    baseSpreadRad: 0,
    moveSpreadScale: 0,
    airSpreadRad: 0,
    tracerColor: 0xf97316,
  },
  c4: {
    id: 'c4',
    name: 'C4 Explosive',
    shortName: 'C4 BOMB',
    slot: 6,
    category: 'equipment',
    price: 0,
    killReward: 0,
    teamOnly: TeamId.T,
    maxSpeed: 250,
    damage: 500,
    armorRatio: 1.0,
    fireIntervalSec: 3.0,
    reloadSec: 0,
    clipMax: 1,
    reserveMax: 0,
    automatic: false,
    range: 1200,
    impulse: 150000,
    soundRadius: 3200,
    baseSpreadRad: 0,
    moveSpreadScale: 0,
    airSpreadRad: 0,
    tracerColor: 0xef4444,
  },

  // ---- TF2-STYLE MEDIEVAL MODE GEAR ----
  longbow: {
    id: 'longbow',
    name: 'Huntsman Longbow',
    shortName: 'LONGBOW',
    slot: 1,
    category: 'medieval',
    price: 0,
    killReward: 600,
    maxSpeed: 245,
    altMaxSpeed: 160, // slower while drawing bowstring
    damage: 95, // full draw; headshot 1-shot
    armorRatio: 0.85,
    fireIntervalSec: 0.95,
    reloadSec: 0.95,
    clipMax: 1,
    reserveMax: 18,
    automatic: false,
    range: 4200,
    impulse: 18500,
    soundRadius: 550,
    baseSpreadRad: 0.0025,
    moveSpreadScale: 0.000018,
    airSpreadRad: 0.03,
    isMedieval: true,
    tracerColor: 0xfde68a,
  },
  shield: {
    id: 'shield',
    name: "Chargin' Heater Shield",
    shortName: 'HEATER SHIELD',
    slot: 2,
    category: 'medieval',
    price: 0,
    killReward: 900,
    maxSpeed: 245,
    altMaxSpeed: 430, // shield charge sprint burst
    damage: 55, // shield bash damage
    armorRatio: 0.9,
    fireIntervalSec: 0.85,
    reloadSec: 0,
    clipMax: 1,
    reserveMax: 0,
    automatic: false,
    range: 84,
    impulse: 28000,
    soundRadius: 900,
    baseSpreadRad: 0,
    moveSpreadScale: 0,
    airSpreadRad: 0,
    isMedieval: true,
    tracerColor: 0x93c5fd,
  },
  banner: {
    id: 'banner',
    name: 'Warlord Rally Banner',
    shortName: 'WAR BANNER',
    slot: 5,
    category: 'medieval',
    price: 0,
    killReward: 300,
    maxSpeed: 250,
    damage: 0,
    armorRatio: 1.0,
    fireIntervalSec: 12.0, // cooldown between war horn blasts
    reloadSec: 0,
    clipMax: 1,
    reserveMax: 0,
    automatic: false,
    range: 400,
    impulse: 0,
    soundRadius: 2200,
    baseSpreadRad: 0,
    moveSpreadScale: 0,
    airSpreadRad: 0,
    isMedieval: true,
    tracerColor: 0xfbbf24,
  },
};

export function getWeaponSpec(id: WeaponId): WeaponSpec {
  return WEAPON_CATALOG[id];
}
