// src/maps/deDust2.ts
import { f32 } from '../core/constants';
import { MapNavGraph, NavWaypoint } from '../gameplay/BotController';
import { BrushBuilder, ConvexBrush, TriggerVolume } from '../physics/BrushBuilder';
import {
  createBoxRigidBody,
  createWeaponRigidBody,
  LadderVolume,
  SourceJoint,
  SourceRigidBody,
  SourceRope,
  SourceVehicle,
  SpawnPoint,
  WaterVolume,
} from '../physics/GoldSrcPhysicsEngine';
import { MapBuildResult, WorldSign } from './surfSandbox01';

export interface Dust2MapBuildResult extends MapBuildResult {
  createJoints: () => SourceJoint[];
  createRopes: () => SourceRope[];
  createWaterVolumes: () => WaterVolume[];
  createVehicles: () => SourceVehicle[];
  ladders: LadderVolume[];
  navGraph: MapNavGraph;
  tSpawns: SpawnPoint[];
  ctSpawns: SpawnPoint[];
}

/**
 * Adds a smooth staircase strictly complying with GoldSrc's 18u STEPSIZE
 * (`stepRise <= 16`, `treadDepth` in `[24, 28]`) so both human players and bots
 * climb elevation transitions cleanly without snagging.
 */
function addStairFlight(
  builder: BrushBuilder,
  idPrefix: string,
  opts: {
    axis: 'x' | 'y';
    dir: 1 | -1;
    startPos: number;
    crossMin: number;
    crossMax: number;
    zLow: number;
    zHigh: number;
    stepRise?: number;
    treadDepth?: number;
    style?: 'walkable' | 'slate' | 'ramp';
  },
): void {
  const stepRise = Math.min(16, opts.stepRise ?? 16);
  const tread = Math.max(24, Math.min(28, opts.treadDepth ?? 28));
  const style = opts.style ?? 'walkable';
  const totalRise = opts.zHigh - opts.zLow;
  const numRises = Math.max(2, Math.ceil(totalRise / stepRise));
  const stepCount = numRises - 1; // Top rise steps directly onto upper deck

  for (let i = 0; i < stepCount; i++) {
    const zTop = opts.zLow + (i + 1) * (totalRise / numRises);
    const p0 = opts.startPos + opts.dir * i * tread;
    const p1 = opts.startPos + opts.dir * (i + 1) * tread;
    const aMin = Math.min(p0, p1);
    const aMax = Math.max(p0, p1);

    if (opts.axis === 'y') {
      builder.addBoxBrush(
        `${idPrefix}_s${i}`,
        opts.crossMin,
        aMin,
        opts.zLow,
        opts.crossMax,
        aMax,
        zTop,
        style,
      );
    } else {
      builder.addBoxBrush(
        `${idPrefix}_s${i}`,
        aMin,
        opts.crossMin,
        opts.zLow,
        aMax,
        opts.crossMax,
        zTop,
        style,
      );
    }
  }
}

export function buildDeDust2(): Dust2MapBuildResult {
  const builder = new BrushBuilder();
  const signs: WorldSign[] = [];
  const ladders: LadderVolume[] = [];

  // =========================================================================
  // TEAM SPAWN POINTS (~3000u APART: CT NORTH, T SOUTH)
  // =========================================================================
  const ctSpawns: SpawnPoint[] = [
    { x: f32(80), y: f32(1480), z: f32(38), yaw: f32(-Math.PI * 0.5), pitch: f32(0) },
    { x: f32(-60), y: f32(1480), z: f32(38), yaw: f32(-Math.PI * 0.5), pitch: f32(0) },
    { x: f32(220), y: f32(1480), z: f32(38), yaw: f32(-Math.PI * 0.5), pitch: f32(0) },
    { x: f32(-180), y: f32(1380), z: f32(38), yaw: f32(-Math.PI * 0.5), pitch: f32(0) },
    { x: f32(320), y: f32(1380), z: f32(38), yaw: f32(-Math.PI * 0.5), pitch: f32(0) },
  ];

  const tSpawns: SpawnPoint[] = [
    { x: f32(0), y: f32(-1500), z: f32(166), yaw: f32(Math.PI * 0.5), pitch: f32(0) },
    { x: f32(-160), y: f32(-1500), z: f32(166), yaw: f32(Math.PI * 0.5), pitch: f32(0) },
    { x: f32(160), y: f32(-1500), z: f32(166), yaw: f32(Math.PI * 0.5), pitch: f32(0) },
    { x: f32(-300), y: f32(-1420), z: f32(166), yaw: f32(Math.PI * 0.5), pitch: f32(0) },
    { x: f32(300), y: f32(-1420), z: f32(166), yaw: f32(Math.PI * 0.5), pitch: f32(0) },
  ];

  // Default fallback spawn = CT Spawn[0]
  const spawn: SpawnPoint = { ...ctSpawns[0] };

  // =========================================================================
  // 0. PARTITIONED GROUND SLABS (ZERO OVERLAP AROUND DEPRESSED LONG PIT)
  //    & SUNLIT PERIMETER WALLS WITH SLATE STRUCTURAL CAPS
  // =========================================================================
  // Main ground slabs (Z: -128..0) partitioned cleanly around Long Pit (X: 1340..1680, Y: -580..20)
  builder.addBoxBrush('d2_ground_west', -1680, -1700, -128, 1340, 1700, 0, 'walkable');
  builder.addBoxBrush('d2_ground_se', 1340, -1700, -128, 1680, -580, 0, 'walkable');
  builder.addBoxBrush('d2_ground_ne', 1340, 20, -128, 1680, 1700, 0, 'walkable');
  builder.addBoxBrush('d2_long_pit_floor', 1340, -580, -128, 1680, 20, -64, 'walkable');

  // Outer perimeter sandstone walls (Z: -128..384) + dark slate structural border caps (Z: 384..420)
  builder.addBoxBrush('d2_bound_s', -1744, -1764, -128, 1744, -1700, 384, 'ramp');
  builder.addBoxBrush('d2_bound_s_cap', -1744, -1764, 384, 1744, -1700, 420, 'slate');
  builder.addBoxBrush('d2_bound_n', -1744, 1700, -128, 1744, 1764, 384, 'ramp');
  builder.addBoxBrush('d2_bound_n_cap', -1744, 1700, 384, 1744, 1764, 420, 'slate');
  builder.addBoxBrush('d2_bound_w', -1744, -1700, -128, -1680, 1700, 384, 'ramp');
  builder.addBoxBrush('d2_bound_w_cap', -1744, -1700, 384, -1680, 1700, 420, 'slate');
  builder.addBoxBrush('d2_bound_e', 1680, -1700, -128, 1744, 1700, 384, 'ramp');
  builder.addBoxBrush('d2_bound_e_cap', 1680, -1700, 384, 1744, 1700, 420, 'slate');

  // =========================================================================
  // 1. T SPAWN TERRACE & SUICIDE (SOUTH, ELEVATED Z = 128)
  // =========================================================================
  builder.addBoxBrush('d2_tspawn_deck', -480, -1700, 0, 480, -1240, 128, 'walkable');

  // Chest-high sniper parapets framing Suicide overlooking Mid (total 44u above deck)
  builder.addBoxBrush('d2_tspawn_parapet_l', -480, -1264, 128, -120, -1240, 166, 'ramp');
  builder.addBoxBrush('d2_tspawn_parapet_l_cap', -480, -1264, 166, -120, -1240, 172, 'slate');
  builder.addBoxBrush('d2_tspawn_parapet_r', 120, -1264, 128, 480, -1240, 166, 'ramp');
  builder.addBoxBrush('d2_tspawn_parapet_r_cap', 120, -1264, 166, 480, -1240, 172, 'slate');

  // Suicide flanking low walls framing the center stairs down to Top Mid
  builder.addBoxBrush('d2_suicide_wall_l', -152, -1240, 0, -120, -1044, 144, 'ramp');
  builder.addBoxBrush('d2_suicide_wall_l_cap', -152, -1240, 144, -120, -1044, 152, 'slate');
  builder.addBoxBrush('d2_suicide_wall_r', 120, -1240, 0, 152, -1044, 144, 'ramp');
  builder.addBoxBrush('d2_suicide_wall_r_cap', 120, -1240, 144, 152, -1044, 152, 'slate');

  // Center Suicide stairs descending North (+Y): Y = -1044 -> -1240 (128 -> 0)
  addStairFlight(builder, 'd2_tspawn_mid_stairs', {
    axis: 'y',
    dir: -1,
    startPos: -1044,
    crossMin: -120,
    crossMax: 120,
    zLow: 0,
    zHigh: 128,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });

  // East stairs descending to Outside Long (+X): X = 676 -> 480 (128 -> 0)
  addStairFlight(builder, 'd2_tspawn_long_stairs', {
    axis: 'x',
    dir: -1,
    startPos: 676,
    crossMin: -1540,
    crossMax: -1320,
    zLow: 0,
    zHigh: 128,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });

  // West stairs descending to Outside B Tunnels (-X): X = -676 -> -480 (128 -> 0)
  addStairFlight(builder, 'd2_tspawn_b_stairs', {
    axis: 'x',
    dir: 1,
    startPos: -676,
    crossMin: -1540,
    crossMax: -1320,
    zLow: 0,
    zHigh: 128,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });

  // =========================================================================
  // 2. MID, XBOX (64u BOOST), DOUBLE DOORS (88u GAP) & CATWALK / SHORT A
  // =========================================================================
  // Unified West Mid & B-Site divider plane (X: -400..-340) with clean openings:
  //   - Lower B Tunnel Arch: Y: -120..120 (240u wide, 224u tall)
  //   - B Doors Opening:     Y: 740..940  (200u wide, 216u tall)
  //   - B Window Opening:    Y: 1180..1360 (180u wide, 44u sill, 180u lintel -> 136u gap)
  builder.addBoxBrush('d2_mid_wall_w_s', -400, -1020, 0, -340, -120, 296, 'ramp');
  builder.addBoxBrush('d2_mid_wall_w_s_cap', -400, -1020, 296, -340, -120, 320, 'slate');

  builder.addBoxBrush('d2_mid_lowerb_lintel', -400, -120, 224, -340, 120, 296, 'ramp');
  builder.addBoxBrush('d2_mid_lowerb_lintel_cap', -400, -120, 296, -340, 120, 320, 'slate');

  builder.addBoxBrush('d2_mid_wall_w_n', -400, 120, 0, -340, 740, 296, 'ramp');
  builder.addBoxBrush('d2_mid_wall_w_n_cap', -400, 120, 296, -340, 740, 320, 'slate');

  // East Mid wall (south of Catwalk) + Catwalk supporting spine
  builder.addBoxBrush('d2_mid_wall_e_s', 340, -1020, 0, 400, -360, 296, 'ramp');
  builder.addBoxBrush('d2_mid_wall_e_s_cap', 340, -1020, 296, 400, -360, 320, 'slate');
  builder.addBoxBrush('d2_cat_wall_support', 340, -56, 0, 400, 680, 104, 'ramp');

  // Mid-to-Catwalk stairs climbing North (+Y): Y = -252 -> -56 (0 -> 128)
  addStairFlight(builder, 'd2_cat_stairs', {
    axis: 'y',
    dir: 1,
    startPos: -252,
    crossMin: 160,
    crossMax: 340,
    zLow: 0,
    zHigh: 128,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });

  // Catwalk elevated walkway (Z = 128) & Short A overpass bridge into Bombsite A
  builder.addBoxBrush('d2_catwalk_deck', 160, -56, 104, 400, 680, 128, 'walkable');
  builder.addBoxBrush('d2_catwalk_rail', 160, -56, 128, 176, 680, 164, 'ramp');
  builder.addBoxBrush('d2_catwalk_rail_cap', 160, -56, 164, 176, 680, 170, 'slate');

  builder.addBoxBrush('d2_short_a_bridge', 160, 680, 104, 960, 984, 128, 'walkable');
  builder.addBoxBrush('d2_short_a_pillar', 580, 680, 0, 640, 740, 104, 'ramp');
  builder.addBoxBrush('d2_short_a_rail_w', 160, 680, 128, 176, 968, 164, 'ramp');
  builder.addBoxBrush('d2_short_a_rail_w_cap', 160, 680, 164, 176, 968, 170, 'slate');
  builder.addBoxBrush('d2_short_a_rail_n', 160, 968, 128, 640, 984, 164, 'ramp');
  builder.addBoxBrush('d2_short_a_rail_n_cap', 160, 968, 164, 640, 984, 170, 'slate');

  // Classic Mid Double Doors (88u center sniper gap X: -44..44)
  builder.addBoxBrush('d2_mid_door_l', -340, 580, 0, -44, 612, 220, 'steep');
  builder.addBoxBrush('d2_mid_door_r', 44, 580, 0, 160, 612, 220, 'steep');
  builder.addBoxBrush('d2_mid_door_lintel', -340, 580, 220, 160, 612, 296, 'ramp');
  builder.addBoxBrush('d2_mid_door_lintel_cap', -340, 580, 296, 160, 612, 320, 'slate');

  // Iconic Mid Xbox (64u height beside Catwalk stairs) + flush 16u solo boost step
  // Real GoldSrc crouch-jump apex is 63u (45u jump + 18u air-duck), so the 16u pallet
  // step lets players reliably solo-boost onto the 64u Xbox and hop onto Catwalk.
  builder.addBoxBrush('d2_mid_xbox', 36, -176, 0, 148, -64, 64, 'ramp');
  builder.addBoxBrush('d2_mid_xbox_step', 56, -212, 0, 128, -176, 16, 'walkable');

  // Top Mid palm-corner cover box
  builder.addBoxBrush('d2_topmid_box', -260, -760, 0, -160, -660, 68, 'ramp');

  // =========================================================================
  // 3. LONG A HOUSE, LONG PIT, LONG STRAIGHTAWAY, A RAMP & BOMBSITE A (EAST)
  // =========================================================================
  // Long Doors House (Y: -980..-580, walls Z: 0..256, roof cap Z: 256..288 -> zero overlap)
  builder.addBoxBrush('d2_long_house_w', 400, -980, 0, 448, -580, 256, 'ramp');
  // South entry open at X: 840..1080 (240u wide)
  builder.addBoxBrush('d2_long_house_s_l', 448, -980, 0, 840, -932, 256, 'ramp');
  builder.addBoxBrush('d2_long_house_s_r', 1080, -980, 0, 1680, -932, 256, 'ramp');
  builder.addBoxBrush('d2_long_house_s_lintel', 840, -980, 200, 1080, -932, 256, 'slate');
  // North exit open at X: 1020..1260 (240u wide, offset East onto Long flat deck)
  builder.addBoxBrush('d2_long_house_n_l', 448, -628, 0, 1020, -580, 256, 'ramp');
  builder.addBoxBrush('d2_long_house_n_r', 1260, -628, 0, 1680, -580, 256, 'ramp');
  builder.addBoxBrush('d2_long_house_n_lintel', 1020, -628, 200, 1260, -580, 256, 'slate');
  // Ajar Long Doors wooden leaves (leaves 192u wide clear center path X: 1044..1236)
  builder.addBoxBrush('d2_long_door_l', 1020, -688, 0, 1044, -628, 200, 'steep');
  builder.addBoxBrush('d2_long_door_r', 1236, -688, 0, 1260, -628, 200, 'steep');
  // Long House roof cap
  builder.addBoxBrush('d2_long_house_roof', 400, -980, 256, 1680, -580, 288, 'slate');

  // Divider wall between Mid/Catwalk and Long A
  builder.addBoxBrush('d2_long_divider', 900, -580, 0, 960, 680, 296, 'ramp');
  builder.addBoxBrush('d2_long_divider_cap', 900, -580, 296, 960, 680, 320, 'slate');

  // Depressed & Covered Long Pit (X: 1340..1680, Y: -580..20, floor Z = -64)
  // Smooth 16u exit stairs climbing North from Pit (Z = -64) onto Long straightaway (Z = 0)
  addStairFlight(builder, 'd2_long_pit_stairs', {
    axis: 'y',
    dir: 1,
    startPos: -64,
    crossMin: 1380,
    crossMax: 1680,
    zLow: -64,
    zHigh: 0,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });
  // Low Pit rim parapet along center of West edge (leaves south & north entries open)
  builder.addBoxBrush('d2_long_pit_lip', 1320, -420, 0, 1340, -120, 36, 'ramp');
  // Pit bunker roof overhang (192u ceiling clearance above -64 Pit floor) & support column
  builder.addBoxBrush('d2_long_pit_pillar', 1340, -580, -64, 1380, -532, 128, 'ramp');
  builder.addBoxBrush('d2_long_pit_canopy', 1340, -580, 128, 1680, -340, 152, 'slate');

  // Long A cover (Blue Corner box & Long Car)
  builder.addBoxBrush('d2_long_bluebox', 960, -420, 0, 1080, -310, 76, 'ramp');
  builder.addBoxBrush('d2_long_car', 1520, 360, 0, 1660, 540, 72, 'steep');
  builder.addBoxBrush('d2_long_car_hood', 1540, 540, 0, 1640, 600, 44, 'steep');

  // A Ramp climbing North (+Y): Y = 788 -> 984 (0 -> 128)
  addStairFlight(builder, 'd2_a_ramp', {
    axis: 'y',
    dir: 1,
    startPos: 788,
    crossMin: 1180,
    crossMax: 1680,
    zLow: 0,
    zHigh: 128,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });

  // Bombsite A elevated platform (Z = 128) + non-overlapping glowing plant pad (Z = 128..130)
  builder.addBoxBrush('d2_asite_deck', 640, 984, 0, 1680, 1700, 128, 'walkable');
  builder.addBoxBrush('d2_asite_pad', 1000, 1200, 128, 1340, 1480, 130, 'finish');

  // CT Spawn -> Bombsite A ramp climbing East (+X): X = 444 -> 640 (0 -> 128)
  addStairFlight(builder, 'd2_ct_a_ramp', {
    axis: 'x',
    dir: 1,
    startPos: 444,
    crossMin: 1140,
    crossMax: 1380,
    zLow: 0,
    zHigh: 128,
    stepRise: 16,
    treadDepth: 28,
    style: 'walkable',
  });

  // Bombsite A landmarks: Default plant crate, Goose corner + wall, Short & Ninja crates
  builder.addBoxBrush('d2_asite_default_box', 1100, 1270, 130, 1220, 1390, 210, 'ramp');
  builder.addBoxBrush('d2_asite_goose_box', 1480, 1500, 128, 1610, 1620, 212, 'ramp');
  builder.addBoxBrush('d2_asite_goose_wall', 1610, 1360, 128, 1680, 1500, 240, 'ramp');
  builder.addBoxBrush('d2_asite_short_box', 820, 1100, 128, 930, 1190, 188, 'ramp');
  builder.addBoxBrush('d2_asite_ninja_box', 660, 1460, 128, 760, 1560, 196, 'ramp');

  // =========================================================================
  // 4. UPPER & LOWER B TUNNELS (ELEVATED TRANSITION) & BOMBSITE B (WEST)
  // =========================================================================
  // Elevated Upper B Tunnel floor (Z = 48) connecting Outside B -> Upper B -> Lower B / B Site
  builder.addBoxBrush('d2_btun_upper_deck', -1680, -812, 0, -1020, 272, 48, 'walkable');

  // South B Tunnel entry stairs (Outside B Z = 0 -> Upper B Z = 48) inside X: -1460..-1160
  addStairFlight(builder, 'd2_btun_s_stairs', {
    axis: 'y',
    dir: 1,
    startPos: -860,
    crossMin: -1460,
    crossMax: -1160,
    zLow: 0,
    zHigh: 48,
    stepRise: 16,
    treadDepth: 24,
    style: 'walkable',
  });
  builder.addBoxBrush('d2_btun_s_e', -1160, -860, 0, -400, -812, 256, 'ramp');
  builder.addBoxBrush('d2_btun_s_w', -1680, -860, 0, -1460, -812, 256, 'ramp');
  builder.addBoxBrush('d2_btun_s_lintel', -1460, -860, 216, -1160, -812, 256, 'slate');

  // Partition separating Upper & Lower B Tunnels (open at Y: -180..272)
  builder.addBoxBrush('d2_btun_mid_wall', -1020, -812, 0, -960, -180, 256, 'ramp');

  // Connecting stairs descending East from Upper B (Z = 48) into Lower B (Z = 0)
  addStairFlight(builder, 'd2_btun_mid_stairs', {
    axis: 'x',
    dir: -1,
    startPos: -972,
    crossMin: -180,
    crossMax: 272,
    zLow: 0,
    zHigh: 48,
    stepRise: 16,
    treadDepth: 24,
    style: 'walkable',
  });

  // North B Tunnel exit stairs (Upper B Z = 48 -> B Site floor Z = 0) inside X: -1480..-1220
  addStairFlight(builder, 'd2_btun_n_stairs', {
    axis: 'y',
    dir: -1,
    startPos: 320,
    crossMin: -1480,
    crossMax: -1220,
    zLow: 0,
    zHigh: 48,
    stepRise: 16,
    treadDepth: 24,
    style: 'walkable',
  });
  builder.addBoxBrush('d2_btun_n_e', -1220, 272, 0, -400, 320, 256, 'ramp');
  builder.addBoxBrush('d2_btun_n_w', -1680, 272, 0, -1480, 320, 256, 'ramp');
  builder.addBoxBrush('d2_btun_n_lintel', -1480, 272, 216, -1220, 320, 256, 'slate');

  // B Tunnels roof cap (starts flush at Z = 256 -> zero overlap)
  builder.addBoxBrush('d2_btun_roof', -1680, -860, 256, -400, 320, 288, 'slate');

  // Bombsite B East Wall (X: -400..-340) with B Doors (Y: 740..940) & B Window (Y: 1180..1360)
  // B Doors lintel + ajar wooden leaves (152u clear passage Y: 764..916)
  builder.addBoxBrush('d2_bsite_door_lintel', -400, 740, 216, -340, 940, 296, 'ramp');
  builder.addBoxBrush('d2_bsite_door_lintel_cap', -400, 740, 296, -340, 940, 320, 'slate');
  builder.addBoxBrush('d2_bsite_door_s', -456, 740, 0, -400, 764, 216, 'steep');
  builder.addBoxBrush('d2_bsite_door_n', -456, 916, 0, -400, 940, 216, 'steep');

  builder.addBoxBrush('d2_bsite_wall_mid', -400, 940, 0, -340, 1180, 296, 'ramp');
  builder.addBoxBrush('d2_bsite_wall_mid_cap', -400, 940, 296, -340, 1180, 320, 'slate');

  // B Window: 44u crouch-jump sill (easily cleared by 45u jump / 63u crouch-jump), 180u lintel
  builder.addBoxBrush('d2_bsite_win_sill', -400, 1180, 0, -340, 1360, 44, 'ramp');
  builder.addBoxBrush('d2_bsite_win_lintel', -400, 1180, 180, -340, 1360, 296, 'ramp');
  builder.addBoxBrush('d2_bsite_win_lintel_cap', -400, 1180, 296, -340, 1360, 320, 'slate');

  builder.addBoxBrush('d2_bsite_wall_n', -400, 1360, 0, -340, 1700, 296, 'ramp');
  builder.addBoxBrush('d2_bsite_wall_n_cap', -400, 1360, 296, -340, 1700, 320, 'slate');

  // Bombsite B elevated platform (Z = 48) + non-overlapping glowing plant pad (Z = 48..50)
  builder.addBoxBrush('d2_bsite_plat', -1640, 1180, 0, -1100, 1660, 48, 'walkable');
  builder.addBoxBrush('d2_bsite_pad', -1520, 1240, 48, -1220, 1540, 50, 'finish');
  addStairFlight(builder, 'd2_bsite_stairs_s', {
    axis: 'y',
    dir: 1,
    startPos: 1132,
    crossMin: -1520,
    crossMax: -1160,
    zLow: 0,
    zHigh: 48,
    stepRise: 16,
    treadDepth: 24,
    style: 'walkable',
  });
  addStairFlight(builder, 'd2_bsite_stairs_e', {
    axis: 'x',
    dir: -1,
    startPos: -1052,
    crossMin: 1220,
    crossMax: 1540,
    zLow: 0,
    zHigh: 48,
    stepRise: 16,
    treadDepth: 24,
    style: 'walkable',
  });

  // Bombsite B cover: Big Box, Center Double Stack, Closet Car, Back-Plat crate
  builder.addBoxBrush('d2_bsite_bigbox', -1460, 1360, 50, -1340, 1480, 150, 'ramp');
  builder.addBoxBrush('d2_bsite_center_box_lo', -960, 780, 0, -820, 920, 64, 'ramp');
  builder.addBoxBrush('d2_bsite_center_box_hi', -940, 800, 64, -840, 900, 116, 'ramp');
  builder.addBoxBrush('d2_bsite_car', -1640, 540, 0, -1520, 720, 76, 'steep');
  builder.addBoxBrush('d2_bsite_back_box', -1640, 1520, 48, -1540, 1640, 120, 'ramp');

  // =========================================================================
  // 5. HIGH-CONTRAST CALLOUT SIGNS
  // =========================================================================
  signs.push(
    { x: 80, y: 1680, z: 196, yaw: -Math.PI * 0.5, text: 'CT SPAWN  •  DE_DUST2', color: '#38bdf8', scale: 0.95 },
    { x: 0, y: -1680, z: 292, yaw: Math.PI * 0.5, text: 'T SPAWN  •  MID • LONG A • B TUNNELS', color: '#fbbf24', scale: 0.95 },
    { x: 1180, y: 1680, z: 292, yaw: -Math.PI * 0.5, text: 'BOMBSITE A  (SHORT / LONG)', color: '#34d399', scale: 0.95 },
    { x: -1360, y: 1680, z: 224, yaw: -Math.PI * 0.5, text: 'BOMBSITE B  (TUNNELS / DOORS)', color: '#34d399', scale: 0.95 },
    { x: 0, y: 572, z: 266, yaw: -Math.PI * 0.5, text: 'MID DOUBLE DOORS', color: '#f87171', scale: 0.8 },
    { x: 280, y: -60, z: 220, yaw: -Math.PI * 0.5, text: 'CATWALK / SHORT A', color: '#fde047', scale: 0.72 },
    { x: 1140, y: -572, z: 226, yaw: Math.PI * 0.5, text: 'LONG A  •  PIT EAST', color: '#fb923c', scale: 0.78 },
    { x: -1350, y: 326, z: 226, yaw: Math.PI * 0.5, text: 'UPPER B TUNNELS', color: '#c084fc', scale: 0.78 },
    { x: -332, y: 1270, z: 232, yaw: 0, text: 'B WINDOW (CROUCH-JUMP)', color: '#67e8f9', scale: 0.68 },
  );

  // =========================================================================
  // 6. OBJECTIVE TRIGGERS & OUT-OF-BOUNDS FAIL-SAFE
  // =========================================================================
  builder.addBombTargetTrigger(
    'trig_bombsite_a',
    'A',
    940,
    1120,
    120,
    1460,
    1560,
    260,
    { label: 'BOMBSITE A', plantTimeSec: 3.2 },
  );
  builder.addBombTargetTrigger(
    'trig_bombsite_b',
    'B',
    -1580,
    1180,
    40,
    -1100,
    1600,
    190,
    { label: 'BOMBSITE B', plantTimeSec: 3.2 },
  );

  // Global fail-safe teleport safely below Long Pit floor (Z = -64, slab bottom -128)
  builder.addTrigger('trig_tp_fail', 'teleport', -2400, -2400, -600, 2400, 2400, -220, {
    dest: spawn,
  });

  // =========================================================================
  // 7. UNOBSTRUCTED AXIS-ALIGNED BOT NAVGRAPH (ZERO WALL CLIPPING)
  // =========================================================================
  const waypoints: NavWaypoint[] = [
    // CT Spawn & Mid-North
    { id: 0, x: 80, y: 1460, z: 38, radius: 56, flags: ['ct_spawn'], edges: [{ to: 1 }, { to: 21 }] },
    { id: 1, x: 0, y: 840, z: 38, radius: 52, flags: [], edges: [{ to: 0 }, { to: 2 }, { to: 20 }] },
    { id: 2, x: 0, y: 440, z: 38, radius: 44, flags: [], edges: [{ to: 1 }, { to: 3 }] },
    { id: 3, x: -140, y: 0, z: 38, radius: 52, flags: [], edges: [{ to: 2 }, { to: 17 }, { to: 24 }] },
    { id: 24, x: -140, y: -340, z: 38, radius: 52, flags: [], edges: [{ to: 3 }, { to: 4 }, { to: 14 }] },
    { id: 4, x: 0, y: -960, z: 38, radius: 52, flags: [], edges: [{ to: 24 }, { to: 5 }, { to: 14 }] },

    // T Spawn & 3 Exit Stairs
    { id: 5, x: 0, y: -1340, z: 166, radius: 60, flags: ['t_spawn'], edges: [{ to: 4 }, { to: 6 }, { to: 15 }] },
    { id: 6, x: 420, y: -1430, z: 166, radius: 48, flags: ['t_spawn'], edges: [{ to: 5 }, { to: 7 }] },
    { id: 7, x: 960, y: -1430, z: 38, radius: 56, flags: ['t_spawn'], edges: [{ to: 6 }, { to: 8 }] },

    // Long A House, Long Pit & A Ramp -> Bombsite A
    { id: 8, x: 960, y: -780, z: 38, radius: 48, flags: [], edges: [{ to: 7 }, { to: 9 }] },
    { id: 9, x: 1140, y: -780, z: 38, radius: 48, flags: [], edges: [{ to: 8 }, { to: 10 }] },
    { id: 10, x: 1140, y: -220, z: 38, radius: 56, flags: [], edges: [{ to: 9 }, { to: 27 }] },
    { id: 25, x: 1520, y: -220, z: -26, radius: 56, flags: [], edges: [{ to: 26 }] },
    { id: 26, x: 1520, y: 160, z: 38, radius: 52, flags: [], edges: [{ to: 25 }, { to: 27 }] },
    { id: 27, x: 1240, y: 160, z: 38, radius: 56, flags: [], edges: [{ to: 10 }, { to: 26 }, { to: 11 }] },
    { id: 11, x: 1360, y: 660, z: 38, radius: 56, flags: [], edges: [{ to: 27 }, { to: 12 }] },
    { id: 12, x: 1360, y: 1140, z: 166, radius: 64, flags: ['bombsite_a'], edges: [{ to: 11 }, { to: 13 }, { to: 22 }] },
    { id: 13, x: 980, y: 1040, z: 166, radius: 60, flags: ['bombsite_a'], edges: [{ to: 12 }, { to: 22 }, { to: 28 }] },

    // Catwalk / Short A Overpass
    { id: 14, x: 250, y: -340, z: 38, radius: 44, flags: [], edges: [{ to: 24 }, { to: 4 }, { to: 23 }] },
    { id: 23, x: 260, y: 840, z: 166, radius: 48, flags: [], edges: [{ to: 14 }, { to: 28 }] },
    { id: 28, x: 740, y: 840, z: 166, radius: 48, flags: [], edges: [{ to: 23 }, { to: 13 }] },

    // Upper & Lower B Tunnels -> Bombsite B -> B Doors
    { id: 15, x: -420, y: -1430, z: 166, radius: 48, flags: ['t_spawn'], edges: [{ to: 5 }, { to: 16 }] },
    { id: 16, x: -1340, y: -1430, z: 38, radius: 56, flags: ['t_spawn'], edges: [{ to: 15 }, { to: 18 }] },
    { id: 17, x: -680, y: 0, z: 38, radius: 48, flags: [], edges: [{ to: 3 }, { to: 18 }] },
    { id: 18, x: -1340, y: 0, z: 86, radius: 56, flags: [], edges: [{ to: 16 }, { to: 17 }, { to: 19 }] },
    { id: 19, x: -1340, y: 600, z: 38, radius: 60, flags: ['bombsite_b'], edges: [{ to: 18 }, { to: 29 }, { to: 30 }] },
    { id: 30, x: -680, y: 600, z: 38, radius: 56, flags: ['bombsite_b'], edges: [{ to: 19 }, { to: 20 }] },
    { id: 20, x: -680, y: 840, z: 38, radius: 56, flags: ['bombsite_b'], edges: [{ to: 30 }, { to: 31 }, { to: 1 }] },
    { id: 31, x: -680, y: 1340, z: 38, radius: 56, flags: ['bombsite_b'], edges: [{ to: 20 }, { to: 29 }] },
    { id: 29, x: -1240, y: 1340, z: 86, radius: 60, flags: ['bombsite_b'], edges: [{ to: 19 }, { to: 31 }] },

    // CT A-Ramp Connector
    { id: 21, x: 360, y: 1260, z: 38, radius: 48, flags: ['ct_spawn'], edges: [{ to: 0 }, { to: 22 }] },
    { id: 22, x: 740, y: 1260, z: 166, radius: 52, flags: ['bombsite_a'], edges: [{ to: 21 }, { to: 12 }, { to: 13 }] },
  ];

  const navGraph: MapNavGraph = { waypoints };

  // =========================================================================
  // 8. INTERACTIVE DESTRUCTIBLE CRATES & SPAWN WEAPON PICKUPS
  // =========================================================================
  const createRigidBodies = (): SourceRigidBody[] => [
    // Spare Scout & sidearm pickups at CT Spawn and T Spawn
    createWeaponRigidBody(
      'd2_ct_scout',
      { x: 180, y: 1580, z: 18 },
      { slot: 1, clipAmmo: 10, reserveAmmo: 90, pickupCooldownTick: 0 },
    ),
    createWeaponRigidBody(
      'd2_t_scout',
      { x: -240, y: -1580, z: 146 },
      { slot: 1, clipAmmo: 10, reserveAmmo: 90, pickupCooldownTick: 0 },
    ),
    // Shootable wooden crates around Mid, Long Pit, A Site, and B Site (hp: 90)
    createBoxRigidBody('d2_crate_mid', { x: -240, y: 260, z: 22 }, { x: 20, y: 20, z: 20 }, 30, { hp: 90 }),
    createBoxRigidBody('d2_crate_pit', { x: 1580, y: -440, z: -42 }, { x: 20, y: 20, z: 20 }, 30, { hp: 90 }),
    createBoxRigidBody('d2_crate_a1', { x: 1280, y: 1340, z: 152 }, { x: 20, y: 20, z: 20 }, 30, { hp: 90 }),
    createBoxRigidBody('d2_crate_b1', { x: -1120, y: 920, z: 22 }, { x: 20, y: 20, z: 20 }, 30, { hp: 90 }),
  ];

  return {
    mapType: 'bomb',
    brushes: builder.brushes as ConvexBrush[],
    triggers: builder.triggers as TriggerVolume[],
    signs,
    spawn,
    tSpawns,
    ctSpawns,
    navGraph,
    createRigidBodies,
    createJoints: (): SourceJoint[] => [],
    createRopes: (): SourceRope[] => [],
    createWaterVolumes: (): WaterVolume[] => [],
    createVehicles: (): SourceVehicle[] => [],
    ladders,
  };
}
