you implemented new features, but when player enter map, its either black screen (using old version of BotControllre.ts) or bot shooting accuracy too high and not configurable in manu (using new version of BotControllre.ts)... fix it. and output full code if possible;

You have already provided code files: 
EconomySystem.ts,
WeaponCatalog.ts,
BuyMenuController.ts,
ViewModelRig.ts;
SurfAudioEngine.ts
InputController.ts
WeaponSystem.ts
ArsenalStatusOverlay.ts

SurfApp.ts
TeamMatchManager.ts
WorldRenderer.ts

you need to output the BotControllre.ts, and other files.

//new features:
* **Authentic Weapons models:**
1. new weapons menu, weapons damage authentic as cs 1.6
2. the weapons model need to be more authentic (just like the Grenade) and the existing weapons (Scout, USP .45, Knife, Gravity Gun models need to revise)
3. C4 in Slot 6 for Terrorists
4. Medieval Mode, melee weapons, medieval-themed gear (like bows, shields, and banners)

* **CS 1.6 Economy & Buy Menu (`B` Key):**
* Start cash (`$800`), kill rewards (`$300` standard, `$1500` Knife), win payout (`$3250`), and consecutive loss bonus scaling (`$1400` → `$1900` → `$2400` → `$2900` → `$3400`).
* Numeric VGUI buy menu (`B` → `1` Pistols, `2` Shotguns, `3` SMGs, `4` Rifles, `5` Machine Guns, `6` Equipment: Kevlar `$650`, Kevlar+Helmet `$1000`, Defuse Kit `$400`, Grenades).
* `BuyZoneTrigger`: Restricts `B` purchases to spawn zones during the first `15–30s`.

### 3. Authentic CS 1.6 Arsenal & Combat Mechanics (`WeaponSystem.ts`)

* **Signature Weapons & Weapon-Specific Move Speeds:**
* Enforce CS 1.6 `maxspeed` limits per equipped item (`250 u/s` Knife/Scout/Pistols, `221 u/s` AK-47, `230 u/s` M4A1, `210 u/s` AWP).
* **AK-47 & M4A1:** Add deterministic recoil spray tables (`punchangle` pitch/yaw patterns), one-tap helmet lethality for the AK-47, and RMB silencer attachment toggle for the M4A1.
* **AWP and Scout & Glock-18 / FAMAS:** Dual-stage sniper zoom with heavy un-scoped accurate for the AWP and Scout; RMB 3-round burst-fire toggle for Glock-18 and FAMAS.
* **Grenade** Default only one Grenade, unless players buy more.
In Team Fortress 2 (TF2), Medieval Mode restricts players to melee weapons and select medieval-themed gear (like bows, shields, and banners) while banning firearms, explosives, and sentries.

--
# CONTEXT.md — Browser CS 1.6 Surf & Source Physics Sandbox

## 1. Project Overview
A browser-based Counter-Strike 1.6 Surf & Source VPhysics sandbox built with **TypeScript** and **Three.js**. It pairs a deterministic **100 Hz (`FIXED_DT = 0.01`) GoldSrc/Source `CGameMovement` multi-actor controller** with a **Rapier-inspired TGS Soft + NGS rigid-body solver**, communicating across a zero-allocation `WebAssembly.Memory` / typed-array ABI (`PhysicsMemoryAbi`).

### Core Capabilities
- **Multi-Actor GoldSrc Movement (`GoldSrcPhysicsEngine`):** Exact `f32`-quantized GoldSrc/Source movement math (`AirAccelerate`, `Accelerate`, `Friction`, `ClipVelocity`, multi-plane `PM_FlyMove` with crease cross-products, `StepMove`, crouch/uncrouch hull transitions, sub-tick midpoint yaw, and surf ramp-seam dead-stop recovery) generalized across an indexed actor pool (`MAX_ACTORS = 16`) via zero-duplication slot swapping (`copyPrimaryToActorSlot` / `copyActorSlotToPrimary`).
- **T vs. CT Combat, Configurable Bots & CS 1.6 Economy (`TeamMatchManager`, `EconomySystem`, `BotController`):** Pre-match `BotMatchConfig` (with/without bots toggle, independent CT and T bot counts capped at `MAX_BOT_COUNT = 15`, and 0–100% shooting accuracy scaling aim cones and shot spread), CS 1.6 economy (`$800` starting cash, `$300` standard / `$1500` Knife kill rewards, `$3250` elimination / `$3500` C4 objective win payouts, consecutive loss bonus scaling `$1400 → $1900 → $2400 → $2900 → $3400`), `BuyZoneTrigger` spawn/25s buy-time enforcement, solid PvP hull-vs-hull collisions with teammate head-boosting (`mp_solid_teammates`), 4-zone segmented hitboxes (`Head 4.0x`, `Stomach 1.25x`, `Chest 1.0x`, `Legs 0.75x`) with Kevlar/helmet mitigation, HE grenade radial blast damage/knockback, and PODBot/ZBot-style AI.
- **Authentic CS 1.6 Arsenal, C4 & TF2-Style Medieval Mode (`WeaponCatalog`, `WeaponSystem`, `BuyMenuController`, `ViewmodelRig`):**
  - Numeric VGUI Buy Menu (`[B]`: `1` Pistols, `2` Shotguns, `3` SMGs, `4` Rifles & Snipers, `5` Machine Guns, `6` Equipment — Kevlar `$650`, Kevlar+Helmet `$1000` / `$350` upgrade, CT Defuse Kit `$400`, HE Grenades `$300`, `7` Medieval Mode toggle).
  - Authentic CS 1.6 `maxspeed` caps (`250 u/s` Knife/Scout/Pistols/MP5/HE/C4, `240 u/s` FAMAS, `230 u/s` M4A1/M3, `221 u/s` AK-47, `220 u/s` M249, `210 u/s` AWP), deterministic recoil spray tables (`AK-47`, `M4A1`, `FAMAS`, `MP5`, `M249`), 1-tap helmet lethality on `AK-47` & `Deagle`, RMB silencer toggles (`M4A1`, `USP .45`), RMB 3-round burst-fire toggles (`Glock-18`, `FAMAS`), dual-stage sniper zoom with heavy unscoped spread (`Scout`, `AWP`), single default HE Grenade unless purchased, and Slot 6 Terrorist `C4` (3.0s plant, 45s countdown, 10s / 5s CT defuse).
  - TF2-style **Medieval Mode (`[F4]`)**: Bans all firearms, explosives, and C4, equipping the chargeable **Huntsman Longbow** (`[1]`), **Chargin' Heater Shield** (`[2]`, RMB charge sprint + bash), **Highland Claymore** (`[3]`, 3× backstab), and **Warlord Rally Banner** (`[5]`, 10s `+15%` speed & `+35%` mini-crit aura).
- **Rigid-Body & Subsystem Pipeline:** Substepped TGS Soft velocity solver, unbiased relaxation, NGS position projection, circular Coulomb + torsional patch friction, selective CCD sweeps, sleeping islands, articulated breakable ragdolls/joints (with seamless actor death handoff), Verlet ropes, buoyancy/swimming, ladder climbing, Velocity-PID Gravity Gun (with dedicated 3D viewmodel), 4-wheel raycast vehicles, and deterministic tick-fused HE grenades.
- **Rendering & Nameplates (`WorldRenderer`, `TeammateNameplates`, `ViewmodelRig`):** Three.js WebGL renderer translating Hammer Z-up coordinates to Three.js Y-up space, featuring BSP brush meshes, dynamic rigid-body/rope/vehicle/joint visual sync, articulated third-person T & CT models with equipped weapon meshes, muzzle flashes, red emissive hit-flashes, semiclip proximity fade, green billboard display names above teammates' heads, detailed first-person viewmodels for all 17 weapons/items, a spring-arm third-person vehicle chase camera, and deterministic zero-leak GPU resource disposal across map reloads.

---

## 2. Directory & File Structure

```text
index.html                           # Canvas mount, HUD clusters, T vs. CT match bar, kill feed, [F3] scoreboard, settings menu
src/
├── main.ts                          # Entry point: mounts canvas and initializes SurfApp
├── app/SurfApp.ts                   # Main loop (100 Hz fixed step + variable render), map switching, VGUI Buy Menu & match/C4/Medieval orchestration
├── core/
│   ├── constants.ts                 # FIXED_DT (0.01s), f32(), hull dims, SURF_NORMAL_Z, MoveState, bitflags
│   ├── coordinates.ts               # Hammer Z-up <-> Three.js Y-up conversion helpers (gsToThree) & angle vectors
│   └── memoryAbi.ts                 # PhysicsMemoryAbi (F32_BUFFER_LENGTH=320, I32_BYTE_OFFSET=2048, I32_BUFFER_LENGTH=320, MAX_ACTORS=16, TeamId, HitGroup)
├── physics/
│   ├── BrushBuilder.ts              # ConvexBrush & TriggerVolume builders, Minkowski planes, surf ramp generators
│   └── GoldSrcPhysicsEngine.ts      # 100 Hz multi-actor CGameMovement, actor slot swap helpers, PvP hull boost, 4-zone hitboxes, HE actor blasts, TGS Soft/NGS VPhysics
├── maps/
│   ├── mapRegistry.ts               # Map registry (MapId union, metadata, build() factory lookup)
│   ├── surfSandbox01.ts             # Base surf sandbox map & MapBuildResult / WorldSign interfaces
│   ├── surfSandbox02.ts             # Additional surf/skill course map
│   ├── surfSandbox03.ts             # Additional surf/skill course map
│   ├── surfSandbox04.ts             # Full subsystem proving ground (4 bays: Props/Water, Ragdolls/Joints, 4WD Buggy, Ladders/52° Surf)
│   └── deDust2.ts                   # CS 1.6 de_dust2 T vs. CT bot arena (separated CT North / T South spawns, 16u stairs, 24-node NavGraph)
├── gameplay/
│   ├── InputController.ts           # Pointer lock, WASD/jump/duck/use, scroll-wheel bhop, mouse yaw/pitch, weapon hotkeys (1/2/3/5/6), [B] buy menu & [F4] Medieval Mode
│   ├── WeaponCatalog.ts             # CS 1.6 & Medieval weapon stats, maxspeed caps, kill rewards, armor ratios, deterministic recoil spray tables
│   ├── WeaponSystem.ts              # Primary/secondary/melee/HE/C4/Medieval gear controller, recoil patterns, burst/silencer/scope modes, actor hitbox traces
│   ├── EconomySystem.ts             # CS 1.6 cash ($800 start, $16k cap), BuyZoneTrigger & buy-time checks, Kevlar/Helmet/Defuse Kit purchases, consecutive loss bonus scaling
│   ├── BotController.ts             # PODBot/ZBot AI: MapNavGraph A* routing, 5-state FSM, accuracy-scaled aim cone/spread, sound alertness
│   ├── BotAI.ts                     # Lightweight fallback/arena bot AI driver with accuracy-scaled shot spread
│   ├── TeamMatchManager.ts          # T vs. CT team assignment, BotMatchConfig roster spawning, round win/C4/economy settlement
│   ├── RunTracker.ts                # Start/checkpoint/finish tick timer, segment deltas, gold splits, PB tracking
│   └── StrafeSyncTracker.ts         # Rolling air-strafe sync percentage calculator (yaw delta vs A/D input)
├── render/
│   ├── WorldRenderer.ts             # Public Three.js scene, Z-up -> Y-up mapping, brush/prop/rope/vehicle/actor rig sync, muzzle/hit flashes, chase cam, zero-leak dispose()
│   ├── TeammateNameplates.ts        # Three.js billboard sprite manager rendering green (#4ade80) display names over living teammates
│   ├── textures.ts                  # Procedural CanvasTexture generators (dev grids, water, boosters, hazard planes)
│   └── ViewmodelRig.ts              # First-person PBR weapon viewmodels (Scout, USP, Knife, Gravity Gun, HE Grenade, C4, AK-47, M4A1, AWP, FAMAS, Glock, Deagle, M3, MP5, M249, Longbow, Shield, Claymore, Banner)
├── audio/
│   └── SurfAudioEngine.ts           # Procedural Web Audio API sound effects (weapon acoustics, silencers, bolt cycles, C4 beeps, war horn, cash register) with finite-value guards
├── styles/
│   └── sandbox.css                  # HUD, crosshair, scope overlay, match HUD, kill feed, scoreboard, and pause/settings menu styling
└── ui/
    ├── HudController.ts             # Speedometer, strafe sync, subsystem telemetry, T vs. CT match bar, kill feed, [F3] scoreboard, toasts
    ├── CombatHudOverlay.ts          # Crosshair, dynamic spread, hitmarkers (normal/blood/kill), HP & blood vitals
    ├── BuyMenuController.ts         # Numeric CS 1.6 VGUI Buy Menu ([B] -> [1..7]) & Medieval Armory overlay
    ├── ArsenalStatusOverlay.ts      # Bottom economy/armor/buy-zone/weapon status bar + C4 plant/defuse & Longbow draw progress bars
    └── MenuController.ts            # Pause/pre-match settings overlay (map select, BotMatchConfig panel, sensitivity, FOV, airaccel/maxvel cvars, debug)

3. Critical Architectural Rules & Invariants (Read Before Editing)
A. Coordinate System & Euler Angles
Physics & Maps = Hammer Z-Up Right-Handed: +X = East (yaw 0), +Y = North (yaw +π/2), +Z = Up. computeAngleVectors(sourcePitch, yaw, roll) expects Source pitch (+ looks down), so always negate InputController.viewPitch: computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0).

Three.js Renderer = Y-Up: Axis swaps (gsToThree) remain encapsulated inside WorldRenderer and TeammateNameplates.

B. Deterministic f32 Math & Multi-Actor Memory ABI
ABI views (f32 length 320 at byte offset 0, i32 length 320 at I32_BYTE_OFFSET = 2048) must never shrink below 320 elements or overlap.

Always test actor slot liveness with !== 1 (i32[idx + ActorI32.ACTIVE] !== 1 || i32[idx + ActorI32.ALIVE] !== 1).

TeamMatchManager.startNewRound() reads each actor's ActorI32.CASH prior to calling physics.spawnActor() and passes cash in loadout, because initActorSlot() initializes CASH to 800 when omitted.

C. Arsenal, Economy, C4 & Medieval Mode Invariants
Hotkey Separation: Plain B toggles BuyMenuController (inside spawn BuyZoneTrigger during the 25s buy window); Shift+B respawns at the active surf stage checkpoint. F4 toggles TF2-style Medieval Mode.

Gravity Gun Viewmodel Sync: Enabling slot 4 sets viewmodel.setActiveWeapon('gravgun', 4); disabling slot 4 or exiting a vehicle calls weapons.syncViewmodel() so active firearm/silencer/C4/grenade models restore cleanly.

Planted C4 Round Rules: While weapons.isC4Planted() is true, TeamMatchManager.evaluateRound() suppresses CT victory upon T elimination and SurfApp.stepPhysicsTick() suppresses round-clock expiration so CTs must hold E within 115u of planted_c4 (5s with Defuse Kit, 10s without).

D. Renderer Lifecycle (WorldRenderer.dispose)
SurfApp.loadMap() disposes nameplates and renderer before constructing a fresh WorldRenderer on the shared <canvas>, detaching viewmodel.root from vmScene without disposing ViewmodelRig geometries/materials and never calling forceContextLoss().

;;//WorldRenderer.ts
// src/render/WorldRenderer.ts
import * as THREE from 'three';
import {
  FL_DUCKING,
  FL_ONGROUND,
  HULL_DUCK,
  HULL_STAND,
  SURF_NORMAL_Z,
} from '../core/constants';
import { gsToThree } from '../core/coordinates';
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
import { WeaponId } from '../gameplay/WeaponCatalog';
import { ConvexBrush, TriggerVolume } from '../physics/BrushBuilder';
import {
  LadderVolume,
  SourceJoint,
  SourceRigidBody,
  SourceRope,
  SourceVehicle,
  Vec3,
  WaterVolume,
} from '../physics/GoldSrcPhysicsEngine';
import { WorldSign } from '../maps/surfSandbox01';
import { makeDevGridTexture, makeHazardTexture } from './textures';

interface ActorRigVisual {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  torso: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  rightHandWeapons: Map<string, THREE.Group>;
  leftShield: THREE.Group;
  c4LedMat: THREE.MeshStandardMaterial;
  team: TeamId;
  variant: number;
  walkPhase: number;
}

interface ExplosionFx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  duration: number;
  maxRadius: number;
}

interface TracerFx {
  line: THREE.Line;
  mat: THREE.LineBasicMaterial;
  age: number;
  duration: number;
}

interface ParticleFx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  age: number;
  duration: number;
  gravity: number;
}

interface DecalFx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  duration: number;
}

interface VehicleWheelVisual {
  wheelMeshes: THREE.Group[];
  strutLines: THREE.Line[];
}

export interface VehicleChaseCamInput {
  pivotX: number;
  pivotY: number;
  pivotZ: number;
  forwardX: number;
  forwardY: number;
  forwardZ: number;
  clampedDist: number;
  speedXY: number;
}

export class WorldRenderer {
  public readonly scene = new THREE.Scene();
  public readonly debugGroup = new THREE.Group();
  public baseFov = 90;

  private actorVisuals = new Map<number, ActorRigVisual>();
  private readonly renderer: THREE.WebGLRenderer;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly vmScene = new THREE.Scene();
  private readonly vmCamera: THREE.PerspectiveCamera;
  private readonly vmRoot: THREE.Group;

  private readonly boosterTex: THREE.CanvasTexture;
  private readonly waterTex: THREE.CanvasTexture;
  private readonly rigidBodyMat: THREE.MeshStandardMaterial;
  private readonly foamPropMat: THREE.MeshStandardMaterial;
  private readonly steelPropMat: THREE.MeshStandardMaterial;
  private readonly doorPropMat: THREE.MeshStandardMaterial;
  private readonly rigidBodyEdgeMat: THREE.LineBasicMaterial;
  private readonly ropeMat: THREE.LineBasicMaterial;
  private readonly strutMat: THREE.LineBasicMaterial;
  private readonly jointDbgMat: THREE.LineBasicMaterial;
  private readonly sharedMaterials: THREE.Material[] = [];

  private readonly rigidBodyMeshes = new Map<string, THREE.Object3D>();
  private readonly seenRigidBodyIds = new Set<string>();
  private readonly ropeLines = new Map<string, THREE.Line>();
  private readonly seenRopeIds = new Set<string>();
  private readonly vehicleVisuals = new Map<string, VehicleWheelVisual>();
  private readonly seenVehicleIds = new Set<string>();

  private readonly waterGroup = new THREE.Group();
  private readonly ladderDebugGroup = new THREE.Group();
  private readonly jointDebugLines: THREE.LineSegments;
  private readonly jointDebugPositions = new Float32Array(256 * 6);

  // Gravity Gun PID tether beam + lock halo
  private readonly gravBeamLine: THREE.Line;
  private readonly gravBeamPositions = new Float32Array(6);
  private readonly gravHaloMesh: THREE.LineSegments;

  private readonly explosionGeo = new THREE.SphereGeometry(1, 20, 14);
  private readonly particleGeo = new THREE.BoxGeometry(2.8, 2.8, 2.8);
  private readonly decalGeo = new THREE.CircleGeometry(5.5, 10);

  private readonly explosionEffects: ExplosionFx[] = [];
  private readonly tracerEffects: TracerFx[] = [];
  private readonly particleEffects: ParticleFx[] = [];
  private readonly decals: DecalFx[] = [];

  private disposed = false;
  private scopeZoomLevel: 0 | 1 | 2 = 0;
  private currentFov = 90;
  private animClock = 0;
  private readonly camPos = new THREE.Vector3();
  private readonly camLook = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();
  private readonly tmpVecC = new THREE.Vector3();

  // Third-person vehicle chase camera spring-arm state (Hammer Z-up space)
  private chaseInitialized = false;
  private chaseCurrentDist = 210;
  private chasePos = { x: 0, y: 0, z: 0 };
  private chaseFovOffset = 0;

  public resetVehicleChaseCamera(): void {
    this.chaseInitialized = false;
    this.chaseFovOffset = 0;
  }

  public resolveVehicleChaseCamera(
    dt: number,
    input: VehicleChaseCamInput,
  ): { x: number; y: number; z: number } {
    const clampedDt = Math.min(0.05, Math.max(0, dt));

    const distRate = input.clampedDist < this.chaseCurrentDist ? 26 : 7.5;
    const distAlpha = 1 - Math.exp(-distRate * clampedDt);
    this.chaseCurrentDist = this.chaseInitialized
      ? this.chaseCurrentDist + (input.clampedDist - this.chaseCurrentDist) * distAlpha
      : input.clampedDist;

    const liftZ = 14 + (this.chaseCurrentDist / 220) * 10;
    const targetX = input.pivotX - input.forwardX * this.chaseCurrentDist;
    const targetY = input.pivotY - input.forwardY * this.chaseCurrentDist;
    const targetZ = input.pivotZ - input.forwardZ * this.chaseCurrentDist + liftZ;

    if (!this.chaseInitialized) {
      this.chasePos.x = targetX;
      this.chasePos.y = targetY;
      this.chasePos.z = targetZ;
      this.chaseInitialized = true;
    } else {
      const posRate = input.clampedDist < 120 ? 28 : 14;
      const posAlpha = 1 - Math.exp(-posRate * clampedDt);
      this.chasePos.x += (targetX - this.chasePos.x) * posAlpha;
      this.chasePos.y += (targetY - this.chasePos.y) * posAlpha;
      this.chasePos.z += (targetZ - this.chasePos.z) * posAlpha;
    }

    const targetFovBoost = Math.min(10, Math.max(0, (input.speedXY - 220) * 0.014));
    this.chaseFovOffset += (targetFovBoost - this.chaseFovOffset) * (1 - Math.exp(-6 * clampedDt));

    return this.chasePos;
  }

  public getVehicleChaseFovOffset(): number {
    return this.chaseFovOffset;
  }

  private createActorVisual(team: TeamId, variant: number): ActorRigVisual {
    const isT = team === TeamId.T;

    const uniformHex = isT
      ? variant === 0
        ? 0x3b3a36
        : 0x5c533e
      : variant === 0
        ? 0x1e293b
        : 0x1d3557;
    const vestHex = isT ? 0x8a6d4b : 0x334155;
    const trimHex = isT ? 0xdc2626 : 0x38bdf8;
    const headHex = isT ? (variant === 0 ? 0x1f2937 : 0xd6a57c) : 0x111827;

    const uniformMat = new THREE.MeshStandardMaterial({ color: uniformHex, roughness: 0.78, transparent: true });
    const vestMat = new THREE.MeshStandardMaterial({ color: vestHex, roughness: 0.65, transparent: true });
    const headMat = new THREE.MeshStandardMaterial({ color: headHex, roughness: 0.7, transparent: true });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.4, transparent: true });
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.65, roughness: 0.35 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e21, roughness: 0.65, metalness: 0.08 });
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3b4a36, roughness: 0.65, metalness: 0.14 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe3ec, metalness: 0.9, roughness: 0.22 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a13c, metalness: 0.85, roughness: 0.3 });
    const c4TanMat = new THREE.MeshStandardMaterial({ color: 0xb7a98c, roughness: 0.78 });
    const c4LedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const shieldBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5, metalness: 0.35 });
    const bannerClothMat = new THREE.MeshStandardMaterial({
      color: isT ? 0xb91c1c : 0x1d4ed8,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });

    this.sharedMaterials.push(
      uniformMat,
      vestMat,
      headMat,
      trimMat,
      gunMat,
      woodMat,
      oliveMat,
      chromeMat,
      brassMat,
      c4TanMat,
      c4LedMat,
      shieldBlueMat,
      bannerClothMat,
    );

    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    // Dimensions match 72u Hammer standing height (Three.js Y-up: +X forward, +Y up, -Z left)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(14, 24, 18), vestMat);
    torso.position.set(0, 44, 0);
    bodyPivot.add(torso);

    const head = new THREE.Group();
    head.position.set(0, 58, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(11, 12, 11), headMat);
    skull.position.set(0, 6, 0);
    head.add(skull);

    const headgear = new THREE.Mesh(
      isT ? new THREE.BoxGeometry(11.6, 2.5, 11.6) : new THREE.BoxGeometry(12.4, 5.5, 12.4),
      isT ? trimMat : uniformMat,
    );
    headgear.position.set(0, isT ? 9.5 : 10.5, 0);
    head.add(headgear);
    bodyPivot.add(head);

    const leftArm = new THREE.Group();
    leftArm.position.set(0, 53, -12);
    const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(6, 20, 6), uniformMat);
    leftArmMesh.position.set(0, -9, 0);
    leftArm.add(leftArmMesh);
    bodyPivot.add(leftArm);

    // Forearm-mounted Chargin' Heater Shield on Left Arm (Medieval Mode)
    const leftShield = new THREE.Group();
    const shPlate = new THREE.Mesh(new THREE.BoxGeometry(3.2, 22, 18), shieldBlueMat);
    const shRim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 23.6, 19.6), chromeMat);
    const shCrossH = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 16), brassMat);
    const shCrossV = new THREE.Mesh(new THREE.BoxGeometry(3.8, 19, 2.2), brassMat);
    leftShield.add(shPlate, shRim, shCrossH, shCrossV);
    leftShield.position.set(4, -10, -3.5);
    leftShield.visible = false;
    leftArm.add(leftShield);

    const rightArm = new THREE.Group();
    rightArm.position.set(0, 53, 12);
    const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(6, 20, 6), uniformMat);
    rightArmMesh.position.set(0, -9, 0);
    rightArm.add(rightArmMesh);
    bodyPivot.add(rightArm);

    // Build all third-person right-hand weapons & gear (local +X = barrel/blade forward)
    const rightHandWeapons = new Map<string, THREE.Group>();
    const addWeaponModel = (key: string, grp: THREE.Group) => {
      grp.visible = false;
      rightHandWeapons.set(key, grp);
      rightArm.add(grp);
    };

    // 1. AK-47 (wood stock/handguard + curved banana magazine)
    const ak = new THREE.Group();
    const akRecv = new THREE.Mesh(new THREE.BoxGeometry(18, 3.6, 2.6), gunMat);
    akRecv.position.set(6, -14, -3);
    const akStock = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 2.2), woodMat);
    akStock.position.set(-7, -13.2, -3);
    const akHand = new THREE.Mesh(new THREE.BoxGeometry(10, 3.2, 2.4), woodMat);
    akHand.position.set(18, -14, -3);
    const akBarrel = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 1.4), gunMat);
    akBarrel.position.set(28, -14.4, -3);
    const akMag = new THREE.Mesh(new THREE.BoxGeometry(3.4, 9.5, 2.0), gunMat);
    akMag.position.set(11, -19.5, -3);
    akMag.rotation.z = 0.28;
    ak.add(akRecv, akStock, akHand, akBarrel, akMag);
    addWeaponModel('ak47', ak);

    // 2. M4A1 Carbine (carry handle, STANAG mag, suppressor)
    const m4 = new THREE.Group();
    const m4Recv = new THREE.Mesh(new THREE.BoxGeometry(18, 3.6, 2.6), gunMat);
    m4Recv.position.set(6, -14, -3);
    const m4Handle = new THREE.Mesh(new THREE.BoxGeometry(9, 1.6, 1.8), gunMat);
    m4Handle.position.set(6, -16.8, -3);
    const m4Stock = new THREE.Mesh(new THREE.BoxGeometry(10, 4.4, 2.2), gunMat);
    m4Stock.position.set(-7, -13.5, -3);
    const m4Mag = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8.5, 2.0), gunMat);
    m4Mag.position.set(10, -19, -3);
    m4Mag.rotation.z = 0.14;
    const m4Sup = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 12, 8), gunMat);
    m4Sup.rotation.z = Math.PI * 0.5;
    m4Sup.position.set(24, -14.2, -3);
    m4.add(m4Recv, m4Handle, m4Stock, m4Mag, m4Sup);
    addWeaponModel('m4a1', m4);

    // 3. FAMAS (bullpup profile)
    const famas = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(24, 4.4, 2.8), gunMat);
    fBody.position.set(6, -14, -3);
    const fHandle = new THREE.Mesh(new THREE.BoxGeometry(18, 1.8, 1.8), gunMat);
    fHandle.position.set(6, -17.2, -3);
    const fMag = new THREE.Mesh(new THREE.BoxGeometry(3.0, 8.0, 2.0), gunMat);
    fMag.position.set(-1, -18.5, -3);
    famas.add(fBody, fHandle, fMag);
    addWeaponModel('famas', famas);

    // 4. Steyr Scout (.308 sniper)
    const scout = new THREE.Group();
    const scStock = new THREE.Mesh(new THREE.BoxGeometry(26, 3.6, 2.8), oliveMat);
    scStock.position.set(6, -14, -3);
    const scBarrel = new THREE.Mesh(new THREE.BoxGeometry(18, 1.4, 1.4), gunMat);
    scBarrel.position.set(26, -14.4, -3);
    const scScope = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 13, 8), gunMat);
    scScope.rotation.z = Math.PI * 0.5;
    scScope.position.set(8, -17.2, -3);
    scout.add(scStock, scBarrel, scScope);
    addWeaponModel('scout', scout);

    // 5. AWP Magnum Sniper (long olive chassis, heavy barrel, brake, large scope)
    const awp = new THREE.Group();
    const awpBody = new THREE.Mesh(new THREE.BoxGeometry(30, 4.4, 3.2), oliveMat);
    awpBody.position.set(7, -14, -3);
    const awpBarrel = new THREE.Mesh(new THREE.BoxGeometry(24, 1.8, 1.8), gunMat);
    awpBarrel.position.set(32, -14.5, -3);
    const awpBrake = new THREE.Mesh(new THREE.BoxGeometry(4, 2.4, 2.4), chromeMat);
    awpBrake.position.set(44, -14.5, -3);
    const awpScope = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 16, 10), gunMat);
    awpScope.rotation.z = Math.PI * 0.5;
    awpScope.position.set(9, -17.8, -3);
    awp.add(awpBody, awpBarrel, awpBrake, awpScope);
    addWeaponModel('awp', awp);

    // 6. MP5 Navy SMG
    const mp5 = new THREE.Group();
    const mpBody = new THREE.Mesh(new THREE.BoxGeometry(20, 3.6, 2.4), gunMat);
    mpBody.position.set(7, -14, -3);
    const mpMag = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 1.8), gunMat);
    mpMag.position.set(11, -18.8, -3);
    mpMag.rotation.z = 0.25;
    mp5.add(mpBody, mpMag);
    addWeaponModel('mp5', mp5);

    // 7. M3 Shotgun
    const m3 = new THREE.Group();
    const m3Stock = new THREE.Mesh(new THREE.BoxGeometry(28, 3.8, 2.8), gunMat);
    m3Stock.position.set(8, -14, -3);
    const m3Barrel = new THREE.Mesh(new THREE.BoxGeometry(16, 1.8, 1.8), gunMat);
    m3Barrel.position.set(28, -14.4, -3);
    m3.add(m3Stock, m3Barrel);
    addWeaponModel('m3', m3);

    // 8. M249 SAW LMG
    const m249 = new THREE.Group();
    const lmgBody = new THREE.Mesh(new THREE.BoxGeometry(32, 5.2, 4.2), gunMat);
    lmgBody.position.set(10, -14, -3);
    const lmgBox = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 5), oliveMat);
    lmgBox.position.set(9, -18.5, -1);
    m249.add(lmgBody, lmgBox);
    addWeaponModel('m249', m249);

    // 9. Pistols (USP .45, Glock-18, Deagle)
    const usp = new THREE.Group();
    const uspSlide = new THREE.Mesh(new THREE.BoxGeometry(11, 2.8, 2.0), gunMat);
    uspSlide.position.set(5, -14.5, -2);
    const uspSup = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 8, 8), gunMat);
    uspSup.rotation.z = Math.PI * 0.5;
    uspSup.position.set(14, -14.5, -2);
    usp.add(uspSlide, uspSup);
    addWeaponModel('usp', usp);

    const glock = new THREE.Group();
    const glSlide = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.8, 2.0), gunMat);
    glSlide.position.set(5, -14.5, -2);
    glock.add(glSlide);
    addWeaponModel('glock18', glock);

    const deagle = new THREE.Group();
    const dSlide = new THREE.Mesh(new THREE.BoxGeometry(14, 3.4, 2.4), chromeMat);
    dSlide.position.set(6.5, -14.5, -2);
    deagle.add(dSlide);
    addWeaponModel('deagle', deagle);

    // 10. Knife & HE Grenade & C4 Explosive
    const knife = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.4, 1.2), chromeMat);
    blade.position.set(5, -14.5, -1.5);
    knife.add(blade);
    addWeaponModel('knife', knife);

    const he = new THREE.Group();
    const heBall = new THREE.Mesh(new THREE.SphereGeometry(3.4, 10, 8), oliveMat);
    heBall.position.set(3, -15, -1);
    he.add(heBall);
    addWeaponModel('hegrenade', he);

    const c4 = new THREE.Group();
    const c4Brick = new THREE.Mesh(new THREE.BoxGeometry(8, 3.6, 10), c4TanMat);
    c4Brick.position.set(4, -15, -3);
    const c4Led = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), c4LedMat);
    c4Led.position.set(4, -17.2, -3);
    c4.add(c4Brick, c4Led);
    addWeaponModel('c4', c4);

    // 11. Medieval Mode Gear (Huntsman Longbow, Highland Claymore, Warlord Rally Banner)
    const longbow = new THREE.Group();
    const bowArc = new THREE.Mesh(
      new THREE.TorusGeometry(19, 1.1, 8, 18, Math.PI * 0.85),
      woodMat,
    );
    bowArc.rotation.z = -Math.PI * 0.425;
    bowArc.position.set(6, -14, -3);
    const arrow = new THREE.Mesh(new THREE.BoxGeometry(26, 0.7, 0.7), chromeMat);
    arrow.position.set(15, -14, -3);
    longbow.add(bowArc, arrow);
    addWeaponModel('longbow', longbow);

    const claymore = new THREE.Group();
    const swBlade = new THREE.Mesh(new THREE.BoxGeometry(36, 2.4, 0.9), chromeMat);
    swBlade.position.set(20, -14, -2);
    const swGuard = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.8, 11), brassMat);
    swGuard.position.set(3, -14, -2);
    const swHilt = new THREE.Mesh(new THREE.BoxGeometry(8, 1.5, 1.5), woodMat);
    swHilt.position.set(-2, -14, -2);
    claymore.add(swBlade, swGuard, swHilt);
    addWeaponModel('broadsword', claymore);

    const banner = new THREE.Group();
    const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 46, 8), woodMat);
    bPole.rotation.z = Math.PI * 0.5;
    bPole.position.set(16, -14, -2);
    const bCloth = new THREE.Mesh(new THREE.BoxGeometry(14, 18, 0.6), bannerClothMat);
    bCloth.position.set(30, -6, -2);
    banner.add(bPole, bCloth);
    addWeaponModel('banner', banner);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0, 32, -5.5);
    const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(7.5, 32, 7.5), uniformMat);
    leftLegMesh.position.set(0, -16, 0);
    leftLeg.add(leftLegMesh);
    bodyPivot.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0, 32, 5.5);
    const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(7.5, 32, 7.5), uniformMat);
    rightLegMesh.position.set(0, -16, 0);
    rightLeg.add(rightLegMesh);
    bodyPivot.add(rightLeg);

    this.scene.add(root);
    return {
      root,
      bodyPivot,
      head,
      torso,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      rightHandWeapons,
      leftShield,
      c4LedMat,
      team,
      variant,
      walkPhase: 0,
    };
  }

  /** Per-frame sync for remote/bot T & CT actors (skips local player slot 0 in first-person) */
  public syncActors(
    abi: PhysicsMemoryAbi,
    dt: number,
    solidTeammates: boolean,
    actorWeapons?: ReadonlyMap<number, WeaponId>,
    medievalMode = false,
  ): void {
    const f32Arr = abi.f32;
    const i32Arr = abi.i32;

    const p0x = f32Arr[ACTOR_F32_BASE_INDEX + ActorF32.POS_X];
    const p0y = f32Arr[ACTOR_F32_BASE_INDEX + ActorF32.POS_Y];
    const p0z = f32Arr[ACTOR_F32_BASE_INDEX + ActorF32.POS_Z];
    const p0Team = i32Arr[ACTOR_I32_BASE_INDEX + ActorI32.TEAM] as TeamId;

    for (let id = 1; id < MAX_ACTORS; id++) {
      const idxI = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      const active = i32Arr[idxI + ActorI32.ACTIVE] === 1;
      const alive = i32Arr[idxI + ActorI32.ALIVE] === 1;
      const team = i32Arr[idxI + ActorI32.TEAM] as TeamId;
      const variant = i32Arr[idxI + ActorI32.MODEL_VARIANT];

      let vis = this.actorVisuals.get(id);

      if (!active || !alive || team === TeamId.SPEC) {
        if (vis) vis.root.visible = false;
        continue;
      }

      if (!vis || vis.team !== team || vis.variant !== variant) {
        if (vis) this.scene.remove(vis.root);
        vis = this.createActorVisual(team, variant);
        this.actorVisuals.set(id, vis);
      }

      vis.root.visible = true;
      const idxF = ACTOR_F32_BASE_INDEX + id * ACTOR_F32_STRIDE;
      const flags = i32Arr[idxI + ActorI32.FLAGS];
      const ducking = (flags & FL_DUCKING) !== 0;
      const grounded = (flags & FL_ONGROUND) !== 0;
      const halfZ = ducking ? HULL_DUCK.hz : HULL_STAND.hz;

      const gx = f32Arr[idxF + ActorF32.POS_X];
      const gy = f32Arr[idxF + ActorF32.POS_Y];
      const gz = f32Arr[idxF + ActorF32.POS_Z] - halfZ;
      gsToThree(gx, gy, gz, vis.root.position);
      vis.root.rotation.y = f32Arr[idxF + ActorF32.YAW];

      const spdXY = Math.hypot(f32Arr[idxF + ActorF32.VEL_X], f32Arr[idxF + ActorF32.VEL_Y]);
      vis.bodyPivot.scale.y = ducking ? 0.56 : 1.0;

      if (!grounded) {
        vis.leftLeg.rotation.z = 0.55;
        vis.rightLeg.rotation.z = -0.35;
      } else if (spdXY > 15) {
        vis.walkPhase += dt * Math.min(14, spdXY * 0.045);
        const swing = Math.sin(vis.walkPhase) * 0.65;
        vis.leftLeg.rotation.z = swing;
        vis.rightLeg.rotation.z = -swing;
      } else {
        vis.leftLeg.rotation.z *= 0.85;
        vis.rightLeg.rotation.z *= 0.85;
      }

      const pitch = f32Arr[idxF + ActorF32.PITCH];
      vis.head.rotation.z = -pitch * 0.85;
      vis.rightArm.rotation.z = Math.PI * 0.45 - pitch;
      vis.leftArm.rotation.z = medievalMode ? Math.PI * 0.42 : Math.PI * 0.35 - pitch * 0.6;

      // Resolve equipped weapon model key
      const slot = i32Arr[idxI + ActorI32.ACTIVE_SLOT];
      let weaponKey: string = actorWeapons?.get(id) ?? '';
      if (!weaponKey) {
        if (medievalMode) {
          weaponKey = slot === 1 ? 'longbow' : slot === 5 ? 'banner' : 'broadsword';
        } else if (slot === 1) {
          weaponKey = team === TeamId.T ? 'ak47' : 'm4a1';
        } else if (slot === 2) {
          weaponKey = team === TeamId.T ? 'glock18' : 'usp';
        } else if (slot === 5) {
          weaponKey = 'hegrenade';
        } else if (slot === 6) {
          weaponKey = 'c4';
        } else {
          weaponKey = 'knife';
        }
      }

      for (const [key, grp] of vis.rightHandWeapons.entries()) {
        grp.visible = key === weaponKey;
      }
      vis.leftShield.visible = medievalMode || weaponKey === 'shield';

      if (weaponKey === 'c4') {
        vis.c4LedMat.emissiveIntensity = Math.sin(this.animClock * 10) > 0 ? 2.4 : 0.2;
      }

      const isTeammate = team === p0Team;
      let alpha = 1.0;
      if (isTeammate && !solidTeammates) {
        const dist = Math.hypot(gx - p0x, gy - p0y, f32Arr[idxF + ActorF32.POS_Z] - p0z);
        alpha = Math.max(0.25, Math.min(1.0, (dist - 36) / 110));
      }
      vis.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
          obj.material.opacity = alpha;
        }
      });
    }
  }

  constructor(
    canvas: HTMLCanvasElement,
    brushes: ConvexBrush[],
    triggers: TriggerVolume[],
    signs: WorldSign[],
    vmRoot: THREE.Group,
  ) {
    this.vmRoot = vmRoot;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.autoClear = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene.fog = new THREE.FogExp2(0x0c1322, 0.000085);

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(this.baseFov, aspect, 2, 32000);
    this.camera.up.set(0, 1, 0);

    this.vmCamera = new THREE.PerspectiveCamera(62, aspect, 0.05, 20);
    this.vmScene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.25));
    const vmKeyLight = new THREE.DirectionalLight(0xfff7ed, 1.4);
    vmKeyLight.position.set(2, 4, 3);
    this.vmScene.add(vmKeyLight);
    this.vmScene.add(vmRoot);

    this.scene.add(new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85));
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
    sunLight.position.set(2800, 4600, 1900);
    this.scene.add(sunLight);
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.42);
    fillLight.position.set(-2200, 1400, -2600);
    this.scene.add(fillLight);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.boosterTex = makeDevGridTexture(
      '#083344',
      '#22d3ee',
      'rgba(34,211,238,0.25)',
      'rgba(103,232,249,0.9)',
      maxAniso,
      '',
      true,
    );
    this.waterTex = makeDevGridTexture(
      '#0369a1',
      '#38bdf8',
      'rgba(125,211,252,0.24)',
      '#7dd3fc',
      maxAniso,
      'H2O',
    );

    this.rigidBodyMat = new THREE.MeshStandardMaterial({
      map: makeDevGridTexture(
        '#3b2f1e',
        '#f59e0b',
        'rgba(251,191,36,0.22)',
        '#fbbf24',
        maxAniso,
        'PHYS',
      ),
      roughness: 0.5,
      metalness: 0.22,
    });
    this.foamPropMat = new THREE.MeshStandardMaterial({
      map: makeDevGridTexture('#0f4c5c', '#38bdf8', 'rgba(125,211,252,0.25)', '#7dd3fc', maxAniso, '8kg'),
      roughness: 0.78,
      metalness: 0.05,
    });
    this.steelPropMat = new THREE.MeshStandardMaterial({
      map: makeDevGridTexture('#1e293b', '#94a3b8', 'rgba(148,163,184,0.2)', '#cbd5e1', maxAniso, '240kg'),
      roughness: 0.32,
      metalness: 0.78,
    });
    this.doorPropMat = new THREE.MeshStandardMaterial({
      map: makeDevGridTexture('#431407', '#fb923c', 'rgba(251,146,60,0.25)', '#fdba74', maxAniso, 'DOOR'),
      roughness: 0.55,
      metalness: 0.25,
    });
    this.rigidBodyEdgeMat = new THREE.LineBasicMaterial({
      color: 0xfcd34d,
      transparent: true,
      opacity: 0.65,
    });
    this.ropeMat = new THREE.LineBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.92,
    });
    this.strutMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    this.jointDbgMat = new THREE.LineBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
    });

    const mats: Record<string, THREE.MeshStandardMaterial> = {
      slate: new THREE.MeshStandardMaterial({
        map: makeDevGridTexture('#1e2634', '#475569', 'rgba(148,163,184,0.12)', '#64748b', maxAniso, '64'),
        roughness: 0.72,
        metalness: 0.12,
      }),
      rampFace: new THREE.MeshStandardMaterial({
        map: makeDevGridTexture('#c2590c', '#fed7aa', 'rgba(255,237,213,0.18)', '#fbbf24', maxAniso, 'SURF'),
        roughness: 0.42,
        metalness: 0.14,
      }),
      steepFace: new THREE.MeshStandardMaterial({
        map: makeDevGridTexture('#b91c1c', '#fecaca', 'rgba(254,202,202,0.18)', '#fb923c', maxAniso, '60°'),
        roughness: 0.38,
        metalness: 0.16,
      }),
      walkable: new THREE.MeshStandardMaterial({
        map: makeDevGridTexture('#0f766e', '#99f6e4', 'rgba(153,246,228,0.18)', '#2dd4bf', maxAniso, '30°'),
        roughness: 0.55,
        metalness: 0.1,
      }),
      booster: new THREE.MeshStandardMaterial({
        map: this.boosterTex,
        emissive: 0x0891b2,
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.2,
      }),
      finish: new THREE.MeshStandardMaterial({
        map: makeDevGridTexture('#065f46', '#6ee7b7', 'rgba(110,231,183,0.2)', '#34d399', maxAniso, 'FIN'),
        emissive: 0x059669,
        emissiveIntensity: 0.35,
        roughness: 0.45,
        metalness: 0.15,
      }),
    };

    this.sharedMaterials.push(
      this.rigidBodyMat,
      this.foamPropMat,
      this.steelPropMat,
      this.doorPropMat,
      this.rigidBodyEdgeMat,
      this.ropeMat,
      this.strutMat,
      this.jointDbgMat,
      ...Object.values(mats),
    );

    const jointGeo = new THREE.BufferGeometry();
    jointGeo.setAttribute('position', new THREE.BufferAttribute(this.jointDebugPositions, 3));
    jointGeo.setDrawRange(0, 0);
    this.jointDebugLines = new THREE.LineSegments(jointGeo, this.jointDbgMat);
    this.jointDebugLines.frustumCulled = false;

    this.debugGroup.visible = false;
    this.debugGroup.add(this.ladderDebugGroup, this.jointDebugLines);
    this.scene.add(this.debugGroup, this.waterGroup);

    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(this.gravBeamPositions, 3));
    this.gravBeamLine = new THREE.Line(
      beamGeo,
      new THREE.LineBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    );
    this.gravBeamLine.visible = false;
    this.gravBeamLine.frustumCulled = false;

    this.gravHaloMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.9,
        depthTest: false,
      }),
    );
    this.gravHaloMesh.visible = false;
    this.scene.add(this.gravBeamLine, this.gravHaloMesh);

    this.buildSkyDome();
    this.buildVisualWorld(brushes, triggers, mats);
    this.buildWorldSigns(signs);

    window.addEventListener('resize', this.handleResize);
  }

  private disposeMaterialWithTextures(
    mat: THREE.Material,
    disposedMaterials: Set<THREE.Material>,
    disposedTextures: Set<THREE.Texture>,
  ): void {
    if (disposedMaterials.has(mat)) return;
    disposedMaterials.add(mat);

    const record = mat as unknown as Record<string, unknown>;
    const texKeys = [
      'map',
      'alphaMap',
      'aoMap',
      'bumpMap',
      'emissiveMap',
      'envMap',
      'lightMap',
      'metalnessMap',
      'normalMap',
      'roughnessMap',
    ];
    for (let i = 0; i < texKeys.length; i++) {
      const val = record[texKeys[i]];
      if (val instanceof THREE.Texture && !disposedTextures.has(val)) {
        disposedTextures.add(val);
        val.dispose();
      }
    }

    mat.dispose();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    window.removeEventListener('resize', this.handleResize);

    this.vmScene.remove(this.vmRoot);
    this.vmScene.clear();

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTexs = new Set<THREE.Texture>();

    this.scene.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.Line ||
        obj instanceof THREE.LineSegments
      ) {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (Array.isArray(obj.material)) {
          for (let i = 0; i < obj.material.length; i++) {
            this.disposeMaterialWithTextures(obj.material[i], disposedMats, disposedTexs);
          }
        } else if (obj.material) {
          this.disposeMaterialWithTextures(obj.material, disposedMats, disposedTexs);
        }
      } else if (obj instanceof THREE.Sprite) {
        this.disposeMaterialWithTextures(obj.material, disposedMats, disposedTexs);
      }
    });

    for (let i = 0; i < this.sharedMaterials.length; i++) {
      this.disposeMaterialWithTextures(this.sharedMaterials[i], disposedMats, disposedTexs);
    }

    if (!disposedTexs.has(this.boosterTex)) {
      disposedTexs.add(this.boosterTex);
      this.boosterTex.dispose();
    }
    if (!disposedTexs.has(this.waterTex)) {
      disposedTexs.add(this.waterTex);
      this.waterTex.dispose();
    }

    for (const geo of [this.explosionGeo, this.particleGeo, this.decalGeo]) {
      if (!disposedGeos.has(geo)) {
        disposedGeos.add(geo);
        geo.dispose();
      }
    }

    this.rigidBodyMeshes.clear();
    this.actorVisuals.clear();
    this.seenRigidBodyIds.clear();
    this.ropeLines.clear();
    this.seenRopeIds.clear();
    this.vehicleVisuals.clear();
    this.seenVehicleIds.clear();
    this.explosionEffects.length = 0;
    this.tracerEffects.length = 0;
    this.particleEffects.length = 0;
    this.decals.length = 0;

    this.scene.clear();
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
  }

  public setDebugVisible(visible: boolean): void {
    this.debugGroup.visible = visible;
  }

  public setScopeZoom(level: 0 | 1 | 2): void {
    this.scopeZoomLevel = level;
  }

  public setWaterVolumes(volumes: readonly WaterVolume[]): void {
    while (this.waterGroup.children.length > 0) {
      const child = this.waterGroup.children.pop()!;
      child.traverse((c) => {
        if (c instanceof THREE.Mesh) {
          c.geometry.dispose();
          if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
          else c.material.dispose();
        }
      });
    }

    for (let i = 0; i < volumes.length; i++) {
      const w = volumes[i];
      const sx = w.maxX - w.minX;
      const sy = w.maxY - w.minY;
      const depth = Math.max(2, w.surfaceZ - w.minZ);
      const cx = (w.minX + w.maxX) * 0.5;
      const cy = (w.minY + w.maxY) * 0.5;

      const surfGeo = new THREE.PlaneGeometry(sx, sy);
      surfGeo.rotateX(-Math.PI / 2);
      const surfMat = new THREE.MeshStandardMaterial({
        map: this.waterTex,
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.32,
        transparent: true,
        opacity: 0.58,
        roughness: 0.18,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const surfMesh = new THREE.Mesh(surfGeo, surfMat);
      gsToThree(cx, cy, w.surfaceZ, surfMesh.position);
      this.waterGroup.add(surfMesh);

      const volGeo = new THREE.BoxGeometry(sx, depth, sy);
      const volMat = new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const volMesh = new THREE.Mesh(volGeo, volMat);
      gsToThree(cx, cy, w.minZ + depth * 0.5, volMesh.position);
      this.waterGroup.add(volMesh);
    }
  }

  public setLadders(ladders: readonly LadderVolume[]): void {
    while (this.ladderDebugGroup.children.length > 0) {
      const child = this.ladderDebugGroup.children.pop()!;
      child.traverse((c) => {
        if (c instanceof THREE.Mesh || c instanceof THREE.LineSegments || c instanceof THREE.Line) {
          c.geometry.dispose();
          if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
          else c.material.dispose();
        }
      });
    }

    for (let i = 0; i < ladders.length; i++) {
      const l = ladders[i];
      const sx = Math.max(4, l.maxX - l.minX);
      const sy = Math.max(4, l.maxY - l.minY);
      const sz = Math.max(4, l.maxZ - l.minZ);
      const cx = (l.minX + l.maxX) * 0.5;
      const cy = (l.minY + l.maxY) * 0.5;
      const cz = (l.minZ + l.maxZ) * 0.5;

      const boxGeo = new THREE.BoxGeometry(sx, sz, sy);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(boxGeo),
        new THREE.LineBasicMaterial({ color: 0x34d399 }),
      );
      gsToThree(cx, cy, cz, edges.position);
      boxGeo.dispose();

      const p0 = gsToThree(cx, cy, cz);
      const p1 = gsToThree(cx + l.normalX * 42, cy + l.normalY * 42, cz + (l.normalZ ?? 0) * 42);
      const normLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([p0, p1]),
        new THREE.LineBasicMaterial({ color: 0x6ee7b7 }),
      );

      this.ladderDebugGroup.add(edges, normLine);
    }
  }

  public spawnExplosionEffect(origin: Vec3, radius: number): void {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.48,
      wireframe: true,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.explosionGeo, mat);
    gsToThree(origin.x, origin.y, origin.z, mesh.position);
    mesh.scale.setScalar(12);
    this.scene.add(mesh);

    this.explosionEffects.push({
      mesh,
      mat,
      age: 0,
      duration: 0.36,
      maxRadius: Math.max(120, radius * 0.55),
    });
  }

  public spawnBulletTracer(start: Vec3, end: Vec3, color = 0xfef08a): void {
    const p1 = gsToThree(start.x, start.y, start.z);
    const p2 = gsToThree(end.x, end.y, end.z);
    const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracerEffects.push({ line, mat, age: 0, duration: 0.09 });
  }

  public spawnImpactEffect(
    point: Vec3,
    normal: Vec3,
    material: 'world' | 'prop' | 'blood' | 'weapon',
  ): void {
    const hitPos = gsToThree(point.x, point.y, point.z);
    const hitNorm = new THREE.Vector3(normal.x, normal.z, -normal.y).normalize();

    const isBlood = material === 'blood';
    const count = isBlood ? 14 : 8;
    const baseColor = isBlood ? 0xdc2626 : material === 'prop' ? 0xfbbf24 : 0xfef08a;

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: isBlood && i % 3 === 0 ? 0x7f1d1d : baseColor,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.copy(hitPos).addScaledVector(hitNorm, 2);
      mesh.scale.setScalar(isBlood ? 1.1 + Math.random() * 1.1 : 0.65 + Math.random() * 0.6);

      const speed = isBlood ? 110 + Math.random() * 210 : 140 + Math.random() * 260;
      const spread = new THREE.Vector3(
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
      );
      const vel = hitNorm.clone().add(spread).normalize().multiplyScalar(speed);
      vel.y += isBlood ? 45 : 70;

      this.scene.add(mesh);
      this.particleEffects.push({
        mesh,
        mat,
        vel,
        age: 0,
        duration: isBlood ? 0.55 + Math.random() * 0.35 : 0.24 + Math.random() * 0.16,
        gravity: isBlood ? 620 : 780,
      });
    }

    if (material === 'world' || isBlood) {
      const decalMat = new THREE.MeshBasicMaterial({
        color: isBlood ? 0x991b1b : 0x0f172a,
        transparent: true,
        opacity: isBlood ? 0.82 : 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const decal = new THREE.Mesh(this.decalGeo, decalMat);
      decal.position.copy(hitPos).addScaledVector(hitNorm, 0.8);
      decal.lookAt(hitPos.clone().add(hitNorm));
      decal.scale.setScalar(isBlood ? 1.8 + Math.random() * 0.9 : 0.65 + Math.random() * 0.35);
      this.scene.add(decal);
      this.decals.push({ mesh: decal, mat: decalMat, age: 0, duration: 16 });

      if (this.decals.length > 64) {
        const old = this.decals.shift()!;
        this.scene.remove(old.mesh);
        old.mat.dispose();
      }
    }
  }

  private createRigidBodyVisual(b: SourceRigidBody): THREE.Object3D {
    // 0. Planted C4 Explosive package with pulsing red beacon
    if (b.id === 'planted_c4') {
      const group = new THREE.Group();
      const brick = new THREE.Mesh(
        new THREE.BoxGeometry(16, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xb7a98c, roughness: 0.75 }),
      );
      const module = new THREE.Mesh(
        new THREE.BoxGeometry(9, 2.2, 7),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 }),
      );
      module.position.y = 4;
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(1.4, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      );
      led.position.set(2.5, 5.4, 0);
      const beacon = new THREE.Mesh(
        new THREE.RingGeometry(10, 13, 24),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.75,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      beacon.rotation.x = -Math.PI * 0.5;
      beacon.position.y = -2.2;
      group.add(brick, module, led, beacon);
      return group;
    }

    // 1. Dropped weapons (AK-47, M4A1, AWP, FAMAS, Scout, MP5, M3, M249, USP, Glock, Deagle)
    if (b.kind === 'weapon' && b.weaponData) {
      const group = new THREE.Group();
      const wId = (b.weaponData as { weaponId?: WeaponId }).weaponId;
      const isPrimary = b.weaponData.slot === 1;
      const metal = new THREE.MeshStandardMaterial({
        color: wId === 'deagle' ? 0xdbe3ec : 0x334155,
        roughness: 0.35,
        metalness: 0.78,
        emissive: 0x0f172a,
      });
      const accent = new THREE.MeshStandardMaterial({
        color:
          wId === 'ak47'
            ? 0x6b3e21
            : wId === 'scout' || wId === 'awp'
              ? 0x4d5f47
              : 0x1e293b,
        roughness: 0.6,
        metalness: 0.2,
      });

      if (isPrimary) {
        const stock = new THREE.Mesh(new THREE.BoxGeometry(34, 7, 6), accent);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 36, 10), metal);
        barrel.rotation.z = Math.PI * 0.5;
        barrel.position.set(16, 2.5, 0);
        group.add(stock, barrel);

        if (wId === 'scout' || wId === 'awp' || !wId) {
          const scope = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 16, 10), metal);
          scope.rotation.z = Math.PI * 0.5;
          scope.position.set(2, 6.2, 0);
          group.add(scope);
        } else if (wId === 'ak47' || wId === 'm4a1' || wId === 'famas' || wId === 'mp5') {
          const mag = new THREE.Mesh(new THREE.BoxGeometry(5, 11, 3.5), metal);
          mag.position.set(4, -5.5, 0);
          group.add(mag);
        }
      } else {
        const slide = new THREE.Mesh(new THREE.BoxGeometry(16, 4.5, 3.6), metal);
        slide.position.set(0, 2, 0);
        const grip = new THREE.Mesh(new THREE.BoxGeometry(4.5, 8.5, 3.2), accent);
        grip.position.set(-4.5, -3, 0);
        group.add(slide, grip);
        if (b.weaponData.silenced) {
          const sup = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 11, 10), accent);
          sup.rotation.z = Math.PI * 0.5;
          sup.position.set(13, 2, 0);
          group.add(sup);
        }
      }

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(isPrimary ? 16 : 11, isPrimary ? 18 : 13, 20),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.y = -b.hz + 1;
      group.add(ring);
      return group;
    }

    // 2. 4-Wheel Raycast Vehicle Chassis (Roll-cage buggy tub)
    if (b.kind === 'vehicle') {
      const group = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.38,
        metalness: 0.45,
      });
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.5,
        metalness: 0.72,
      });
      const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const taillightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

      const tub = new THREE.Mesh(new THREE.BoxGeometry(b.hx * 2, b.hz * 1.4, b.hy * 1.9), bodyMat);
      tub.position.y = -b.hz * 0.15;

      const hood = new THREE.Mesh(new THREE.BoxGeometry(b.hx * 0.85, b.hz * 0.65, b.hy * 1.5), frameMat);
      hood.position.set(b.hx * 0.52, b.hz * 0.62, 0);

      const cageRoof = new THREE.Mesh(new THREE.BoxGeometry(b.hx * 0.9, 4, b.hy * 1.55), frameMat);
      cageRoof.position.set(-10, b.hz + 28, 0);
      const pillarOffsets: Array<[number, number]> = [
        [20, b.hy * 0.72],
        [20, -b.hy * 0.72],
        [-42, b.hy * 0.72],
        [-42, -b.hy * 0.72],
      ];
      for (const [px, pz] of pillarOffsets) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(4, 30, 4), frameMat);
        post.position.set(px, b.hz + 13, pz);
        group.add(post);
      }

      const hlL = new THREE.Mesh(new THREE.BoxGeometry(3, 6, 10), headlightMat);
      hlL.position.set(b.hx + 1, 2, b.hy * 0.62);
      const hlR = hlL.clone();
      hlR.position.z = -b.hy * 0.62;

      const tlL = new THREE.Mesh(new THREE.BoxGeometry(3, 6, 10), taillightMat);
      tlL.position.set(-b.hx - 1, 2, b.hy * 0.62);
      const tlR = tlL.clone();
      tlR.position.z = -b.hy * 0.62;

      group.add(tub, hood, cageRoof, hlL, hlR, tlL, tlR);
      return group;
    }

    // 3. Articulated Ragdoll Segments vs Monolithic Combat Dummies
    if (b.kind === 'target') {
      const isRagdollSegment = /_(head|torso|arm_[lr]|leg_[lr])$/.test(b.id);
      if (isRagdollSegment) {
        const isHead = b.id.endsWith('_head');
        const isTorso = b.id.endsWith('_torso');
        const segMat = new THREE.MeshStandardMaterial({
          color: isHead ? 0xfca5a5 : isTorso ? 0x991b1b : 0x334155,
          roughness: 0.55,
          metalness: 0.14,
        });
        const geo = new THREE.BoxGeometry(b.hx * 2, b.hz * 2, b.hy * 2);
        const mesh = new THREE.Mesh(geo, segMat);
        mesh.name = 'targetTorso';
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(geo),
          new THREE.LineBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.4 }),
        );
        mesh.add(edges);
        return mesh;
      }

      const group = new THREE.Group();
      const torsoMat = new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        roughness: 0.55,
        metalness: 0.1,
      });
      const headMat = new THREE.MeshStandardMaterial({
        color: 0xfca5a5,
        roughness: 0.5,
        metalness: 0.08,
      });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(b.hx * 1.85, b.hz * 1.4, b.hy * 1.25), torsoMat);
      torso.name = 'targetTorso';
      torso.position.y = -b.hz * 0.15;

      const head = new THREE.Mesh(new THREE.BoxGeometry(14, 15, 14), headMat);
      head.position.y = b.hz * 0.72;

      const bullseye = new THREE.Mesh(
        new THREE.RingGeometry(4, 9, 16),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide }),
      );
      bullseye.position.set(0, 4, b.hy * 0.64);
      const bullseyeBack = bullseye.clone();
      bullseyeBack.position.z = -b.hy * 0.64;

      group.add(torso, head, bullseye, bullseyeBack);
      return group;
    }

    if (b.kind === 'grenade') {
      const group = new THREE.Group();
      const hull = new THREE.Mesh(
        new THREE.SphereGeometry(b.hx * 1.05, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x3f4f2f, roughness: 0.55, metalness: 0.35 }),
      );
      hull.scale.set(1, 1.35, 1);
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(b.hx * 0.98, 0.7, 6, 14),
        new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 0.65,
          roughness: 0.3,
        }),
      );
      band.rotation.x = Math.PI / 2;
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 2.2, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 }),
      );
      cap.position.y = b.hz * 0.95;
      group.add(hull, band, cap);
      return group;
    }

    // 4. Tactile Physics Props styled by role/mass
    let mat = this.rigidBodyMat;
    if (b.id.includes('door')) {
      mat = this.doorPropMat;
    } else if (b.mass <= 12) {
      mat = this.foamPropMat;
    } else if (b.mass >= 120) {
      mat = this.steelPropMat;
    }

    const geo = new THREE.BoxGeometry(b.hx * 2, b.hz * 2, b.hy * 2);
    const mesh = new THREE.Mesh(geo, mat);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), this.rigidBodyEdgeMat);
    mesh.add(edges);
    return mesh;
  }

  public syncRigidBodies(bodies: readonly SourceRigidBody[]): void {
    this.seenRigidBodyIds.clear();

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      this.seenRigidBodyIds.add(b.id);

      let obj = this.rigidBodyMeshes.get(b.id);
      if (!obj) {
        obj = this.createRigidBodyVisual(b);
        this.scene.add(obj);
        this.rigidBodyMeshes.set(b.id, obj);
      }

      gsToThree(b.pos.x, b.pos.y, b.pos.z, obj.position);
      obj.quaternion.set(b.quat.x, b.quat.z, -b.quat.y, b.quat.w);

      if (b.kind === 'target' && typeof b.hp === 'number' && typeof b.maxHp === 'number') {
        const torso = (obj.name === 'targetTorso' ? obj : obj.getObjectByName('targetTorso')) as
          | THREE.Mesh
          | undefined;
        if (torso && torso.material instanceof THREE.MeshStandardMaterial) {
          const ratio = Math.max(0, b.hp / Math.max(1, b.maxHp));
          if (!b.id.endsWith('_head') && !/_(arm|leg)_[lr]$/.test(b.id)) {
            torso.material.color.setRGB(0.45 + 0.45 * ratio, 0.08 * ratio, 0.08 * ratio);
          }
        }
      }
    }

    for (const [id, obj] of this.rigidBodyMeshes.entries()) {
      if (!this.seenRigidBodyIds.has(id)) {
        this.scene.remove(obj);
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
            child.geometry.dispose();
            if (
              child.material !== this.rigidBodyMat &&
              child.material !== this.foamPropMat &&
              child.material !== this.steelPropMat &&
              child.material !== this.doorPropMat &&
              child.material !== this.rigidBodyEdgeMat
            ) {
              if (Array.isArray(child.material)) {
                child.material.forEach((m) => m.dispose());
              } else {
                child.material.dispose();
              }
            }
          }
        });
        this.rigidBodyMeshes.delete(id);
      }
    }
  }

  public syncRopes(ropes: readonly SourceRope[]): void {
    this.seenRopeIds.clear();

    for (let i = 0; i < ropes.length; i++) {
      const rope = ropes[i];
      this.seenRopeIds.add(rope.id);
      const count = rope.nodes.length;
      if (count < 2) continue;

      let line = this.ropeLines.get(rope.id);
      if (!line) {
        const positions = new Float32Array(count * 3);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        line = new THREE.Line(geo, this.ropeMat);
        line.frustumCulled = false;
        this.scene.add(line);
        this.ropeLines.set(rope.id, line);
      }

      const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let n = 0; n < count; n++) {
        const node = rope.nodes[n];
        arr[n * 3] = node.x;
        arr[n * 3 + 1] = node.z;
        arr[n * 3 + 2] = -node.y;
      }
      attr.needsUpdate = true;
    }

    for (const [id, line] of this.ropeLines.entries()) {
      if (!this.seenRopeIds.has(id)) {
        this.scene.remove(line);
        line.geometry.dispose();
        this.ropeLines.delete(id);
      }
    }
  }

  public syncVehicles(
    vehicles: readonly SourceVehicle[],
    bodies: readonly SourceRigidBody[],
  ): void {
    this.seenVehicleIds.clear();

    for (let vIdx = 0; vIdx < vehicles.length; vIdx++) {
      const veh = vehicles[vIdx];
      const chassis = bodies.find((b) => b.id === veh.chassisId);
      if (!chassis) continue;
      this.seenVehicleIds.add(veh.id);

      let visual = this.vehicleVisuals.get(veh.id);
      if (!visual) {
        visual = this.createVehicleWheelVisuals(veh);
        this.vehicleVisuals.set(veh.id, visual);
      }

      this.tmpQuat.set(chassis.quat.x, chassis.quat.z, -chassis.quat.y, chassis.quat.w);
      const chassisPos = gsToThree(chassis.pos.x, chassis.pos.y, chassis.pos.z, this.tmpVecA);
      const chassisUp = this.tmpVecB.set(0, 1, 0).applyQuaternion(this.tmpQuat);
      const steerAngle = veh.steer * veh.maxSteerRad;

      for (let wIdx = 0; wIdx < veh.wheels.length; wIdx++) {
        const wheel = veh.wheels[wIdx];
        const wheelGroup = visual.wheelMeshes[wIdx];
        const strutLine = visual.strutLines[wIdx];
        if (!wheelGroup || !strutLine) continue;

        const hpWorld = this.tmpVecC
          .set(wheel.localHardpoint.x, wheel.localHardpoint.z, -wheel.localHardpoint.y)
          .applyQuaternion(this.tmpQuat)
          .add(chassisPos);

        const ext = Math.max(0, wheel.restLength - wheel.compression);
        wheelGroup.position.copy(hpWorld).addScaledVector(chassisUp, -ext);

        wheelGroup.quaternion.copy(this.tmpQuat);
        if (wheel.steerable) {
          wheelGroup.rotateY(steerAngle);
        }
        const tireMesh = wheelGroup.children[0];
        if (tireMesh) {
          tireMesh.rotation.z = -wheel.spinAngle;
        }

        const attr = strutLine.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        arr[0] = hpWorld.x;
        arr[1] = hpWorld.y;
        arr[2] = hpWorld.z;
        arr[3] = wheelGroup.position.x;
        arr[4] = wheelGroup.position.y;
        arr[5] = wheelGroup.position.z;
        attr.needsUpdate = true;
      }
    }

    for (const [id, vis] of this.vehicleVisuals.entries()) {
      if (!this.seenVehicleIds.has(id)) {
        for (const wg of vis.wheelMeshes) {
          this.scene.remove(wg);
          wg.traverse((c) => {
            if (c instanceof THREE.Mesh) {
              c.geometry.dispose();
              if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
              else c.material.dispose();
            }
          });
        }
        for (const sl of vis.strutLines) {
          this.scene.remove(sl);
          sl.geometry.dispose();
        }
        this.vehicleVisuals.delete(id);
      }
    }
  }

  private createVehicleWheelVisuals(veh: SourceVehicle): VehicleWheelVisual {
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.12,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.35,
      metalness: 0.72,
    });

    const wheelMeshes: THREE.Group[] = [];
    const strutLines: THREE.Line[] = [];

    for (let i = 0; i < veh.wheels.length; i++) {
      const w = veh.wheels[i];
      const hubGroup = new THREE.Group();
      const spinGroup = new THREE.Group();

      const tireGeo = new THREE.CylinderGeometry(w.radius, w.radius, 11, 16);
      tireGeo.rotateX(Math.PI * 0.5);
      const tire = new THREE.Mesh(tireGeo, tireMat);

      const spoke = new THREE.Mesh(new THREE.BoxGeometry(w.radius * 1.4, 3.2, 12.2), rimMat);
      const spokeCross = new THREE.Mesh(new THREE.BoxGeometry(3.2, w.radius * 1.4, 12.2), rimMat);

      spinGroup.add(tire, spoke, spokeCross);
      hubGroup.add(spinGroup);
      this.scene.add(hubGroup);
      wheelMeshes.push(hubGroup);

      const strutGeo = new THREE.BufferGeometry();
      strutGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const strut = new THREE.Line(strutGeo, this.strutMat);
      strut.frustumCulled = false;
      this.scene.add(strut);
      strutLines.push(strut);
    }

    return { wheelMeshes, strutLines };
  }

  public syncJoints(joints: readonly SourceJoint[], bodies: readonly SourceRigidBody[]): void {
    if (!this.debugGroup.visible || joints.length === 0) {
      this.jointDebugLines.geometry.setDrawRange(0, 0);
      return;
    }

    let segCount = 0;
    const maxSegs = Math.floor(this.jointDebugPositions.length / 6);

    for (let i = 0; i < joints.length && segCount < maxSegs; i++) {
      const jt = joints[i];
      if (jt.broken) continue;
      const a = bodies.find((b) => b.id === jt.bodyAId);
      if (!a) continue;
      const b = jt.bodyBId ? bodies.find((body) => body.id === jt.bodyBId) : null;

      this.tmpQuat.set(a.quat.x, a.quat.z, -a.quat.y, a.quat.w);
      const pA = this.tmpVecA
        .set(jt.localAnchorA.x, jt.localAnchorA.z, -jt.localAnchorA.y)
        .applyQuaternion(this.tmpQuat)
        .add(gsToThree(a.pos.x, a.pos.y, a.pos.z, this.tmpVecC));

      let pB: THREE.Vector3;
      if (b) {
        this.tmpQuat.set(b.quat.x, b.quat.z, -b.quat.y, b.quat.w);
        pB = this.tmpVecB
          .set(jt.localAnchorB.x, jt.localAnchorB.z, -jt.localAnchorB.y)
          .applyQuaternion(this.tmpQuat)
          .add(gsToThree(b.pos.x, b.pos.y, b.pos.z, this.tmpVecC));
      } else {
        pB = gsToThree(jt.localAnchorB.x, jt.localAnchorB.y, jt.localAnchorB.z, this.tmpVecB);
      }

      const off = segCount * 6;
      this.jointDebugPositions[off] = pA.x;
      this.jointDebugPositions[off + 1] = pA.y;
      this.jointDebugPositions[off + 2] = pA.z;
      this.jointDebugPositions[off + 3] = pB.x;
      this.jointDebugPositions[off + 4] = pB.y;
      this.jointDebugPositions[off + 5] = pB.z;
      segCount++;
    }

    const attr = this.jointDebugLines.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.needsUpdate = true;
    this.jointDebugLines.geometry.setDrawRange(0, segCount * 2);
  }

  public syncGravityGunBeam(eyePos: Vec3 | null, heldBody: SourceRigidBody | null): void {
    if (!eyePos || !heldBody) {
      this.gravBeamLine.visible = false;
      this.gravHaloMesh.visible = false;
      return;
    }

    this.gravBeamLine.visible = true;
    this.gravHaloMesh.visible = true;

    const p0 = gsToThree(eyePos.x, eyePos.y, eyePos.z - 8, this.tmpVecA);
    const p1 = gsToThree(heldBody.pos.x, heldBody.pos.y, heldBody.pos.z, this.tmpVecB);
    this.gravBeamPositions[0] = p0.x;
    this.gravBeamPositions[1] = p0.y;
    this.gravBeamPositions[2] = p0.z;
    this.gravBeamPositions[3] = p1.x;
    this.gravBeamPositions[4] = p1.y;
    this.gravBeamPositions[5] = p1.z;
    (this.gravBeamLine.geometry.getAttribute('position') as THREE.BufferAttribute).needsUpdate =
      true;

    this.gravHaloMesh.position.copy(p1);
    this.gravHaloMesh.quaternion.set(
      heldBody.quat.x,
      heldBody.quat.z,
      -heldBody.quat.y,
      heldBody.quat.w,
    );
    this.gravHaloMesh.scale.set(heldBody.hx * 2.08, heldBody.hz * 2.08, heldBody.hy * 2.08);
  }

  public syncSubsystems(
    bodies: readonly SourceRigidBody[],
    ropes: readonly SourceRope[],
    vehicles: readonly SourceVehicle[],
    joints: readonly SourceJoint[],
    gravEyePos: Vec3 | null,
    gravHeldBody: SourceRigidBody | null,
  ): void {
    this.syncRigidBodies(bodies);
    this.syncRopes(ropes);
    this.syncVehicles(vehicles, bodies);
    this.syncJoints(joints, bodies);
    this.syncGravityGunBeam(gravEyePos, gravHeldBody);
  }

  public update(
    frameDt: number,
    rx: number,
    ry: number,
    eyeZ: number,
    renderYaw: number,
    renderPitch: number,
    spdXY: number,
  ): void {
    this.animClock += frameDt;
    this.boosterTex.offset.y -= frameDt * 1.45;
    this.waterTex.offset.y -= frameDt * 0.22;
    this.waterTex.offset.x += frameDt * 0.08;

    for (let i = this.explosionEffects.length - 1; i >= 0; i--) {
      const fx = this.explosionEffects[i];
      fx.age += frameDt;
      const t = fx.age / fx.duration;
      if (t >= 1) {
        this.scene.remove(fx.mesh);
        fx.mat.dispose();
        this.explosionEffects.splice(i, 1);
      } else {
        const eased = 1 - (1 - t) * (1 - t);
        fx.mesh.scale.setScalar(12 + eased * fx.maxRadius);
        fx.mat.opacity = (1 - t) * 0.48;
      }
    }

    for (let i = this.tracerEffects.length - 1; i >= 0; i--) {
      const tr = this.tracerEffects[i];
      tr.age += frameDt;
      const t = tr.age / tr.duration;
      if (t >= 1) {
        this.scene.remove(tr.line);
        tr.line.geometry.dispose();
        tr.mat.dispose();
        this.tracerEffects.splice(i, 1);
      } else {
        tr.mat.opacity = (1 - t) * 0.85;
      }
    }

    for (let i = this.particleEffects.length - 1; i >= 0; i--) {
      const p = this.particleEffects[i];
      p.age += frameDt;
      const t = p.age / p.duration;
      if (t >= 1) {
        this.scene.remove(p.mesh);
        p.mat.dispose();
        this.particleEffects.splice(i, 1);
      } else {
        p.vel.y -= p.gravity * frameDt;
        p.mesh.position.addScaledVector(p.vel, frameDt);
        p.mat.opacity = 1 - t;
      }
    }

    for (let i = this.decals.length - 1; i >= 0; i--) {
      const d = this.decals[i];
      d.age += frameDt;
      if (d.age >= d.duration) {
        this.scene.remove(d.mesh);
        d.mat.dispose();
        this.decals.splice(i, 1);
      } else if (d.age > d.duration - 2) {
        d.mat.opacity = Math.max(0, ((d.duration - d.age) / 2) * 0.8);
      }
    }

    const cosP = Math.cos(renderPitch);
    const fwdX = cosP * Math.cos(renderYaw);
    const fwdY = cosP * Math.sin(renderYaw);
    const fwdZ = Math.sin(renderPitch);

    gsToThree(rx, ry, eyeZ, this.camPos);
    gsToThree(rx + fwdX * 100, ry + fwdY * 100, eyeZ + fwdZ * 100, this.camLook);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    let targetFov: number;
    if (this.scopeZoomLevel === 1) {
      targetFov = 38;
    } else if (this.scopeZoomLevel === 2) {
      targetFov = 16;
    } else {
      const fovBoost = THREE.MathUtils.clamp((spdXY - 450) / 2550, 0, 1) * 22.0;
      targetFov = this.baseFov + fovBoost;
    }

    if (Math.abs(this.currentFov - targetFov) > 0.02) {
      const rate = this.scopeZoomLevel > 0 ? 22 : 7.5;
      this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, Math.min(1, frameDt * rate));
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }
  }

  public render(): void {
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.clearDepth();
    this.renderer.render(this.vmScene, this.vmCamera);
  }

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.vmCamera.aspect = w / h;
    this.vmCamera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  private buildSkyDome(): void {
    const skyGeo = new THREE.SphereGeometry(24000, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x070b14) },
        midColor: { value: new THREE.Color(0x162944) },
        horizonColor: { value: new THREE.Color(0x2d3a4b) },
        bottomColor: { value: new THREE.Color(0x080a10) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          vec3 col = h >= 0.0
            ? mix(horizonColor, mix(midColor, topColor, smoothstep(0.08, 0.65, h)), smoothstep(0.0, 0.25, h))
            : mix(horizonColor, bottomColor, smoothstep(0.0, -0.35, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));
  }

  private buildVisualWorld(
    brushes: ConvexBrush[],
    triggers: TriggerVolume[],
    mats: Record<string, THREE.MeshStandardMaterial>,
  ): void {
    const tileScale = 1 / 128;

    for (const brush of brushes) {
      const buckets = new Map<string, { pos: number[]; norm: number[]; uv: number[] }>();

      for (const face of brush.renderFaces) {
        const isSurfSlope = face.nz > 0.05 && face.nz < SURF_NORMAL_Z;
        let matKey = 'slate';
        if (brush.style === 'booster') matKey = 'booster';
        else if (brush.style === 'finish') matKey = 'finish';
        else if (brush.style === 'walkable' && face.nz > 0.4 && face.nz < 0.98) matKey = 'walkable';
        else if (brush.style === 'steep' && isSurfSlope) matKey = 'steepFace';
        else if (brush.style === 'ramp' && isSurfSlope) matKey = 'rampFace';

        if (!buckets.has(matKey)) {
          buckets.set(matKey, { pos: [], norm: [], uv: [] });
        }
        const b = buckets.get(matKey)!;

        const n3 = new THREE.Vector3(face.nx, face.nz, -face.ny).normalize();
        const upRef = Math.abs(n3.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
        const uAxis = new THREE.Vector3().crossVectors(upRef, n3).normalize();
        const vAxis = new THREE.Vector3().crossVectors(n3, uAxis).normalize();

        const vs = face.verts;
        for (let i = 1; i < vs.length - 1; i++) {
          const tri = [vs[0], vs[i], vs[i + 1]];
          for (const v of tri) {
            const tx = v[0];
            const ty = v[2];
            const tz = -v[1];
            b.pos.push(tx, ty, tz);
            b.norm.push(n3.x, n3.y, n3.z);
            b.uv.push(
              (tx * uAxis.x + ty * uAxis.y + tz * uAxis.z) * tileScale,
              (tx * vAxis.x + ty * vAxis.y + tz * vAxis.z) * tileScale,
            );
          }
        }
      }

      for (const [matKey, data] of buckets.entries()) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(data.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(data.norm, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(data.uv, 2));
        this.scene.add(new THREE.Mesh(geo, mats[matKey]));

        const edges = new THREE.EdgesGeometry(geo, 24);
        const edgeColor =
          matKey === 'rampFace' ? 0xfdba74 : matKey === 'booster' ? 0x67e8f9 : 0x475569;
        this.scene.add(
          new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.35 }),
          ),
        );

        this.debugGroup.add(
          new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9 }),
          ),
        );
      }
    }

    const failGeo = new THREE.PlaneGeometry(24000, 18000);
    failGeo.rotateX(-Math.PI / 2);
    const failMat = new THREE.MeshBasicMaterial({
      map: makeHazardTexture(),
      transparent: true,
      opacity: 0.72,
    });
    const failMesh = new THREE.Mesh(failGeo, failMat);
    failMesh.position.set(6500, -200, 250);
    this.scene.add(failMesh);

    for (const trig of triggers) {
      const sx = trig.maxX - trig.minX;
      const sy = trig.maxY - trig.minY;
      const sz = trig.maxZ - trig.minZ;
      const cx = (trig.minX + trig.maxX) * 0.5;
      const cy = (trig.minY + trig.maxY) * 0.5;
      const cz = (trig.minZ + trig.maxZ) * 0.5;

      const boxGeo = new THREE.BoxGeometry(sx, sz, sy);
      const posThree = gsToThree(cx, cy, cz);

      if (trig.type === 'start') {
        const gate = new THREE.Mesh(
          boxGeo,
          new THREE.MeshBasicMaterial({
            color: 0x10b981,
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        gate.position.copy(posThree);
        this.scene.add(gate);
      } else if (trig.type === 'checkpoint') {
        const cpField = new THREE.Mesh(
          boxGeo,
          new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.08,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        cpField.position.copy(posThree);
        this.scene.add(cpField);

        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(boxGeo),
          new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.4 }),
        );
        wire.position.copy(posThree);
        this.scene.add(wire);
      } else if (trig.type === 'push') {
        const boostField = new THREE.Mesh(
          boxGeo,
          new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            transparent: true,
            opacity: 0.12,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        boostField.position.copy(posThree);
        this.scene.add(boostField);

        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(boxGeo),
          new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 }),
        );
        wire.position.copy(posThree);
        this.scene.add(wire);
      } else if (trig.type === 'explosion') {
        const blastField = new THREE.Mesh(
          boxGeo,
          new THREE.MeshBasicMaterial({
            color: 0xf97316,
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        blastField.position.copy(posThree);
        this.scene.add(blastField);

        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(boxGeo),
          new THREE.LineBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.7 }),
        );
        wire.position.copy(posThree);
        this.scene.add(wire);
      } else if (trig.type === 'end') {
        const endField = new THREE.Mesh(
          boxGeo,
          new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.12,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        endField.position.copy(posThree);
        this.scene.add(endField);
      }

      const dbgColors: Record<string, number> = {
        start: 0x10b981,
        checkpoint: 0xa855f7,
        end: 0x4ade80,
        push: 0x22d3ee,
        explosion: 0xf97316,
        teleport: 0xf43f5e,
      };
      const col = dbgColors[trig.type] ?? 0xffffff;
      const dbgMesh = new THREE.Mesh(
        boxGeo,
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: trig.type === 'teleport' ? 0.12 : 0.28,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      dbgMesh.position.copy(posThree);
      this.debugGroup.add(dbgMesh);

      const dbgEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(boxGeo),
        new THREE.LineBasicMaterial({ color: col }),
      );
      dbgEdges.position.copy(posThree);
      this.debugGroup.add(dbgEdges);
    }

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x131c2e, roughness: 0.9, metalness: 0.1 });
    const pillarCoords: Array<[number, number]> = [
      [900, 1200],
      [2300, -1450],
      [3700, 900],
      [4900, -1650],
      [6600, -900],
      [5600, 1750],
      [8200, 500],
      [7400, 3200],
      [10400, 5100],
      [13600, 3200],
      [13900, -200],
      [10800, -1400],
      [13400, -3400],
      [8200, -5600],
    ];
    for (const [px, py] of pillarCoords) {
      const pMesh = new THREE.Mesh(new THREE.BoxGeometry(220, 3000, 220), pillarMat);
      pMesh.position.copy(gsToThree(px, py, 500));
      this.scene.add(pMesh);
    }
  }

  private buildWorldSigns(signs: WorldSign[]): void {
    for (const s of signs) {
      const c = document.createElement('canvas');
      c.width = 760;
      c.height = 112;
      const g = c.getContext('2d')!;
      g.fillStyle = 'rgba(9, 13, 21, 0.84)';
      g.fillRect(6, 6, 748, 100);
      g.strokeStyle = s.color;
      g.lineWidth = 5;
      g.strokeRect(6, 6, 748, 100);
      g.fillStyle = s.color;
      g.font = '800 28px JetBrains Mono, monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s.text, 380, 58);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
      const geo = new THREE.PlaneGeometry(320 * s.scale, 49 * s.scale);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(gsToThree(s.x, s.y, s.z));
      mesh.rotation.y = s.yaw - Math.PI * 0.5;
      this.scene.add(mesh);
    }
  }
}
;;//BotController.ts new version (bot shooting accuracy is higt and no configurable)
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

;;//BotController.ts old version (black screen)
// src/gameplay/BotController.ts
import { FIXED_DT, FL_DUCKING, FL_ONGROUND, IN_DUCK, IN_JUMP } from '../core/constants';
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
  ActorInputCmd,
  computeAngleVectors,
  GoldSrcPhysicsEngine,
  IN_ATTACK,
  IN_RELOAD,
  Vec3,
  WeaponSlot,
} from '../physics/GoldSrcPhysicsEngine';

export type NavFlag =
  | 'jump'
  | 'duck'
  | 'ladder'
  | 'surf_ramp'
  | 'camp'
  | 'bombsite'
  | 't_spawn'
  | 'ct_spawn';

export interface NavEdge {
  to: number;
  flags?: NavFlag[];
  costScale?: number;
}

export interface NavWaypoint {
  id: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  flags?: NavFlag[];
  edges: NavEdge[];
}

export interface MapNavGraph {
  waypoints: NavWaypoint[];
}

export type BotState =
  | 'BUY'
  | 'ROUTE_TO_OBJECTIVE'
  | 'ENGAGE'
  | 'PLANT_OR_DEFUSE'
  | 'RETREAT_RELOAD';

export interface BotProfile {
  name: string;
  /** Reaction delay before first shot after spotting an enemy (150–450 ms) */
  reactionDelayMs: number;
  /** Base angular aim-error half-cone in radians (scaled by accuracyPct) */
  aimErrorConeRad: number;
  /** Maximum angular turn rate in rad/s */
  turnRateRadPerSec: number;
  /** Aggression [0..1] controlling push vs. camp tendencies */
  aggression: number;
}

export interface BotShotEvent {
  shooterId: number;
  origin: Vec3;
  dir: Vec3;
  slot: WeaponSlot;
  hitActorId?: number;
  hitGroup?: HitGroup;
  hitPoint: Vec3;
  killed: boolean;
}

interface BotRuntime {
  actorId: number;
  profile: BotProfile;
  aimVariance: number;
  state: BotState;
  path: number[];
  pathCursor: number;
  targetActorId: number;
  spottedAtTick: number;
  lastSeenPos: Vec3 | null;
  alertPos: Vec3 | null;
  alertExpireTick: number;
  nextFireTick: number;
  burstShotsFired: number;
  burstResetTick: number;
  clipAmmo: number;
  reloadFinishTick: number;
  objectiveProgressTicks: number;
  strafeSign: number;
  strafeFlipTick: number;
  aimErrYaw: number;
  aimErrPitch: number;
  stuckTicks: number;
  lastCheckX: number;
  lastCheckY: number;
}

export interface BotControllerCallbacks {
  onBotFired?: (ev: BotShotEvent) => void;
  onObjectiveComplete?: (actorId: number, team: TeamId) => void;
}

function wrapAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function dist3(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
  const dx = ax - bx;
  const dy = ay - by;
  const dz = az - bz;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

const DEFAULT_BOT_NAMES = [
  'POD_Gabe', 'POD_Minh', 'POD_Jess', 'ZBot_Cliffe',
  'ZBot_Reed', 'ZBot_Waldo', 'POD_Kovacs', 'ZBot_Vance',
  'POD_Barkley', 'ZBot_Stone', 'POD_Yuki', 'ZBot_Orlov',
  'POD_Nolan', 'ZBot_Kerr', 'POD_Milo',
];

export class BotController {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly callbacks: BotControllerCallbacks;
  private nav: MapNavGraph = { waypoints: [] };
  private bots = new Map<number, BotRuntime>();
  private accuracyPct = 60;

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    callbacks: BotControllerCallbacks = {},
  ) {
    this.abi = abi;
    this.physics = physics;
    this.callbacks = callbacks;
  }

  public setAccuracy(accuracyPct: number): void {
    this.accuracyPct = Math.max(0, Math.min(100, Math.round(accuracyPct)));
    for (const bot of this.bots.values()) {
      const cone = this.getEffectiveAimConeRad(bot);
      bot.aimErrYaw = (Math.random() * 2 - 1) * cone;
      bot.aimErrPitch = (Math.random() * 2 - 1) * cone * 0.6;
    }
  }

  public getAccuracy(): number {
    return this.accuracyPct;
  }

  private getInaccuracyNorm(): number {
    return 1 - Math.max(0, Math.min(100, this.accuracyPct)) / 100;
  }

  private getEffectiveAimConeRad(bot: BotRuntime): number {
    const inacc = this.getInaccuracyNorm();
    // 100% -> ~0.002 rad (~0.1°), 60% -> ~0.031 rad (~1.8°), 0% -> ~0.115 rad (~6.6°)
    const baseCone = 0.002 + 0.045 * inacc + 0.068 * inacc * inacc;
    return baseCone * bot.aimVariance;
  }

  public setNavGraph(nav: MapNavGraph): void {
    this.nav = nav;
    for (const bot of this.bots.values()) {
      bot.path = [];
      bot.pathCursor = 0;
    }
  }

  public registerBot(actorId: number, profile?: Partial<BotProfile>): void {
    const idx = Math.max(0, actorId - 1) % DEFAULT_BOT_NAMES.length;
    const fullProfile: BotProfile = {
      name: profile?.name ?? DEFAULT_BOT_NAMES[idx],
      reactionDelayMs: profile?.reactionDelayMs ?? (150 + Math.random() * 300),
      aimErrorConeRad: profile?.aimErrorConeRad ?? (0.018 + Math.random() * 0.032),
      turnRateRadPerSec: profile?.turnRateRadPerSec ?? (5.5 + Math.random() * 3.5),
      aggression: profile?.aggression ?? (0.35 + Math.random() * 0.55),
    };

    const f = ACTOR_F32_BASE_INDEX + actorId * ACTOR_F32_STRIDE;
    const runtime: BotRuntime = {
      actorId,
      profile: fullProfile,
      aimVariance: 0.85 + Math.random() * 0.3,
      state: 'BUY',
      path: [],
      pathCursor: 0,
      targetActorId: -1,
      spottedAtTick: -1,
      lastSeenPos: null,
      alertPos: null,
      alertExpireTick: 0,
      nextFireTick: 0,
      burstShotsFired: 0,
      burstResetTick: 0,
      clipAmmo: 12,
      reloadFinishTick: 0,
      objectiveProgressTicks: 0,
      strafeSign: actorId % 2 === 0 ? 1 : -1,
      strafeFlipTick: 0,
      aimErrYaw: 0,
      aimErrPitch: 0,
      stuckTicks: 0,
      lastCheckX: this.abi.f32[f + ActorF32.POS_X],
      lastCheckY: this.abi.f32[f + ActorF32.POS_Y],
    };

    const cone = this.getEffectiveAimConeRad(runtime);
    runtime.aimErrYaw = (Math.random() * 2 - 1) * cone;
    runtime.aimErrPitch = (Math.random() * 2 - 1) * cone * 0.6;
    this.bots.set(actorId, runtime);
  }

  public clearBots(): void {
    this.bots.clear();
  }

  /** Sound-triggered alertness: footsteps (running without ducking) or gunfire */
  public notifySoundEvent(sourceActorId: number, pos: Vec3, radiusHu: number, tick: number): void {
    const srcTeam =
      this.abi.i32[ACTOR_I32_BASE_INDEX + sourceActorId * ACTOR_I32_STRIDE + ActorI32.TEAM];

    for (const bot of this.bots.values()) {
      const ib = ACTOR_I32_BASE_INDEX + bot.actorId * ACTOR_I32_STRIDE;
      if (this.abi.i32[ib + ActorI32.ACTIVE] !== 1 || this.abi.i32[ib + ActorI32.ALIVE] !== 1) {
        continue;
      }
      if (this.abi.i32[ib + ActorI32.TEAM] === srcTeam) continue;

      const fb = ACTOR_F32_BASE_INDEX + bot.actorId * ACTOR_F32_STRIDE;
      const d = dist3(
        this.abi.f32[fb + ActorF32.POS_X],
        this.abi.f32[fb + ActorF32.POS_Y],
        this.abi.f32[fb + ActorF32.POS_Z],
        pos.x,
        pos.y,
        pos.z,
      );
      if (d <= radiusHu) {
        bot.alertPos = { x: pos.x, y: pos.y, z: pos.z };
        bot.alertExpireTick = tick + 350; // Stay alert for 3.5 s
      }
    }
  }

  /** Called once per 100 Hz physics tick BEFORE physics.simulateAllBotsAndPvp() */
  public stepTick(tick: number): void {
    if (this.bots.size === 0) return;

    // Emit running footstep sound cues every 25 ticks for any loud actor
    if (tick % 25 === 0) {
      this.emitFootstepCues(tick);
    }

    for (const bot of this.bots.values()) {
      const i = ACTOR_I32_BASE_INDEX + bot.actorId * ACTOR_I32_STRIDE;
      if (this.abi.i32[i + ActorI32.ACTIVE] !== 1 || this.abi.i32[i + ActorI32.ALIVE] !== 1) {
        continue;
      }
      const cmd = this.thinkBot(bot, tick);
      this.physics.setActorInput(bot.actorId, cmd);
    }
  }

  private emitFootstepCues(tick: number): void {
    for (let id = 0; id < MAX_ACTORS; id++) {
      const i = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (this.abi.i32[i + ActorI32.ACTIVE] !== 1 || this.abi.i32[i + ActorI32.ALIVE] !== 1) {
        continue;
      }
      const flags = this.abi.i32[i + ActorI32.FLAGS];
      if ((flags & FL_ONGROUND) === 0 || (flags & FL_DUCKING) !== 0) continue;

      const f = ACTOR_F32_BASE_INDEX + id * ACTOR_F32_STRIDE;
      const vx = this.abi.f32[f + ActorF32.VEL_X];
      const vy = this.abi.f32[f + ActorF32.VEL_Y];
      if (Math.hypot(vx, vy) > 135) {
        this.notifySoundEvent(
          id,
          {
            x: this.abi.f32[f + ActorF32.POS_X],
            y: this.abi.f32[f + ActorF32.POS_Y],
            z: this.abi.f32[f + ActorF32.POS_Z],
          },
          650,
          tick,
        );
      }
    }
  }

  private thinkBot(bot: BotRuntime, tick: number): ActorInputCmd {
    const f = ACTOR_F32_BASE_INDEX + bot.actorId * ACTOR_F32_STRIDE;
    const i = ACTOR_I32_BASE_INDEX + bot.actorId * ACTOR_I32_STRIDE;
    const f32Arr = this.abi.f32;
    const i32Arr = this.abi.i32;

    const pos: Vec3 = {
      x: f32Arr[f + ActorF32.POS_X],
      y: f32Arr[f + ActorF32.POS_Y],
      z: f32Arr[f + ActorF32.POS_Z],
    };
    const eyePos: Vec3 = { x: pos.x, y: pos.y, z: pos.z + f32Arr[f + ActorF32.VIEW_OFS_Z] };
    const curYaw = f32Arr[f + ActorF32.YAW];
    const curPitch = f32Arr[f + ActorF32.PITCH];
    const team = i32Arr[i + ActorI32.TEAM] as TeamId;

    // 1. Complete reload if active
    if (bot.reloadFinishTick > 0 && tick >= bot.reloadFinishTick) {
      bot.reloadFinishTick = 0;
      const activeSlot = i32Arr[i + ActorI32.ACTIVE_SLOT];
      bot.clipAmmo = activeSlot === 1 ? 10 : 12;
      if (bot.state === 'RETREAT_RELOAD') {
        bot.state = 'ROUTE_TO_OBJECTIVE';
      }
    }

    // 2. BUY phase (instant CS 1.6 bot purchase at round start)
    if (bot.state === 'BUY') {
      this.performBotBuy(bot);
      bot.state = 'ROUTE_TO_OBJECTIVE';
    }

    // 3. Vision scan (every 5 ticks = 20 Hz to save raycasts)
    if (tick % 5 === bot.actorId % 5) {
      const visibleEnemy = this.scanForEnemy(bot, eyePos, curYaw, team);
      if (visibleEnemy !== -1) {
        if (bot.targetActorId !== visibleEnemy) {
          bot.targetActorId = visibleEnemy;
          bot.spottedAtTick = tick;
          const cone = this.getEffectiveAimConeRad(bot);
          bot.aimErrYaw = (Math.random() * 2 - 1) * cone;
          bot.aimErrPitch = (Math.random() * 2 - 1) * cone * 0.6;
        }
        const ef = ACTOR_F32_BASE_INDEX + visibleEnemy * ACTOR_F32_STRIDE;
        bot.lastSeenPos = {
          x: f32Arr[ef + ActorF32.POS_X],
          y: f32Arr[ef + ActorF32.POS_Y],
          z: f32Arr[ef + ActorF32.POS_Z] + 18,
        };
        if (bot.reloadFinishTick === 0) {
          bot.state = 'ENGAGE';
        }
      } else if (bot.state === 'ENGAGE') {
        bot.targetActorId = -1;
        bot.state = 'ROUTE_TO_OBJECTIVE';
      }
    }

    // 4. FSM Execution
    let fmove = 0;
    let smove = 0;
    let buttons = 0;
    let desiredYaw = curYaw;
    let desiredPitch = 0;

    if (bot.state === 'ENGAGE' && bot.targetActorId >= 0) {
      const ef = ACTOR_F32_BASE_INDEX + bot.targetActorId * ACTOR_F32_STRIDE;
      const ei = ACTOR_I32_BASE_INDEX + bot.targetActorId * ACTOR_I32_STRIDE;
      if (i32Arr[ei + ActorI32.ACTIVE] !== 1 || i32Arr[ei + ActorI32.ALIVE] !== 1) {
        bot.targetActorId = -1;
        bot.state = 'ROUTE_TO_OBJECTIVE';
      } else {
        // Higher accuracy bots aim closer to head/upper chest; lower accuracy aims center-mass
        const accNorm = 1 - this.getInaccuracyNorm();
        const aimZOffset =
          bot.profile.aggression > 0.65 ? 14 + accNorm * 12 : 10 + accNorm * 8;
        const aimZ = f32Arr[ef + ActorF32.POS_Z] + aimZOffset;
        const dx = f32Arr[ef + ActorF32.POS_X] - eyePos.x;
        const dy = f32Arr[ef + ActorF32.POS_Y] - eyePos.y;
        const dz = aimZ - eyePos.z;
        const horiz = Math.max(1, Math.hypot(dx, dy));

        desiredYaw = Math.atan2(dy, dx) + bot.aimErrYaw;
        desiredPitch = -Math.atan2(dz, horiz) + bot.aimErrPitch; // Source pitch: +down

        // Strafe-stopping for accurate burst fire
        const spdXY = Math.hypot(f32Arr[f + ActorF32.VEL_X], f32Arr[f + ActorF32.VEL_Y]);
        const reactionTicks = Math.round(bot.profile.reactionDelayMs / (FIXED_DT * 1000));
        const readyToFire = tick - bot.spottedAtTick >= reactionTicks;

        if (readyToFire && tick >= bot.nextFireTick && bot.clipAmmo > 0) {
          if (spdXY > 38) {
            fmove = 0;
            smove = 0;
          } else {
            buttons |= IN_ATTACK;
            this.fireBotWeapon(bot, eyePos, curYaw, curPitch, tick);
          }
        } else {
          if (tick >= bot.strafeFlipTick) {
            bot.strafeSign *= -1;
            bot.strafeFlipTick = tick + 35 + Math.floor(Math.random() * 45);
          }
          smove = bot.strafeSign * 250;
          if (horiz > 650) fmove = 180;
        }

        if (bot.clipAmmo <= 0) {
          bot.state = 'RETREAT_RELOAD';
          bot.reloadFinishTick = tick + 125;
          buttons |= IN_RELOAD;
        }
      }
    } else if (bot.state === 'RETREAT_RELOAD') {
      if (bot.lastSeenPos) {
        desiredYaw = Math.atan2(bot.lastSeenPos.y - pos.y, bot.lastSeenPos.x - pos.x);
      }
      fmove = -250;
      smove = bot.strafeSign * 140;
    } else if (bot.state === 'PLANT_OR_DEFUSE') {
      buttons |= IN_DUCK;
      bot.objectiveProgressTicks++;
      if (bot.objectiveProgressTicks >= 300) {
        bot.objectiveProgressTicks = 0;
        bot.state = 'ROUTE_TO_OBJECTIVE';
        this.callbacks.onObjectiveComplete?.(bot.actorId, team);
      }
    } else {
      const navResult = this.followNavPath(bot, pos, team, tick);
      desiredYaw = navResult.yaw;
      desiredPitch = navResult.pitch;
      fmove = navResult.fmove;
      smove = navResult.smove;
      buttons |= navResult.buttons;

      if (bot.alertPos && tick < bot.alertExpireTick) {
        desiredYaw = Math.atan2(bot.alertPos.y - pos.y, bot.alertPos.x - pos.x);
      }
    }

    // 5. Smooth angular slew so bot aim moves at human speed
    const maxStep = bot.profile.turnRateRadPerSec * FIXED_DT;
    const yawDiff = wrapAngle(desiredYaw - curYaw);
    const nextYaw = curYaw + Math.max(-maxStep, Math.min(maxStep, yawDiff));
    const pitchDiff = desiredPitch - curPitch;
    const nextPitch = Math.max(
      -1.45,
      Math.min(1.45, curPitch + Math.max(-maxStep, Math.min(maxStep, pitchDiff))),
    );

    return { fmove, smove, yaw: nextYaw, pitch: nextPitch, buttons };
  }

  private performBotBuy(bot: BotRuntime): void {
    const i = ACTOR_I32_BASE_INDEX + bot.actorId * ACTOR_I32_STRIDE;
    const i32Arr = this.abi.i32;
    let cash = i32Arr[i + ActorI32.CASH];

    if (cash >= 1000) {
      cash -= 1000;
      i32Arr[i + ActorI32.ARMOR] = 100;
      i32Arr[i + ActorI32.HAS_HELMET] = 1;
    } else if (cash >= 650) {
      cash -= 650;
      i32Arr[i + ActorI32.ARMOR] = 100;
    }

    if (cash >= 2750) {
      cash -= 2750;
      i32Arr[i + ActorI32.WEAPON_MASK] |= 1 << 1;
      i32Arr[i + ActorI32.ACTIVE_SLOT] = 1;
      bot.clipAmmo = 10;
    } else {
      i32Arr[i + ActorI32.ACTIVE_SLOT] = 2;
      bot.clipAmmo = 12;
    }
    i32Arr[i + ActorI32.CASH] = cash;
  }

  private scanForEnemy(bot: BotRuntime, eyePos: Vec3, yaw: number, myTeam: TeamId): number {
    const f32Arr = this.abi.f32;
    const i32Arr = this.abi.i32;
    const fwdX = Math.cos(yaw);
    const fwdY = Math.sin(yaw);

    let bestId = -1;
    let bestDist = 2600;

    for (let id = 0; id < MAX_ACTORS; id++) {
      if (id === bot.actorId) continue;
      const oi = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (i32Arr[oi + ActorI32.ACTIVE] !== 1 || i32Arr[oi + ActorI32.ALIVE] !== 1) continue;
      const otherTeam = i32Arr[oi + ActorI32.TEAM] as TeamId;
      if (otherTeam === TeamId.SPEC || otherTeam === myTeam) continue;

      const of = ACTOR_F32_BASE_INDEX + id * ACTOR_F32_STRIDE;
      const tx = f32Arr[of + ActorF32.POS_X];
      const ty = f32Arr[of + ActorF32.POS_Y];
      const tz = f32Arr[of + ActorF32.POS_Z] + 18;
      const dx = tx - eyePos.x;
      const dy = ty - eyePos.y;
      const dz = tz - eyePos.z;
      const d = Math.hypot(dx, dy, dz);
      if (d >= bestDist || d < 1) continue;

      const dot = (dx * fwdX + dy * fwdY) / Math.max(1, Math.hypot(dx, dy));
      if (dot < 0.45 && d > 220) continue;

      const hit = this.physics.traceRayWithActors(
        eyePos,
        { x: dx / d, y: dy / d, z: dz / d },
        d + 16,
        bot.actorId,
      );
      if (hit.hit && hit.actorId === id) {
        bestDist = d;
        bestId = id;
      }
    }
    return bestId;
  }

  private fireBotWeapon(
    bot: BotRuntime,
    eyePos: Vec3,
    yaw: number,
    pitch: number,
    tick: number,
  ): void {
    const i = ACTOR_I32_BASE_INDEX + bot.actorId * ACTOR_I32_STRIDE;
    const slot = (this.abi.i32[i + ActorI32.ACTIVE_SLOT] || 2) as WeaponSlot;
    const isScout = slot === 1;

    const { forward, right, up } = computeAngleVectors(pitch, yaw, 0);
    const inacc = this.getInaccuracyNorm();
    const baseSpread = isScout
      ? 0.001 + inacc * 0.036 + inacc * inacc * 0.035
      : 0.003 + inacc * 0.05 + inacc * inacc * 0.045;
    const burstSpread = bot.burstShotsFired * (0.002 + inacc * 0.014);
    const spread = baseSpread + burstSpread;

    const rx = (Math.random() * 2 - 1) * spread;
    const ry = (Math.random() * 2 - 1) * spread;
    const dx = forward.x + right.x * rx + up.x * ry;
    const dy = forward.y + right.y * rx + up.y * ry;
    const dz = forward.z + right.z * rx + up.z * ry;
    const invLen = 1 / Math.hypot(dx, dy, dz);
    const dir: Vec3 = { x: dx * invLen, y: dy * invLen, z: dz * invLen };

    const hit = this.physics.traceRayWithActors(eyePos, dir, 4096, bot.actorId);
    let killed = false;
    if (hit.hit && hit.actorId !== undefined && hit.hitGroup !== undefined) {
      const dmgRes = this.physics.applyActorDamage(
        hit.actorId,
        isScout ? 75 : 32,
        hit.hitGroup,
        isScout ? 0.85 : 0.5,
        hit.point,
        dir,
        isScout ? 3600 : 1200,
      );
      killed = dmgRes.killed;
    }

    // Re-roll small aim error after each shot so accuracy changes take effect mid-engagement
    const cone = this.getEffectiveAimConeRad(bot);
    bot.aimErrYaw = (Math.random() * 2 - 1) * cone;
    bot.aimErrPitch = (Math.random() * 2 - 1) * cone * 0.6;

    bot.clipAmmo = Math.max(0, bot.clipAmmo - 1);
    bot.burstShotsFired++;
    if (isScout) {
      bot.nextFireTick = tick + 125;
      bot.burstShotsFired = 0;
    } else if (bot.burstShotsFired >= 3) {
      bot.nextFireTick = tick + 42;
      bot.burstShotsFired = 0;
    } else {
      bot.nextFireTick = tick + 18;
    }

    this.notifySoundEvent(bot.actorId, eyePos, 1800, tick);

    this.callbacks.onBotFired?.({
      shooterId: bot.actorId,
      origin: eyePos,
      dir,
      slot,
      hitActorId: hit.actorId,
      hitGroup: hit.hitGroup,
      hitPoint: hit.hit
        ? hit.point
        : { x: eyePos.x + dir.x * 2048, y: eyePos.y + dir.y * 2048, z: eyePos.z + dir.z * 2048 },
      killed,
    });
  }

  private followNavPath(
    bot: BotRuntime,
    pos: Vec3,
    team: TeamId,
    tick: number,
  ): { yaw: number; pitch: number; fmove: number; smove: number; buttons: number } {
    if (this.nav.waypoints.length === 0) {
      return {
        yaw: this.abi.f32[ACTOR_F32_BASE_INDEX + bot.actorId * ACTOR_F32_STRIDE + ActorF32.YAW],
        pitch: 0,
        fmove: 0,
        smove: 0,
        buttons: 0,
      };
    }

    if (bot.path.length === 0 || bot.pathCursor >= bot.path.length) {
      const startWp = this.findNearestWaypoint(pos);
      const goalWp = this.pickObjectiveWaypoint(team);
      bot.path = this.computeAStar(startWp, goalWp);
      bot.pathCursor = 0;
    }

    const wp = this.nav.waypoints[bot.path[bot.pathCursor]];
    if (!wp) {
      bot.path = [];
      return { yaw: 0, pitch: 0, fmove: 0, smove: 0, buttons: 0 };
    }

    const dx = wp.x - pos.x;
    const dy = wp.y - pos.y;
    const horizDist = Math.hypot(dx, dy);

    if (horizDist <= Math.max(wp.radius, 36) && Math.abs(wp.z - pos.z) < 72) {
      if (wp.flags?.includes('bombsite') && bot.pathCursor === bot.path.length - 1) {
        bot.state = 'PLANT_OR_DEFUSE';
        return { yaw: Math.atan2(dy, dx), pitch: 0, fmove: 0, smove: 0, buttons: IN_DUCK };
      }
      bot.pathCursor++;
    }

    let buttons = 0;
    let fmove = 250;
    let smove = 0;
    let pitch = 0;

    const prevWp = bot.pathCursor > 0 ? this.nav.waypoints[bot.path[bot.pathCursor - 1]] : null;
    const edge = prevWp?.edges.find((e) => e.to === wp.id);
    if (edge?.flags?.includes('jump') && horizDist < 120) buttons |= IN_JUMP;
    if (edge?.flags?.includes('duck')) buttons |= IN_DUCK;
    if (edge?.flags?.includes('ladder')) pitch = wp.z > pos.z ? -0.9 : 0.9;
    if (edge?.flags?.includes('surf_ramp')) {
      fmove = 0;
      smove = bot.strafeSign * 250;
    }

    if (tick % 50 === 0) {
      const moved = Math.hypot(pos.x - bot.lastCheckX, pos.y - bot.lastCheckY);
      bot.lastCheckX = pos.x;
      bot.lastCheckY = pos.y;
      if (moved < 18) {
        bot.stuckTicks++;
        buttons |= IN_JUMP;
        if (bot.stuckTicks >= 3) {
          bot.path = [];
          bot.stuckTicks = 0;
        }
      } else {
        bot.stuckTicks = 0;
      }
    }

    return { yaw: Math.atan2(dy, dx), pitch, fmove, smove, buttons };
  }

  private findNearestWaypoint(pos: Vec3): number {
    let bestId = 0;
    let bestD = Infinity;
    for (const wp of this.nav.waypoints) {
      const d = dist3(pos.x, pos.y, pos.z, wp.x, wp.y, wp.z);
      if (d < bestD) {
        bestD = d;
        bestId = wp.id;
      }
    }
    return bestId;
  }

  private pickObjectiveWaypoint(team: TeamId): number {
    const sites = this.nav.waypoints.filter((w) => w.flags?.includes('bombsite'));
    if (sites.length > 0) {
      return sites[Math.floor(Math.random() * sites.length)].id;
    }
    const targetFlag: NavFlag = team === TeamId.T ? 'ct_spawn' : 't_spawn';
    const spawnNodes = this.nav.waypoints.filter((w) => w.flags?.includes(targetFlag));
    if (spawnNodes.length > 0) {
      return spawnNodes[Math.floor(Math.random() * spawnNodes.length)].id;
    }
    return this.nav.waypoints[Math.floor(Math.random() * this.nav.waypoints.length)].id;
  }

  private computeAStar(startId: number, goalId: number): number[] {
    if (startId === goalId) return [goalId];
    const wps = this.nav.waypoints;
    const goal = wps[goalId];
    if (!goal) return [];

    const open = new Set<number>([startId]);
    const cameFrom = new Map<number, number>();
    const gScore = new Map<number, number>([[startId, 0]]);
    const fScore = new Map<number, number>([
      [startId, dist3(wps[startId].x, wps[startId].y, wps[startId].z, goal.x, goal.y, goal.z)],
    ]);

    while (open.size > 0) {
      let current = -1;
      let bestF = Infinity;
      for (const id of open) {
        const score = fScore.get(id) ?? Infinity;
        if (score < bestF) {
          bestF = score;
          current = id;
        }
      }
      if (current === goalId) {
        const path: number[] = [current];
        while (cameFrom.has(current)) {
          current = cameFrom.get(current)!;
          path.push(current);
        }
        return path.reverse();
      }
      open.delete(current);
      const curWp = wps[current];
      for (const edge of curWp.edges) {
        const nb = wps[edge.to];
        if (!nb) continue;
        const stepCost =
          dist3(curWp.x, curWp.y, curWp.z, nb.x, nb.y, nb.z) * (edge.costScale ?? 1.0);
        const tentativeG = (gScore.get(current) ?? Infinity) + stepCost;
        if (tentativeG < (gScore.get(edge.to) ?? Infinity)) {
          cameFrom.set(edge.to, current);
          gScore.set(edge.to, tentativeG);
          fScore.set(
            edge.to,
            tentativeG + dist3(nb.x, nb.y, nb.z, goal.x, goal.y, goal.z),
          );
          open.add(edge.to);
        }
      }
    }
    return [goalId];
  }
}


;;//SurfApp.ts 
// src/app/SurfApp.ts
import {
  f32,
  FIXED_DT,
  FL_DUCKING,
  FL_ONGROUND,
  IN_DUCK,
  IN_JUMP,
  MoveState,
} from '../core/constants';
import {
  ACTOR_I32_BASE_INDEX,
  ACTOR_I32_STRIDE,
  ActorI32,
  F32,
  HitGroup,
  I32,
  MAX_ACTORS,
  PhysicsMemoryAbi,
  TeamId,
} from '../core/memoryAbi';
import {
  CheckpointState,
  computeAngleVectors,
  createBoxRigidBody,
  GoldSrcPhysicsEngine,
  IN_ATTACK,
  IN_ATTACK2,
  IN_RELOAD,
  IN_USE,
  LadderVolume,
  Quat,
  SourceJoint,
  SourceRigidBody,
  SourceRope,
  SourceVehicle,
  SpawnPoint,
  WaterVolume,
  WeaponSlot,
} from '../physics/GoldSrcPhysicsEngine';
import { MapBuildResult } from '../maps/surfSandbox01';
import { DEFAULT_MAP_ID, getMapById, MapId } from '../maps/mapRegistry';
import { SurfAudioEngine } from '../audio/SurfAudioEngine';
import { WorldRenderer } from '../render/WorldRenderer';
import { TeammateNameplates } from '../render/TeammateNameplates';
import { ViewmodelRig } from '../render/ViewmodelRig';
import { InputController } from '../gameplay/InputController';
import { RunTracker } from '../gameplay/RunTracker';
import { StrafeSyncTracker } from '../gameplay/StrafeSyncTracker';
import { WeaponSystem } from '../gameplay/WeaponSystem';
import { getWeaponSpec, WeaponId } from '../gameplay/WeaponCatalog';
import { EconomySystem, PRICE_HE_GRENADE } from '../gameplay/EconomySystem';
import { BotController, MapNavGraph, NavWaypoint } from '../gameplay/BotController';
import { TeamMatchManager } from '../gameplay/TeamMatchManager';
import {
  HudController,
  InteractPrompt,
  MatchHudState,
  ScoreboardRow,
  SubsystemTelemetry,
} from '../ui/HudController';
import { CombatHudOverlay } from '../ui/CombatHudOverlay';
import { BuyMenuController, EquipmentBuyItem } from '../ui/BuyMenuController';
import { ArsenalStatusOverlay } from '../ui/ArsenalStatusOverlay';
import {
  BotMatchConfig,
  DEFAULT_BOT_MATCH_CONFIG,
  MenuController,
} from '../ui/MenuController';

/** Optional subsystem & combat/nav hooks provided by extended maps */
interface SubsystemMapExtensions {
  createJoints?: () => SourceJoint[];
  createRopes?: () => SourceRope[];
  createWaterVolumes?: () => WaterVolume[];
  createVehicles?: () => SourceVehicle[];
  ladders?: LadderVolume[];
  navGraph?: MapNavGraph;
  tSpawns?: SpawnPoint[];
  ctSpawns?: SpawnPoint[];
}

type ExtendedMapBuildResult = MapBuildResult & SubsystemMapExtensions;

function wrapAngleRad(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

/** Extract horizontal heading yaw from a Hammer Z-up chassis quaternion */
function getChassisYaw(q: Quat, fallbackYaw: number): number {
  const fwdX = 1 - 2 * (q.y * q.y + q.z * q.z);
  const fwdY = 2 * (q.x * q.y + q.w * q.z);
  if (Math.hypot(fwdX, fwdY) < 0.2) return fallbackYaw;
  return Math.atan2(fwdY, fwdX);
}

export class SurfApp {
  private readonly canvas: HTMLCanvasElement;
  private readonly abi = new PhysicsMemoryAbi(2);
  private readonly audio = new SurfAudioEngine();
  private readonly economy = new EconomySystem(this.abi, 25);
  private readonly runTracker = new RunTracker();
  private readonly strafeSync = new StrafeSyncTracker(140);
  private readonly viewmodel = new ViewmodelRig();
  private readonly hud: HudController;
  private readonly combatHud = new CombatHudOverlay();
  private readonly arsenalHud = new ArsenalStatusOverlay();
  private readonly buyMenu: BuyMenuController;
  private readonly input: InputController;
  private readonly menu: MenuController;

  private currentMapId: MapId = DEFAULT_MAP_ID;
  private currentMapData!: ExtendedMapBuildResult;
  private createInitialRigidBodies!: () => SourceRigidBody[];
  private physics!: GoldSrcPhysicsEngine;
  private renderer!: WorldRenderer;
  private nameplates: TeammateNameplates | null = null;
  private weapons!: WeaponSystem;
  private bots!: BotController;
  private matchManager!: TeamMatchManager;

  // T vs. CT match state & bot configuration
  private playerTeam: TeamId = TeamId.CT;
  private botConfig: BotMatchConfig = { ...DEFAULT_BOT_MATCH_CONFIG };
  private roundRestartAtTick = 0;
  private readonly actorNames: string[] = [
    'YOU',
    'BOT Maverick',
    'BOT Viper',
    'BOT Goose',
    'BOT Phoenix',
    'BOT Crusher',
    'BOT Nomad',
    'BOT Razor',
    'BOT Wolf',
    'BOT Hawk',
    'BOT Echo',
    'BOT Shade',
    'BOT Frost',
    'BOT Blaze',
    'BOT Rook',
    'BOT Ghost',
  ];
  private readonly actorKills = new Int32Array(MAX_ACTORS);
  private readonly actorDeaths = new Int32Array(MAX_ACTORS);
  private matchActive = true;
  private tScore = 0;
  private ctScore = 0;
  private roundNumber = 1;
  private roundTimerSec = 115;
  private roundPhase: 'FREEZETIME' | 'LIVE' | 'ROUND_END' = 'LIVE';

  private activeCheckpoint: CheckpointState | null = null;
  private customCheckpoint: CheckpointState | null = null;
  private readonly visitedCheckpoints = new Set<number>();

  // Subsystem interaction states
  private gravityGunActive = false;
  private drivingVehicleId: string | null = null;
  private vehicleCameraMode: 'first' | 'chase' = 'chase';
  private prevChassisYaw: number | null = null;
  private lastAppliedViewYaw = 0;
  private lastAppliedViewPitch = 0;
  private vehicleFreeLookUntil = 0;
  private readonly chaseRayIgnore = new Set<string>();

  private currentBaseFov = 95;
  private currentDebugVisible = false;
  private spawnedPropCount = 0;
  private lastFrameTime = performance.now();
  private accumulator = 0;
  private simMsAvg = 0.08;
  private idleClock = 0;

  constructor(canvas: HTMLCanvasElement, initialMapId: MapId = DEFAULT_MAP_ID) {
    this.canvas = canvas;
    this.currentMapId = initialMapId;
    this.hud = new HudController(this.runTracker);

    const initialMap = getMapById(initialMapId).build() as ExtendedMapBuildResult;

    this.buyMenu = new BuyMenuController({
      onBuyWeapon: (weaponId) => this.handleBuyWeapon(weaponId),
      onBuyEquipment: (item) => this.handleBuyEquipment(item),
      onToggleMedievalMode: () => this.toggleMedievalMode(),
    });

    this.input = new InputController(canvas, initialMap.spawn, {
      onUnlockRequest: () => this.audio.unlock(),
      onSelectWeapon: (slot) => {
        if (this.drivingVehicleId) return;
        this.setGravityGunMode(false);
        if (slot === 5 && this.weapons.getActiveSlot() === 5 && !this.weapons.isMedievalMode()) {
          this.weapons.handlePrimaryPress(performance.now() * 0.001);
          return;
        }
        this.weapons.selectSlot(slot);
      },
      onQuickSwitch: () => {
        if (this.drivingVehicleId) return;
        if (this.gravityGunActive) {
          this.setGravityGunMode(false);
          this.hud.setActiveWeaponSlot(this.weapons.getActiveSlot() as WeaponSlot);
          return;
        }
        this.weapons.quickSwitch();
      },
      onDropWeapon: () => {
        if (this.drivingVehicleId) return;
        if (this.physics.getGravityGunState().heldBodyId) {
          this.physics.releaseHeldBody(0);
          return;
        }
        this.weapons.dropActiveWeapon();
      },
      onPickupWeapon: () => this.handleUseAction(),
      onAttack1Press: () => this.handlePrimaryAction(),
      onAttack1Release: () => this.weapons?.handlePrimaryRelease(performance.now() * 0.001),
      onAttack2Press: () => this.handleSecondaryAction(),
      onToggleBuyMenu: () => this.toggleBuyMenu(),
      onBuyMenuDigit: (digit) => this.buyMenu.handleDigit(digit),
      onToggleMedievalMode: () => this.toggleMedievalMode(),
      onReloadOrReset: () => {
        if (this.physics.getVitals().dead) {
          this.fullReset();
          return;
        }
        if (this.drivingVehicleId) {
          this.exitVehicle(true);
          return;
        }
        if (this.gravityGunActive) {
          this.physics.releaseHeldBody(0);
          return;
        }
        const startedReload = this.weapons.tryReload(performance.now() * 0.001);
        if (!startedReload && this.weapons.getActiveSlot() === 3) {
          this.fullReset();
        }
      },
      onResetRun: () => this.fullReset(),
      onToggleDebug: () => {
        const next = !this.renderer.debugGroup.visible;
        this.currentDebugVisible = next;
        this.renderer.setDebugVisible(next);
        this.menu.setDebugChecked(next);
        this.hud.showToast(
          next ? 'MAPPER DEBUG WIREFRAMES: ON' : 'MAPPER DEBUG WIREFRAMES: OFF',
          'rgba(245,158,11,0.65)',
        );
      },
    });

    this.menu = new MenuController(
      this.abi,
      {
        onPlay: () => this.input.requestLock(),
        onRestart: () => {
          this.fullReset();
          this.input.requestLock();
        },
        onMapSelect: (mapId) => this.loadMap(mapId),
        onBotConfigChange: (config) => this.handleBotConfigChange(config),
        onSensitivityChange: (sens) => {
          this.input.sensitivity = sens;
        },
        onBaseFovChange: (fov) => {
          this.currentBaseFov = fov;
          this.renderer.baseFov = fov;
        },
        onScout260Change: (enabled) => this.hud.setScoutSpeedLabel(enabled),
        onStrafeHudChange: (visible) => this.hud.setStrafeHudVisible(visible),
        onDebugChange: (enabled) => {
          this.currentDebugVisible = enabled;
          this.renderer.setDebugVisible(enabled);
          this.hud.showToast(
            enabled ? 'MAPPER DEBUG WIREFRAMES: ON' : 'MAPPER DEBUG WIREFRAMES: OFF',
            'rgba(245,158,11,0.65)',
          );
        },
        onMuteChange: (muted) => this.audio.setMuted(muted),
      },
      initialMapId,
      this.botConfig,
    );

    this.loadMap(initialMapId, initialMap, false);

    window.addEventListener('keydown', this.handleSandboxHotkey);
    window.addEventListener('keyup', this.handleSandboxKeyup);
    document.addEventListener('pointerlockchange', this.handlePointerLockCleanup);
    this.menu.syncAll();
  }

  private handlePointerLockCleanup = (): void => {
    if (document.pointerLockElement !== this.canvas && this.buyMenu.isOpen()) {
      this.buyMenu.close();
    }
  };

  // ---------------------------------------------------------------------------
  // CS 1.6 VGUI Buy Menu ([B]), Economy Purchases & Medieval Mode ([F4])
  // ---------------------------------------------------------------------------

  private toggleBuyMenu(): void {
    if (this.physics.getVitals().dead || this.drivingVehicleId) return;
    if (this.buyMenu.isOpen()) {
      this.buyMenu.close();
      return;
    }

    const econ = this.economy.getSnapshot(0);
    if (!this.weapons.isMedievalMode()) {
      const check = this.economy.canActorBuy(0, this.matchActive);
      if (!check.allowed) {
        this.audio.playDryFire();
        this.hud.showToast(
          check.reason ?? 'CANNOT OPEN BUY MENU HERE',
          'rgba(239, 68, 68, 0.88)',
        );
        return;
      }
    }

    this.buyMenu.openMenu(this.playerTeam, econ, this.weapons.isMedievalMode());
    this.audio.playWeaponSwitch();
  }

  private toggleMedievalMode(): void {
    if (this.drivingVehicleId) {
      this.exitVehicle(false);
    }
    this.setGravityGunMode(false);
    this.buyMenu.close();
    this.weapons.setMedievalMode(!this.weapons.isMedievalMode());
    this.audio.playWarHorn();
  }

  private handleBuyWeapon(weaponId: WeaponId): void {
    if (this.physics.getVitals().dead) return;
    this.setGravityGunMode(false);

    if (this.weapons.isMedievalMode()) {
      this.weapons.grantWeapon(weaponId, true);
      return;
    }

    const check = this.economy.canActorBuy(0, this.matchActive);
    if (!check.allowed) {
      this.audio.playDryFire();
      this.hud.showToast(check.reason ?? 'OUTSIDE BUY ZONE / TIME EXPIRED', 'rgba(239,68,68,0.88)');
      return;
    }

    const spec = getWeaponSpec(weaponId);
    if (spec.teamOnly !== undefined && spec.teamOnly !== this.playerTeam) {
      this.audio.playDryFire();
      this.hud.showToast(
        spec.teamOnly === TeamId.CT ? 'COUNTER-TERRORIST WEAPON ONLY' : 'TERRORIST WEAPON ONLY',
        'rgba(239, 68, 68, 0.88)',
      );
      return;
    }

    if (this.economy.getCash(0) < spec.price) {
      this.audio.playDryFire();
      this.hud.showToast(`INSUFFICIENT FUNDS (NEED $${spec.price})`, 'rgba(239, 68, 68, 0.88)');
      return;
    }

    if (this.weapons.grantWeapon(weaponId, true)) {
      this.economy.spendCash(0, spec.price);
      this.audio.playCashRegister();
    }
  }

  private handleBuyEquipment(item: EquipmentBuyItem): void {
    if (this.physics.getVitals().dead) return;
    if (this.weapons.isMedievalMode()) {
      this.hud.showToast('EQUIPMENT BANNED IN MEDIEVAL MODE', 'rgba(239,68,68,0.88)');
      return;
    }

    const check = this.economy.canActorBuy(0, this.matchActive);
    if (!check.allowed) {
      this.audio.playDryFire();
      this.hud.showToast(check.reason ?? 'OUTSIDE BUY ZONE / TIME EXPIRED', 'rgba(239,68,68,0.88)');
      return;
    }

    if (item === 'kevlar') {
      const res = this.economy.buyKevlar(0);
      this.hud.showToast(res.message, res.ok ? 'rgba(52, 211, 153, 0.9)' : 'rgba(239, 68, 68, 0.88)');
      if (res.ok) this.audio.playCashRegister();
      else this.audio.playDryFire();
      return;
    }

    if (item === 'kevlar_helmet') {
      const res = this.economy.buyKevlarAndHelmet(0);
      this.hud.showToast(res.message, res.ok ? 'rgba(52, 211, 153, 0.9)' : 'rgba(239, 68, 68, 0.88)');
      if (res.ok) this.audio.playCashRegister();
      else this.audio.playDryFire();
      return;
    }

    if (item === 'defuse_kit') {
      const res = this.economy.buyDefuseKit(0);
      this.hud.showToast(res.message, res.ok ? 'rgba(56, 189, 248, 0.9)' : 'rgba(239, 68, 68, 0.88)');
      if (res.ok) this.audio.playCashRegister();
      else this.audio.playDryFire();
      return;
    }

    if (item === 'hegrenade') {
      if (this.economy.getCash(0) < PRICE_HE_GRENADE) {
        this.audio.playDryFire();
        this.hud.showToast(
          `INSUFFICIENT FUNDS (NEED $${PRICE_HE_GRENADE})`,
          'rgba(239, 68, 68, 0.88)',
        );
        return;
      }
      if (this.weapons.addPurchasedGrenade()) {
        this.economy.spendCash(0, PRICE_HE_GRENADE);
        this.audio.playCashRegister();
        this.hud.showToast(
          `PURCHASED HE GRENADE (-$${PRICE_HE_GRENADE} • ${this.weapons.getGrenadeCount()} CARRIED)`,
          'rgba(52, 211, 153, 0.9)',
        );
      } else {
        this.audio.playDryFire();
      }
    }
  }

  private handleBotConfigChange(config: BotMatchConfig): void {
    const prev = this.botConfig;
    const rosterChanged =
      config.enabled !== prev.enabled ||
      config.ctCount !== prev.ctCount ||
      config.tCount !== prev.tCount;

    this.botConfig = { ...config };
    this.matchActive = config.enabled;
    this.bots?.setAccuracy(config.accuracyPct);

    if (!this.matchManager || !this.physics) return;

    if (rosterChanged) {
      this.roundRestartAtTick = 0;
      this.roundTimerSec = 115;
      this.roundPhase = 'LIVE';
      this.actorKills.fill(0);
      this.actorDeaths.fill(0);
      this.physics.restoreVitals();
      this.buyMenu.close();

      const pSpawn = this.matchManager.configure(
        {
          tSpawns: this.currentMapData.tSpawns,
          ctSpawns: this.currentMapData.ctSpawns,
          fallbackSpawn: this.currentMapData.spawn,
        },
        this.playerTeam,
        this.botConfig,
      );
      this.weapons?.resetLoadout({
        team: this.playerTeam,
        matchActive: this.matchActive,
        preserveSurvived: false,
      });
      this.input.resetView(pSpawn.yaw, pSpawn.pitch);
      this.renderer?.syncActors(this.abi, 0, this.physics.solidTeammates);
      this.nameplates?.sync(this.abi, this.actorNames, 0);
    }
  }

  public loadMap(mapId: MapId, prebuilt?: MapBuildResult, announce = true): void {
    const def = getMapById(mapId);
    const mapData = (prebuilt ?? def.build()) as ExtendedMapBuildResult;

    this.currentMapId = mapId;
    this.currentMapData = mapData;
    this.createInitialRigidBodies = mapData.createRigidBodies;

    this.activeCheckpoint = null;
    this.customCheckpoint = null;
    this.visitedCheckpoints.clear();
    this.spawnedPropCount = 0;
    this.drivingVehicleId = null;
    this.prevChassisYaw = null;
    this.gravityGunActive = false;
    this.roundRestartAtTick = 0;
    this.tScore = 0;
    this.ctScore = 0;
    this.roundNumber = 1;
    this.roundTimerSec = 115;
    this.roundPhase = 'LIVE';
    this.matchActive = this.botConfig.enabled;
    this.actorKills.fill(0);
    this.actorDeaths.fill(0);
    this.runTracker.reset();
    this.buyMenu.close();

    this.economy.configureBuyZones(
      mapData.triggers,
      mapData.ctSpawns,
      mapData.tSpawns,
      mapData.spawn,
    );

    this.nameplates?.dispose();
    this.nameplates = null;
    this.renderer?.dispose();

    this.renderer = new WorldRenderer(
      this.canvas,
      mapData.brushes,
      mapData.triggers,
      mapData.signs,
      this.viewmodel.root,
    );
    this.renderer.baseFov = this.currentBaseFov;
    this.renderer.setDebugVisible(this.currentDebugVisible);
    this.renderer.resetVehicleChaseCamera();
    this.nameplates = new TeammateNameplates(this.renderer.scene);

    this.physics = new GoldSrcPhysicsEngine(
      this.abi,
      mapData.brushes,
      mapData.triggers,
      mapData.spawn,
      {
        onLand: (impact) => this.audio.playLand(impact),
        onJump: () => this.audio.playJump(),
        onBoost: () => {
          this.audio.playBoost();
          this.hud.flashScreen('rgba(34, 211, 238, 0.35)');
        },
        onExplosion: (_triggerId, origin, radius) => {
          this.audio.playExplosion(origin, radius);
          this.renderer.spawnExplosionEffect(origin, radius);
          this.hud.flashScreen('rgba(249, 115, 22, 0.42)');
        },
        onRigidBodyHit: (_bodyId, impulseMag, pos, kind) => {
          if (kind === 'grenade') {
            if (impulseMag > 140) {
              this.audio.playRigidBodyClatter(pos, impulseMag * 2.2, 'weapon');
            }
            return;
          }
          if (impulseMag > 650) {
            this.audio.playRigidBodyClatter(pos, impulseMag, kind);
          }
        },
        onRigidBodyDestroyed: (body, hitPoint) => {
          const isTarget = body.kind === 'target';
          this.renderer.spawnImpactEffect(hitPoint, { x: 0, y: 0, z: 1 }, isTarget ? 'blood' : 'prop');
          this.audio.playImpact(hitPoint, isTarget ? 'blood' : 'prop', 3200);
          if (isTarget) {
            this.hud.showToast(
              `TARGET ELIMINATED (${body.bloodLostMl ?? 0} mL BLOOD LOST)`,
              'rgba(239, 68, 68, 0.85)',
            );
          } else {
            this.hud.showToast('CRATE DESTROYED', 'rgba(251, 191, 36, 0.8)');
          }
        },
        onJointBroken: (jointId, pos) => {
          this.renderer.spawnImpactEffect(pos, { x: 0, y: 0, z: 1 }, 'prop');
          this.audio.playImpact(pos, 'prop', 2400);
          this.hud.showToast(`JOINT SEVERED: ${jointId.toUpperCase()}`, 'rgba(248, 113, 113, 0.8)');
        },
        onGravityGunGrab: (bodyId) => {
          this.audio.playWeaponSwitch();
          this.hud.showToast(`PID LOCK: ${bodyId.toUpperCase()}`, 'rgba(34, 211, 238, 0.72)');
        },
        onGravityGunRelease: (bodyId, punted) => {
          if (punted) {
            this.audio.playBoost();
            this.hud.showToast(`PUNTED: ${bodyId.toUpperCase()}`, 'rgba(251, 191, 36, 0.75)');
          }
        },
        onActorExplosionKill: (killerId, victimId, sourceId) => {
          const isC4 = sourceId === 'c4_detonation';
          const reward = isC4 ? 0 : 300;
          if (reward > 0) this.economy.awardKill(killerId, reward);
          this.matchManager.awardFrag(killerId);
          this.recordKill(killerId, victimId, isC4 ? 'C4 EXPLOSIVE' : 'HE GRENADE', false);
          if (killerId === 0 && !isC4) {
            this.combatHud.triggerHitMarker(true, true);
            this.hud.showToast(
              `ELIMINATED ${this.getActorName(victimId)} [HE GRENADE]  (+$${reward})`,
              'rgba(249, 115, 22, 0.95)',
            );
          }
        },
        onPlayerDamage: (amount, source, bloodLostMl) => {
          this.audio.playPlayerHurt(amount);
          this.hud.flashScreen('rgba(220, 38, 38, 0.48)');
          this.hud.showToast(
            `-${amount} HP  •  -${bloodLostMl} mL BLOOD (${source.toUpperCase()})`,
            'rgba(239, 68, 68, 0.85)',
          );
        },
        onPlayerDeath: (source) => {
          this.buyMenu.close();
          if (this.drivingVehicleId) {
            this.exitVehicle(false);
          } else {
            this.physics.setDrivenVehicle(null);
          }
          this.audio.playPlayerDeath();
          this.hud.flashScreen('rgba(153, 27, 27, 0.72)');
          this.hud.showToast(
            `KILLED BY ${source.toUpperCase()} — PRESS R TO RESPAWN`,
            'rgba(220, 38, 38, 0.92)',
          );
        },
        onCheckpoint: (cp) => {
          if (this.visitedCheckpoints.has(cp.index)) return;
          this.visitedCheckpoints.add(cp.index);
          this.activeCheckpoint = cp;

          const split = this.runTracker.recordCheckpoint(cp.index, cp.label, this.abi.i32[I32.TICK]);
          const deltaStr =
            split.deltaSec !== null ? `  [${RunTracker.formatDelta(split.deltaSec)}]` : '';
          const goldStr = split.isNewBestSegment ? ' ★ GOLD SEG!' : '';
          const toastColor =
            split.deltaSec !== null && split.deltaSec <= 0
              ? 'rgba(52, 211, 153, 0.8)'
              : 'rgba(168, 85, 247, 0.8)';

          this.audio.playStartBeep();
          this.hud.flashScreen('rgba(168, 85, 247, 0.25)');
          this.hud.showToast(
            `${cp.label}  •  ${RunTracker.formatTime(split.elapsedSec)}${deltaStr}${goldStr}  (Checkpoint Saved)`,
            toastColor,
          );
        },
        onTeleport: (isFail) => {
          if (isFail) {
            if (this.drivingVehicleId) {
              this.exitVehicle(false);
            } else {
              this.physics.setDrivenVehicle(null);
            }
            this.audio.playTeleport();
            this.hud.flashScreen('rgba(251, 113, 133, 0.42)');

            if (this.activeCheckpoint) {
              this.runTracker.invalidateRankedRun();
              this.physics.teleportToCheckpoint(this.activeCheckpoint);
              this.input.resetView(this.activeCheckpoint.yaw, this.activeCheckpoint.pitch);
              this.hud.showToast(
                `FAIL ZONE — RESPAWNED AT ${this.activeCheckpoint.label}  (Shift+R: Full Reset)`,
                'rgba(168, 85, 247, 0.8)',
              );
              return;
            }

            this.runTracker.reset();
            this.input.resetView(this.currentMapData.spawn.yaw, this.currentMapData.spawn.pitch);
            this.hud.showToast('FAIL ZONE — TELEPORTED TO SPAWN', 'rgba(251,113,133,0.65)');
          } else {
            this.runTracker.reset();
          }
        },
        onStartRun: () => {
          if (this.runTracker.state !== 'RUNNING') {
            this.visitedCheckpoints.clear();
            this.activeCheckpoint = null;
            this.runTracker.start(this.abi.i32[I32.TICK]);
            this.audio.playStartBeep();
            this.hud.showToast('RUN STARTED — GO!', 'rgba(52,211,153,0.6)');
          }
        },
        onFinishRun: () => {
          const result = this.runTracker.finish(this.abi.i32[I32.TICK]);
          if (!result) return;
          this.audio.playFinishChime();
          this.hud.flashScreen('rgba(16, 185, 129, 0.42)');

          const deltaStr =
            result.deltaSec !== null ? `  [${RunTracker.formatDelta(result.deltaSec)}]` : '';
          const pbNote = result.isNewPb
            ? ' ★ NEW PERSONAL BEST!'
            : !result.isRanked
              ? ' (CHECKPOINT RUN)'
              : '';
          this.hud.showToast(
            `FINISHED IN ${RunTracker.formatTime(result.finishSec)}${deltaStr}${pbNote}  (Backspace for Full Reset)`,
            'rgba(16,185,129,0.75)',
          );
        },
      },
      this.createInitialRigidBodies(),
    );

    this.registerMapSubsystems(mapData);

    // Initialize PODBot / ZBot AI controller
    this.bots = new BotController(this.abi, this.physics, {
      onBotFired: (ev) => {
        const tracerColor = ev.slot === 1 ? 0xfef08a : 0xfde047;
        this.renderer.spawnBulletTracer(ev.origin, ev.hitPoint, tracerColor);

        const impactMat = ev.hitActorId !== undefined ? 'blood' : 'world';
        this.renderer.spawnImpactEffect(ev.hitPoint, { x: 0, y: 0, z: 1 }, impactMat);
        this.audio.playImpact(ev.hitPoint, impactMat, ev.slot === 1 ? 2600 : 1100);

        if (ev.killed) {
          const botReward = ev.slot === 3 ? 1500 : 300;
          this.economy.awardKill(ev.shooterId, botReward);
          this.matchManager.awardFrag(ev.shooterId);
          if (ev.hitActorId !== undefined) {
            const wpnName = ev.slot === 1 ? 'SCOUT' : ev.slot === 3 ? 'KNIFE' : 'USP .45';
            this.recordKill(ev.shooterId, ev.hitActorId, wpnName, ev.hitGroup === HitGroup.HEAD);
          }
          if (ev.hitActorId === 0) {
            this.hud.showToast(
              ev.hitGroup === HitGroup.HEAD
                ? `ELIMINATED BY ${this.getActorName(ev.shooterId)} [HEADSHOT]`
                : `ELIMINATED BY ${this.getActorName(ev.shooterId)}`,
              'rgba(220, 38, 38, 0.92)',
            );
          }
        }
      },
      onObjectiveComplete: (actorId, team) => {
        const label = team === TeamId.T ? 'C4 PLANTED BY TERRORISTS' : 'BOMB DEFUSED BY CT';
        this.audio.playStartBeep();
        this.hud.showToast(`${label} (${this.getActorName(actorId)})`, 'rgba(251, 191, 36, 0.9)');
      },
    });
    this.bots.setNavGraph(mapData.navGraph ?? this.buildFallbackNavGraph(mapData.spawn));
    this.bots.setAccuracy(this.botConfig.accuracyPct);

    // Initialize T vs. CT round & CS 1.6 economy match manager
    this.matchManager = new TeamMatchManager(
      this.abi,
      this.physics,
      this.bots,
      {
        tSpawns: mapData.tSpawns,
        ctSpawns: mapData.ctSpawns,
        fallbackSpawn: mapData.spawn,
      },
      this.economy,
    );
    this.matchManager.resetScores();

    this.weapons = new WeaponSystem(
      this.abi,
      this.physics,
      this.audio,
      this.viewmodel,
      this.renderer,
      this.input,
      {
        onToast: (msg, color) => this.hud.showToast(msg, color),
        onHitMarker: (isBlood, isKill) => this.combatHud.triggerHitMarker(isBlood, isKill),
        onActiveSlotChanged: (slot) => {
          this.viewmodel.root.visible = !this.drivingVehicleId;
          if (!this.gravityGunActive) {
            this.hud.setActiveWeaponSlot(slot as WeaponSlot);
          }
        },
        onPlayerFired: (origin, soundRadiusHu) => {
          this.bots.notifySoundEvent(0, origin, soundRadiusHu, this.abi.i32[I32.TICK]);
        },
        onActorKilled: (victimId, hitGroup, weaponId) => {
          const spec = getWeaponSpec(weaponId);
          const reward = spec.killReward;
          this.economy.awardKill(0, reward);
          this.matchManager.awardFrag(0);
          this.recordKill(0, victimId, spec.shortName, hitGroup === HitGroup.HEAD);
          const hsTag = hitGroup === HitGroup.HEAD ? ' ★ HEADSHOT' : '';
          this.hud.showToast(
            `ELIMINATED ${this.getActorName(victimId)}${hsTag}  (+$${reward})`,
            hitGroup === HitGroup.HEAD ? 'rgba(239, 68, 68, 0.95)' : 'rgba(52, 211, 153, 0.85)',
          );
        },
        onC4Planted: (pos) => {
          this.bots.notifySoundEvent(0, pos, 2800, this.abi.i32[I32.TICK]);
        },
        onC4Defused: () => {
          if (this.roundPhase === 'LIVE' && this.roundRestartAtTick === 0) {
            this.finishRound(TeamId.CT, true, 'BOMB HAS BEEN DEFUSED — COUNTER-TERRORISTS WIN');
          }
        },
        onC4Detonated: () => {
          if (this.roundPhase === 'LIVE' && this.roundRestartAtTick === 0) {
            this.finishRound(TeamId.T, true, 'TARGET BOMBED — TERRORISTS WIN');
          }
        },
        hasDefuseKit: () => this.economy.hasDefuseKit(0),
      },
    );

    this.physics.teleportToSpawn(false);
    const pSpawn = this.matchManager.configure(
      {
        tSpawns: mapData.tSpawns,
        ctSpawns: mapData.ctSpawns,
        fallbackSpawn: mapData.spawn,
      },
      this.playerTeam,
      this.botConfig,
    );
    this.weapons.resetLoadout({
      team: this.playerTeam,
      matchActive: this.matchActive,
      preserveSurvived: false,
    });
    this.input.resetView(pSpawn.yaw, pSpawn.pitch);
    this.menu.setSelectedMap(mapId);

    if (announce) {
      const teamLabel = this.playerTeam === TeamId.CT ? 'CT' : 'T';
      const botSummary = this.botConfig.enabled
        ? `TEAM ${teamLabel} (${this.botConfig.ctCount} CT vs ${this.botConfig.tCount} T)  •  [B] BUY MENU  •  [F4] MEDIEVAL  •  [M] SWAP TEAM`
        : 'SOLO MODE  •  [B] BUY ARSENAL  •  [F4] MEDIEVAL MODE';
      this.hud.showToast(`LOADED ${def.name.toUpperCase()}  •  ${botSummary}`, 'rgba(56,189,248,0.85)');
    }
  }

  private getActorName(actorId: number): string {
    return this.actorNames[actorId] ?? `BOT #${actorId}`;
  }

  private recordKill(
    killerId: number,
    victimId: number,
    weapon: string,
    headshot: boolean,
  ): void {
    const i32 = this.abi.i32;
    if (killerId >= 0 && killerId < MAX_ACTORS && killerId !== victimId) {
      this.actorKills[killerId] += 1;
    }
    if (victimId >= 0 && victimId < MAX_ACTORS) {
      this.actorDeaths[victimId] += 1;
    }

    const killerTeam =
      killerId >= 0 && killerId < MAX_ACTORS
        ? (i32[ACTOR_I32_BASE_INDEX + killerId * ACTOR_I32_STRIDE + ActorI32.TEAM] as TeamId)
        : TeamId.SPEC;
    const victimTeam =
      victimId >= 0 && victimId < MAX_ACTORS
        ? (i32[ACTOR_I32_BASE_INDEX + victimId * ACTOR_I32_STRIDE + ActorI32.TEAM] as TeamId)
        : TeamId.SPEC;

    this.hud.pushKillFeed({
      killerName: this.getActorName(killerId),
      killerTeam,
      victimName: this.getActorName(victimId),
      victimTeam,
      weapon,
      headshot,
      isLocalInvolved: killerId === 0 || victimId === 0,
    });
  }

  private buildMatchHudState(): MatchHudState {
    const i32 = this.abi.i32;
    let tAlive = 0;
    let ctAlive = 0;
    const rows: ScoreboardRow[] = [];

    for (let id = 0; id < MAX_ACTORS; id++) {
      const idx = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (i32[idx + ActorI32.ACTIVE] !== 1) continue;

      const team = i32[idx + ActorI32.TEAM] as TeamId;
      const alive = i32[idx + ActorI32.ALIVE] === 1;
      if (alive && team === TeamId.T) tAlive++;
      else if (alive && team === TeamId.CT) ctAlive++;

      rows.push({
        actorId: id,
        name: this.getActorName(id),
        team,
        alive,
        hp: i32[idx + ActorI32.HP],
        kills: this.actorKills[id],
        deaths: this.actorDeaths[id],
        cash: i32[idx + ActorI32.CASH],
        isLocal: id === 0,
      });
    }

    return {
      active: this.matchActive,
      tScore: this.tScore,
      ctScore: this.ctScore,
      tAlive,
      ctAlive,
      roundNumber: this.roundNumber,
      roundTimerSec: this.weapons?.isC4Planted()
        ? Math.ceil(this.weapons.getHudSnapshot(performance.now() * 0.001).c4CountdownSec)
        : this.roundTimerSec,
      phase: this.roundPhase,
      rows,
    };
  }

  /**
   * Generates a lightweight 4-node perimeter patrol graph around the spawn deck
   * when a surf map does not define an explicit MapNavGraph.
   */
  private buildFallbackNavGraph(spawn: SpawnPoint): MapNavGraph {
    const waypoints: NavWaypoint[] = [
      {
        id: 0,
        x: spawn.x - 60,
        y: spawn.y - 80,
        z: spawn.z,
        radius: 44,
        flags: ['ct_spawn'],
        edges: [{ to: 1 }, { to: 3 }],
      },
      {
        id: 1,
        x: spawn.x + 180,
        y: spawn.y - 80,
        z: spawn.z,
        radius: 44,
        flags: ['t_spawn'],
        edges: [{ to: 0 }, { to: 2 }],
      },
      {
        id: 2,
        x: spawn.x + 180,
        y: spawn.y + 80,
        z: spawn.z,
        radius: 44,
        flags: ['t_spawn'],
        edges: [{ to: 1 }, { to: 3 }],
      },
      {
        id: 3,
        x: spawn.x - 60,
        y: spawn.y + 80,
        z: spawn.z,
        radius: 44,
        flags: ['ct_spawn'],
        edges: [{ to: 2 }, { to: 0 }],
      },
    ];
    return { waypoints };
  }

  private registerMapSubsystems(mapData: ExtendedMapBuildResult): void {
    const joints = mapData.createJoints?.() ?? [];
    for (let i = 0; i < joints.length; i++) this.physics.addJoint(joints[i]);

    const ropes = mapData.createRopes?.() ?? [];
    for (let i = 0; i < ropes.length; i++) this.physics.addRope(ropes[i]);

    const waters = mapData.createWaterVolumes?.() ?? [];
    for (let i = 0; i < waters.length; i++) this.physics.addWaterVolume(waters[i]);
    this.renderer.setWaterVolumes(this.physics.getWaterVolumes());

    const vehicles = mapData.createVehicles?.() ?? [];
    for (let i = 0; i < vehicles.length; i++) this.physics.addVehicle(vehicles[i]);

    const ladders = mapData.ladders ?? [];
    for (let i = 0; i < ladders.length; i++) this.physics.addLadder(ladders[i]);
    this.renderer.setLadders(ladders);
  }

  private resetSubsystemsAndProps(): void {
    if (this.drivingVehicleId) {
      this.exitVehicle(false);
    } else {
      this.physics.setDrivenVehicle(null);
    }
    this.physics.releaseHeldBody(0);

    const oldJointIds = this.physics.getJoints().map((j) => j.id);
    for (let i = 0; i < oldJointIds.length; i++) this.physics.removeJoint(oldJointIds[i]);

    const oldRopeIds = this.physics.getRopes().map((r) => r.id);
    for (let i = 0; i < oldRopeIds.length; i++) this.physics.removeRope(oldRopeIds[i]);

    const oldVehicleIds = this.physics.getVehicles().map((v) => v.id);
    for (let i = 0; i < oldVehicleIds.length; i++) this.physics.removeVehicle(oldVehicleIds[i]);

    this.physics.setRigidBodies(this.createInitialRigidBodies());

    const joints = this.currentMapData.createJoints?.() ?? [];
    for (let i = 0; i < joints.length; i++) this.physics.addJoint(joints[i]);

    const ropes = this.currentMapData.createRopes?.() ?? [];
    for (let i = 0; i < ropes.length; i++) this.physics.addRope(ropes[i]);

    const vehicles = this.currentMapData.createVehicles?.() ?? [];
    for (let i = 0; i < vehicles.length; i++) this.physics.addVehicle(vehicles[i]);
  }

  private fullReset(): void {
    this.activeCheckpoint = null;
    this.visitedCheckpoints.clear();
    this.roundRestartAtTick = 0;
    this.roundTimerSec = 115;
    this.roundPhase = 'LIVE';
    this.buyMenu.close();
    this.setGravityGunMode(false);
    this.economy.resetMatch();
    this.physics.restoreVitals();
    this.resetSubsystemsAndProps();
    this.physics.teleportToSpawn(false);
    const pSpawn = this.matchManager.startNewRound(this.abi.i32[I32.TICK], false);
    this.weapons.resetLoadout({
      team: this.playerTeam,
      matchActive: this.matchActive,
      preserveSurvived: false,
    });
    this.input.resetView(pSpawn.yaw, pSpawn.pitch);
    this.hud.showToast('FULL RUN, ECONOMY, BOTS & SUBSYSTEMS RESET', 'rgba(245,158,11,0.65)');
  }

  private finishRound(winner: TeamId, viaObjective: boolean, bannerText: string): void {
    this.roundPhase = 'ROUND_END';
    const snap = this.matchManager.forceRoundWin(winner, viaObjective);
    this.tScore = snap.tScore;
    this.ctScore = snap.ctScore;
    this.audio.playFinishChime();
    this.hud.showToast(
      `${bannerText}  •  CT ${snap.ctScore} : ${snap.tScore} T  (WIN +$${snap.winBonus} / LOSS +$${snap.lossBonus})`,
      winner === TeamId.CT ? 'rgba(56, 189, 248, 0.92)' : 'rgba(239, 68, 68, 0.92)',
    );
    this.roundRestartAtTick = this.abi.i32[I32.TICK] + 300;
  }

  // ---------------------------------------------------------------------------
  // Gravity Gun, Tactile Pickup & Vehicle Driving Actions
  // ---------------------------------------------------------------------------

  private setGravityGunMode(enabled: boolean): void {
    if (this.gravityGunActive === enabled) return;
    this.gravityGunActive = enabled;
    if (!enabled && this.physics.getGravityGunState().heldBodyId) {
      this.physics.releaseHeldBody(0);
    }

    this.viewmodel.root.visible = !this.drivingVehicleId;
    if (enabled) {
      this.renderer.setScopeZoom(0);
      this.viewmodel.setActiveWeapon('gravgun', 4);
      this.viewmodel.triggerDeploy();
      this.hud.setActiveWeaponSlot(4 as WeaponSlot);
      this.audio.playWeaponSwitch();
      this.hud.showToast('PHYS GUN (PID)  •  [RMB] GRAB/DROP  •  [LMB] PUNT', 'rgba(34,211,238,0.75)');
    } else {
      this.weapons.syncViewmodel();
      this.hud.setActiveWeaponSlot(this.weapons.getActiveSlot() as WeaponSlot);
    }
  }

  private handlePrimaryAction(): void {
    if (this.drivingVehicleId || this.buyMenu.isOpen()) return;

    const heldId = this.physics.getGravityGunState().heldBodyId;
    if (heldId) {
      const eye = this.physics.getPlayerEyePosition();
      const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
      const heldBody = this.physics.getRigidBodies().find((b) => b.id === heldId);
      const puntJ = Math.min(95000, Math.max(18000, (heldBody?.mass ?? 30) * 1150));
      this.physics.releaseHeldBody(puntJ, forward);
      this.renderer.spawnBulletTracer(
        eye,
        {
          x: eye.x + forward.x * 160,
          y: eye.y + forward.y * 160,
          z: eye.z + forward.z * 160,
        },
        0x22d3ee,
      );
      return;
    }

    if (this.gravityGunActive) {
      const eye = this.physics.getPlayerEyePosition();
      const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
      const hit = this.physics.traceRay(eye, forward, 420);
      if (hit.hit && hit.kind === 'rigidBody' && hit.body) {
        const puntJ = Math.min(85000, Math.max(16000, hit.body.mass * 950));
        this.physics.applyPointImpulse(hit.body, hit.point, forward, puntJ, 0);
        this.renderer.spawnBulletTracer(eye, hit.point, 0xfbbf24);
        this.renderer.spawnImpactEffect(hit.point, hit.normal, 'prop');
        this.audio.playBoost();
      }
      return;
    }

    this.weapons.handlePrimaryPress(performance.now() * 0.001);
  }

  private handleSecondaryAction(): void {
    if (this.drivingVehicleId || this.buyMenu.isOpen()) return;

    if (this.physics.getGravityGunState().heldBodyId) {
      this.physics.releaseHeldBody(0);
      return;
    }

    if (this.gravityGunActive) {
      const eye = this.physics.getPlayerEyePosition();
      const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
      const grabbed = this.physics.tryGrabRigidBody(eye, forward, 380, 260, 124);
      if (!grabbed) {
        this.hud.showToast('NO GRABBABLE PROP (MAX 260 kg)', 'rgba(148,163,184,0.65)');
      }
      return;
    }

    this.weapons.handleSecondaryPress(performance.now() * 0.001);
  }

  private handleUseAction(): void {
    // 1. Exit vehicle if currently driving
    if (this.drivingVehicleId) {
      this.exitVehicle(true);
      return;
    }

    // 2. Drop held prop if carrying one
    if (this.physics.getGravityGunState().heldBodyId) {
      this.physics.releaseHeldBody(0);
      return;
    }

    // 3. If C4 is planted and player is CT within 115u, WeaponSystem.update() handles hold-[E] defusal
    if (this.weapons.isC4Planted() && this.playerTeam === TeamId.CT) {
      const c4Body = this.physics.getRigidBodies().find((b) => b.id === 'planted_c4');
      if (c4Body) {
        const vf = this.abi.f32;
        const dist = Math.hypot(
          vf[F32.POS_X] - c4Body.pos.x,
          vf[F32.POS_Y] - c4Body.pos.y,
          vf[F32.POS_Z] - c4Body.pos.z,
        );
        if (dist <= 115) return;
      }
    }

    // 4. Enter nearby vehicle
    const nearVehicle = this.findNearbyVehicle(165);
    if (nearVehicle) {
      this.enterVehicle(nearVehicle.id);
      return;
    }

    // 5. Pick up looked-at weapon
    if (this.weapons.tryPickupLookedWeapon()) {
      return;
    }

    // 6. Tactile quick-pickup for nearby physics prop via Gravity Gun PID
    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const grabbed = this.physics.tryGrabRigidBody(eye, forward, 240, 260, 112);
    if (grabbed) return;

    this.hud.showToast('AIM AT A WEAPON, PROP, OR VEHICLE', 'rgba(148,163,184,0.65)');
  }

  private findNearbyVehicle(maxRange: number): SourceVehicle | null {
    const vehicles = this.physics.getVehicles();
    if (vehicles.length === 0) return null;

    const eye = this.physics.getPlayerEyePosition();
    const bodies = this.physics.getRigidBodies();
    let best: SourceVehicle | null = null;
    let bestDist = maxRange;

    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const chassis = bodies.find((b) => b.id === v.chassisId);
      if (!chassis) continue;
      const dist = Math.hypot(chassis.pos.x - eye.x, chassis.pos.y - eye.y, chassis.pos.z - eye.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = v;
      }
    }
    return best;
  }

  private enterVehicle(vehicleId: string): void {
    const veh = this.physics.getVehicles().find((v) => v.id === vehicleId);
    const chassis = veh
      ? this.physics.getRigidBodies().find((b) => b.id === veh.chassisId)
      : undefined;
    if (!veh || !chassis) return;

    this.buyMenu.close();
    this.physics.releaseHeldBody(0);
    this.renderer.setScopeZoom(0);
    this.renderer.resetVehicleChaseCamera();
    this.drivingVehicleId = vehicleId;
    this.physics.setDrivenVehicle(vehicleId);
    this.physics.setVehicleControls(vehicleId, 0, 0, 0);
    this.viewmodel.root.visible = false;

    const chassisYaw = getChassisYaw(chassis.quat, this.input.viewYaw);
    const initPitch = this.vehicleCameraMode === 'chase' ? -0.22 : -0.05;
    this.prevChassisYaw = chassisYaw;
    this.lastAppliedViewYaw = chassisYaw;
    this.lastAppliedViewPitch = initPitch;
    this.vehicleFreeLookUntil = 0;
    this.input.resetView(chassisYaw, initPitch);

    const vf = this.abi.f32;
    vf[F32.POS_X] = vf[F32.PREV_X] = f32(chassis.pos.x);
    vf[F32.POS_Y] = vf[F32.PREV_Y] = f32(chassis.pos.y);
    vf[F32.POS_Z] = vf[F32.PREV_Z] = f32(chassis.pos.z + 36);

    this.audio.playWeaponSwitch();
    this.hud.showToast(
      `DRIVING 4WD BUGGY (${this.vehicleCameraMode === 'chase' ? 'CHASE' : 'COCKPIT'})  •  [WASD] DRIVE  •  [C] CAM  •  [E] EXIT`,
      'rgba(251, 191, 36, 0.85)',
    );
  }

  private exitVehicle(announce = true): void {
    const vehicleId = this.drivingVehicleId ?? this.physics.getDrivenVehicleId();
    this.physics.setDrivenVehicle(null);
    this.drivingVehicleId = null;
    this.prevChassisYaw = null;
    this.renderer.resetVehicleChaseCamera();
    this.viewmodel.root.visible = true;
    if (this.gravityGunActive) {
      this.viewmodel.setActiveWeapon('gravgun', 4);
    } else {
      this.weapons.syncViewmodel();
    }

    if (!vehicleId) return;

    const veh = this.physics.getVehicles().find((v) => v.id === vehicleId);
    const chassis = veh
      ? this.physics.getRigidBodies().find((b) => b.id === veh.chassisId)
      : undefined;

    this.physics.setVehicleControls(vehicleId, 0, 0, 1);

    if (chassis) {
      const vf = this.abi.f32;
      vf[F32.POS_X] = f32(chassis.pos.x);
      vf[F32.POS_Y] = f32(chassis.pos.y + chassis.hy + 38);
      vf[F32.POS_Z] = f32(chassis.pos.z + 36);
      vf[F32.PREV_X] = vf[F32.POS_X];
      vf[F32.PREV_Y] = vf[F32.POS_Y];
      vf[F32.PREV_Z] = vf[F32.POS_Z];
      vf[F32.VEL_X] = f32(chassis.vel.x * 0.35);
      vf[F32.VEL_Y] = f32(chassis.vel.y * 0.35);
      vf[F32.VEL_Z] = f32(120);
    }

    if (announce) {
      this.audio.playWeaponSwitch();
      this.hud.showToast('EXITED VEHICLE', 'rgba(148,163,184,0.7)');
    }
  }

  private handleSandboxKeyup = (e: KeyboardEvent): void => {
    if (e.code === 'F3') {
      this.hud.setScoreboardVisible(false);
    }
  };

  private handleSandboxHotkey = (e: KeyboardEvent): void => {
    if (e.repeat) return;

    // Hold [F3] to display T vs. CT match scoreboard
    if (e.code === 'F3') {
      e.preventDefault();
      this.hud.setScoreboardVisible(true);
      return;
    }

    if (!this.input.isPointerLocked) return;

    if (this.drivingVehicleId && e.code === 'KeyC') {
      this.vehicleCameraMode = this.vehicleCameraMode === 'chase' ? 'first' : 'chase';
      this.renderer.resetVehicleChaseCamera();
      this.vehicleFreeLookUntil = 0;
      const targetPitch = this.vehicleCameraMode === 'chase' ? -0.22 : -0.05;
      this.input.resetView(this.input.viewYaw, targetPitch);
      this.lastAppliedViewYaw = this.input.viewYaw;
      this.lastAppliedViewPitch = targetPitch;
      this.audio.playWeaponSwitch();
      this.hud.showToast(
        this.vehicleCameraMode === 'chase'
          ? 'VEHICLE CAMERA: 3RD PERSON CHASE [C]'
          : 'VEHICLE CAMERA: COCKPIT [C]',
        'rgba(56, 189, 248, 0.82)',
      );
      return;
    }

    if (e.code === 'Digit4' && !this.buyMenu.isOpen()) {
      if (!this.drivingVehicleId) {
        this.setGravityGunMode(!this.gravityGunActive);
      }
      return;
    }

    // Classic CS 1.6 team-switch hotkey [M]
    if (e.code === 'KeyM') {
      this.buyMenu.close();
      this.playerTeam = this.playerTeam === TeamId.CT ? TeamId.T : TeamId.CT;
      this.roundRestartAtTick = 0;
      this.roundTimerSec = 115;
      this.roundPhase = 'LIVE';
      this.physics.restoreVitals();
      const pSpawn = this.matchManager.configure(
        {
          tSpawns: this.currentMapData.tSpawns,
          ctSpawns: this.currentMapData.ctSpawns,
          fallbackSpawn: this.currentMapData.spawn,
        },
        this.playerTeam,
        this.botConfig,
      );
      this.weapons.resetLoadout({
        team: this.playerTeam,
        matchActive: this.matchActive,
        preserveSurvived: false,
      });
      this.input.resetView(pSpawn.yaw, pSpawn.pitch);
      this.audio.playWeaponSwitch();
      this.hud.showToast(
        this.playerTeam === TeamId.CT
          ? 'JOINED COUNTER-TERRORISTS (SAS / GIGN)'
          : 'JOINED TERRORISTS (PHOENIX / LEET)',
        this.playerTeam === TeamId.CT ? 'rgba(56, 189, 248, 0.9)' : 'rgba(239, 68, 68, 0.9)',
      );
      return;
    }

    // Toggle mp_solid_teammates [N] (Boosting vs. Semiclip)
    if (e.code === 'KeyN') {
      this.physics.solidTeammates = !this.physics.solidTeammates;
      this.hud.showToast(
        this.physics.solidTeammates
          ? 'mp_solid_teammates 1 (BOOSTING ENABLED)'
          : 'mp_solid_teammates 0 (SEMICLIP ENABLED)',
        'rgba(251, 191, 36, 0.85)',
      );
      return;
    }

    // Shift+B respawns at stage checkpoint (plain B opens CS 1.6 VGUI Buy Menu in InputController)
    if (e.code === 'KeyB' && e.shiftKey) {
      if (!this.activeCheckpoint) {
        this.hud.showToast('NO STAGE CHECKPOINT REACHED YET', 'rgba(148,163,184,0.6)');
        return;
      }
      if (this.drivingVehicleId) this.exitVehicle(false);
      this.runTracker.invalidateRankedRun();
      this.physics.restoreVitals();
      this.physics.teleportToCheckpoint(this.activeCheckpoint);
      this.input.resetView(this.activeCheckpoint.yaw, this.activeCheckpoint.pitch);
      this.audio.playTeleport();
      this.hud.flashScreen('rgba(168, 85, 247, 0.32)');
      this.hud.showToast(
        `RESPAWNED AT ${this.activeCheckpoint.label} (Unranked)`,
        'rgba(168,85,247,0.75)',
      );
    } else if (e.code === 'KeyC') {
      this.customCheckpoint = this.physics.captureCheckpointState(99, 'PRACTICE SAVE');
      this.audio.playStartBeep();
      this.hud.showToast('PRACTICE CHECKPOINT SAVED (Press V to Load)', 'rgba(56,189,248,0.7)');
    } else if (e.code === 'KeyV') {
      if (!this.customCheckpoint) {
        this.hud.showToast('NO PRACTICE SAVE (Press C First)', 'rgba(148,163,184,0.6)');
        return;
      }
      if (this.drivingVehicleId) this.exitVehicle(false);
      this.runTracker.invalidateRankedRun();
      this.physics.restoreVitals();
      this.physics.teleportToCheckpoint(this.customCheckpoint);
      this.input.resetView(this.customCheckpoint.yaw, this.customCheckpoint.pitch);
      this.audio.playTeleport();
      this.hud.showToast('LOADED PRACTICE CHECKPOINT (Unranked)', 'rgba(56,189,248,0.7)');
    } else if (e.code === 'KeyT') {
      this.spawnCrateAhead();
    } else if (e.code === 'KeyF') {
      this.detonateBlastAhead();
    } else if (e.code === 'KeyX') {
      this.resetSubsystemsAndProps();
      this.hud.showToast('PROPS, RAGDOLLS, JOINTS & VEHICLES RESET', 'rgba(251,191,36,0.65)');
    }
  };

  private spawnCrateAhead(): void {
    const vf = this.abi.f32;
    const yaw = this.input.viewYaw;
    const pitch = this.input.viewPitch;
    const cosP = Math.cos(pitch);
    const dirX = cosP * Math.cos(yaw);
    const dirY = cosP * Math.sin(yaw);
    const dirZ = Math.sin(pitch);

    const spawnPos = {
      x: vf[F32.POS_X] + dirX * 96,
      y: vf[F32.POS_Y] + dirY * 96,
      z: vf[F32.POS_Z] + vf[F32.VIEW_OFS_Z] + dirZ * 96,
    };

    const throwSpeed = 420;
    const crate = createBoxRigidBody(
      `spawned_crate_${++this.spawnedPropCount}`,
      spawnPos,
      { x: 22, y: 22, z: 22 },
      34,
      {
        hp: 80,
        vel: {
          x: vf[F32.VEL_X] + dirX * throwSpeed,
          y: vf[F32.VEL_Y] + dirY * throwSpeed,
          z: vf[F32.VEL_Z] + dirZ * throwSpeed + 90,
        },
        restitution: 0.42,
      },
    );

    this.physics.addRigidBody(crate);
    this.audio.playWeaponSwitch();
  }

  private detonateBlastAhead(): void {
    const vf = this.abi.f32;
    const yaw = this.input.viewYaw;
    const pitch = this.input.viewPitch;
    const cosP = Math.cos(pitch);
    const dirX = cosP * Math.cos(yaw);
    const dirY = cosP * Math.sin(yaw);
    const dirZ = Math.sin(pitch);

    const origin = {
      x: vf[F32.POS_X] + dirX * 140,
      y: vf[F32.POS_Y] + dirY * 140,
      z: vf[F32.POS_Z] + vf[F32.VIEW_OFS_Z] + dirZ * 140,
    };

    this.physics.applyExplosionImpulse(origin, 72000, 620, 1.25, 'hotkey_blast');
  }

  private computeInteractPrompt(): InteractPrompt | null {
    if (this.drivingVehicleId) {
      return {
        key: 'E / C',
        label:
          this.vehicleCameraMode === 'chase'
            ? 'EXIT BUGGY • COCKPIT CAM'
            : 'EXIT BUGGY • CHASE CAM',
      };
    }

    if (this.physics.getGravityGunState().heldBodyId) {
      return null;
    }

    if (this.weapons.isC4Planted() && this.playerTeam === TeamId.CT) {
      const c4Body = this.physics.getRigidBodies().find((b) => b.id === 'planted_c4');
      if (c4Body) {
        const vf = this.abi.f32;
        const dist = Math.hypot(
          vf[F32.POS_X] - c4Body.pos.x,
          vf[F32.POS_Y] - c4Body.pos.y,
          vf[F32.POS_Z] - c4Body.pos.z,
        );
        if (dist <= 115) {
          const kitNote = this.economy.hasDefuseKit(0) ? '5s KIT' : '10s';
          return { key: 'HOLD E', label: `DEFUSE C4 (${kitNote})` };
        }
      }
    }

    if (this.physics.getActiveLadder()) {
      return { key: 'SPACE', label: 'JUMP OFF LADDER' };
    }

    const nearVeh = this.findNearbyVehicle(165);
    if (nearVeh) {
      return { key: 'E', label: 'ENTER 4WD BUGGY' };
    }

    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const nearWeapon = this.physics.findNearbyWeapon(135, eye, forward, 0.78, false);
    if (nearWeapon?.weaponData) {
      const wId =
        (nearWeapon.weaponData as { weaponId?: WeaponId }).weaponId ??
        (nearWeapon.weaponData.slot === 1 ? 'scout' : 'usp');
      const spec = getWeaponSpec(wId);
      return { key: 'E', label: `PICK UP ${spec.shortName}` };
    }

    const hit = this.physics.traceRay(eye, forward, this.gravityGunActive ? 380 : 240);
    if (hit.hit && hit.kind === 'rigidBody' && hit.body && hit.body.mass > 0 && hit.body.mass <= 260) {
      return {
        key: this.gravityGunActive ? 'RMB' : 'E',
        label: `GRAB ${hit.body.id.toUpperCase()} (${Math.round(hit.body.mass)} kg)`,
      };
    }

    return null;
  }

  private buildSubsystemTelemetry(): SubsystemTelemetry {
    const bodies = this.physics.getRigidBodies();
    const joints = this.physics.getJoints();
    const grav = this.physics.getGravityGunState();
    const heldBody = grav.heldBodyId ? bodies.find((b) => b.id === grav.heldBodyId) ?? null : null;
    const activeLad = this.physics.getActiveLadder();
    const activeVeh = this.drivingVehicleId
      ? this.physics.getVehicles().find((v) => v.id === this.drivingVehicleId) ?? null
      : null;
    const vehChassis = activeVeh ? bodies.find((b) => b.id === activeVeh.chassisId) ?? null : null;

    let activeBodies = 0;
    for (let i = 0; i < bodies.length; i++) {
      if (!bodies[i].sleeping) activeBodies++;
    }
    let intactJoints = 0;
    for (let i = 0; i < joints.length; i++) {
      if (!joints[i].broken) intactJoints++;
    }

    const vf = this.abi.f32;
    return {
      activeBodies,
      totalBodies: bodies.length,
      intactJoints,
      totalJoints: joints.length,
      waterSubmersion: this.physics.getPlayerWaterSubmersion(),
      heldProp: heldBody
        ? { id: heldBody.id, mass: heldBody.mass, holdDistance: grav.holdDistance }
        : null,
      ladder: activeLad
        ? {
            id: activeLad.id,
            posZ: vf[F32.POS_Z],
            velZ: vf[F32.VEL_Z],
            progressPct:
              ((vf[F32.POS_Z] - activeLad.minZ) / Math.max(1, activeLad.maxZ - activeLad.minZ)) *
              100,
          }
        : null,
      drivingVehicle:
        activeVeh && vehChassis
          ? {
              vehicle: activeVeh,
              speedUnits: Math.hypot(vehChassis.vel.x, vehChassis.vel.y, vehChassis.vel.z),
            }
          : null,
      interactPrompt: this.computeInteractPrompt(),
      vitals: this.physics.getVitals(),
    };
  }

  private stepPhysicsTick(): void {
    const { f32: vf, i32: vi } = this.abi;
    const keys = this.input.keys;
    const maxSpd = this.weapons.getMoveSpeed();

    let fmove = 0;
    let smove = 0;
    let buttons = 0;

    if (this.drivingVehicleId) {
      const throttle = (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
      const steer = (keys.a ? 1 : 0) - (keys.d ? 1 : 0);
      const handbrake = keys.jump ? 1 : 0;
      this.physics.setVehicleControls(this.drivingVehicleId, throttle, steer, handbrake);
      this.input.consumeScrollJump();
    } else {
      if (keys.w) fmove += maxSpd;
      if (keys.s) fmove -= maxSpd;
      if (keys.d) smove += maxSpd;
      if (keys.a) smove -= maxSpd;

      if (keys.jump || this.input.consumeScrollJump()) buttons |= IN_JUMP;
      if (keys.duck) buttons |= IN_DUCK;
      if (keys.attack1 && !this.buyMenu.isOpen()) buttons |= IN_ATTACK;
      if (keys.attack2 && !this.buyMenu.isOpen()) buttons |= IN_ATTACK2;
      if (keys.reload) buttons |= IN_RELOAD;
      if (keys.use) buttons |= IN_USE;
    }

    vf[F32.CMD_FMOVE] = f32(fmove);
    vf[F32.CMD_SMOVE] = f32(smove);
    vf[F32.CMD_YAW] = f32(this.input.viewYaw);
    vf[F32.CMD_PITCH] = f32(this.input.viewPitch);
    vf[F32.CMD_MAXSPEED] = maxSpd;
    vi[I32.BUTTONS] = buttons;

    const preXY = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    const tick = vi[I32.TICK];
    const hasBots =
      this.botConfig.enabled && (this.botConfig.ctCount > 0 || this.botConfig.tCount > 0);

    const t0 = performance.now();
    // 1. Write bot ActorInputCmds before stepping simulation
    if (hasBots) {
      this.bots.stepTick(tick);
    }
    // 2. Step Actor 0 + VPhysics subsystems
    this.physics.simulateTick();
    // 3. Step bot actors through GoldSrc CGameMovement + resolve solid PvP hulls / boosting
    if (hasBots) {
      this.physics.simulateAllBotsAndPvp();
    }
    const dtSim = performance.now() - t0;
    this.simMsAvg = this.simMsAvg * 0.92 + dtSim * 0.08;

    // 4. Advance round clock, buy-zone timer, and evaluate T vs. CT round status
    const nextTick = vi[I32.TICK];
    if (this.matchActive && this.roundPhase === 'LIVE') {
      this.economy.stepRoundTime(FIXED_DT);
      this.roundTimerSec = Math.max(0, this.roundTimerSec - FIXED_DT);

      if (this.roundTimerSec <= 0 && !this.weapons.isC4Planted() && this.roundRestartAtTick === 0) {
        this.finishRound(TeamId.CT, false, 'ROUND TIME EXPIRED — COUNTER-TERRORISTS WIN');
      }
    }

    if (this.roundRestartAtTick > 0) {
      if (nextTick >= this.roundRestartAtTick) {
        const playerSurvived =
          !this.physics.getVitals().dead &&
          vi[ACTOR_I32_BASE_INDEX + ActorI32.ALIVE] === 1;

        this.roundRestartAtTick = 0;
        this.roundNumber += 1;
        this.roundTimerSec = 115;
        this.roundPhase = 'LIVE';
        this.buyMenu.close();
        this.physics.restoreVitals();
        this.resetSubsystemsAndProps();
        const pSpawn = this.matchManager.startNewRound(nextTick, true);
        this.weapons.resetLoadout({
          team: this.playerTeam,
          matchActive: this.matchActive,
          preserveSurvived: true,
          playerAlive: playerSurvived,
        });
        this.input.resetView(pSpawn.yaw, pSpawn.pitch);
        this.hud.showToast(
          `ROUND ${this.roundNumber} LIVE — ${this.economy.buyTimeSec}s BUY WINDOW [B]`,
          'rgba(52, 211, 153, 0.85)',
        );
      }
    } else if (this.roundPhase === 'LIVE') {
      const { winner, snapshot } = this.matchManager.evaluateRound(
        nextTick,
        this.weapons.isC4Planted(),
      );
      this.tScore = snapshot.tScore;
      this.ctScore = snapshot.ctScore;
      if (winner !== null) {
        this.roundPhase = 'ROUND_END';
        const winText = winner === TeamId.CT ? 'COUNTER-TERRORISTS WIN' : 'TERRORISTS WIN';
        this.audio.playFinishChime();
        this.hud.showToast(
          `${winText}  •  CT ${snapshot.ctScore} : ${snapshot.tScore} T`,
          winner === TeamId.CT ? 'rgba(56, 189, 248, 0.92)' : 'rgba(239, 68, 68, 0.92)',
        );
        this.roundRestartAtTick = nextTick + 300;
      }
    }

    if (this.drivingVehicleId && !this.physics.getDrivenVehicleId()) {
      this.drivingVehicleId = null;
      this.prevChassisYaw = null;
      this.renderer.resetVehicleChaseCamera();
      this.viewmodel.root.visible = true;
      if (this.gravityGunActive) {
        this.viewmodel.setActiveWeapon('gravgun', 4);
      } else {
        this.weapons.syncViewmodel();
      }
    }

    const postXY = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    const airborne = (vi[I32.FLAGS] & FL_ONGROUND) === 0;
    const yawDelta = this.input.consumeTickYawDelta();
    this.strafeSync.recordTick(airborne, keys.a, keys.d, yawDelta, preXY, postXY);
    this.runTracker.tick(nextTick);
  }

  /**
   * Smoothly rotates view yaw with the buggy chassis + subtle apex look-in,
   * while yielding immediately whenever the player free-looks with the mouse.
   */
  private updateVehicleSteeringCamera(frameDt: number, nowSec: number): void {
    if (!this.drivingVehicleId) return;

    const veh = this.physics.getVehicles().find((v) => v.id === this.drivingVehicleId);
    const chassis = veh
      ? this.physics.getRigidBodies().find((b) => b.id === veh.chassisId)
      : undefined;
    if (!veh || !chassis) return;

    let yaw = this.input.viewYaw;
    let pitch = this.input.viewPitch;

    const mouseMoved =
      Math.abs(wrapAngleRad(yaw - this.lastAppliedViewYaw)) > 1e-4 ||
      Math.abs(pitch - this.lastAppliedViewPitch) > 1e-4;
    if (mouseMoved) {
      this.vehicleFreeLookUntil = nowSec + 1.15;
    }

    const chassisYaw = getChassisYaw(chassis.quat, this.prevChassisYaw ?? yaw);
    if (this.prevChassisYaw === null) {
      this.prevChassisYaw = chassisYaw;
    }

    const dChassisYaw = wrapAngleRad(chassisYaw - this.prevChassisYaw);
    this.prevChassisYaw = chassisYaw;
    const inheritScale = this.vehicleCameraMode === 'first' ? 1.0 : 0.85;
    yaw = wrapAngleRad(yaw + dChassisYaw * inheritScale);

    if (nowSec >= this.vehicleFreeLookUntil) {
      const fwdX = Math.cos(chassisYaw);
      const fwdY = Math.sin(chassisYaw);
      const fwdSpeed = chassis.vel.x * fwdX + chassis.vel.y * fwdY;
      const horizSpeed = Math.hypot(chassis.vel.x, chassis.vel.y);
      const activelyDriving =
        Math.abs(veh.throttle) > 0.05 || Math.abs(veh.steer) > 0.05 || horizSpeed > 25;

      if (activelyDriving) {
        const apexOffset = fwdSpeed >= -15 ? veh.steer * 0.14 : 0;
        const targetYaw = wrapAngleRad(chassisYaw + apexOffset);
        const speedFactor = Math.min(1.6, 0.55 + horizSpeed / 450);
        const baseRate = this.vehicleCameraMode === 'chase' ? 5.2 : 3.8;
        const alignRate = (fwdSpeed < -30 ? baseRate * 0.35 : baseRate) * speedFactor;
        const yawAlpha = 1 - Math.exp(-alignRate * frameDt);
        yaw = wrapAngleRad(yaw + wrapAngleRad(targetYaw - yaw) * yawAlpha);

        const targetPitch = this.vehicleCameraMode === 'chase' ? -0.22 : -0.05;
        const pitchAlpha = 1 - Math.exp(-3.2 * frameDt);
        pitch = pitch + (targetPitch - pitch) * pitchAlpha;
      }
    }

    const minPitch = this.vehicleCameraMode === 'chase' ? -0.68 : -1.45;
    const maxPitch = this.vehicleCameraMode === 'chase' ? 0.35 : 1.45;
    pitch = Math.max(minPitch, Math.min(maxPitch, pitch));

    this.input.resetView(yaw, pitch);
    this.lastAppliedViewYaw = yaw;
    this.lastAppliedViewPitch = pitch;
  }

  public start(): void {
    this.lastFrameTime = performance.now();
    requestAnimationFrame(this.frame);
  }

  private frame = (now: number): void => {
    requestAnimationFrame(this.frame);

    const frameDt = Math.min(0.05, (now - this.lastFrameTime) * 0.001);
    const nowSec = now * 0.001;
    this.lastFrameTime = now;
    this.idleClock += frameDt;

    const locked = this.input.isPointerLocked;
    if (locked) {
      this.accumulator += frameDt;
      let substeps = 0;
      while (this.accumulator >= FIXED_DT && substeps < 6) {
        this.stepPhysicsTick();
        this.accumulator -= FIXED_DT;
        substeps++;
      }
      if (substeps === 6) this.accumulator = 0;
      if (!this.drivingVehicleId && !this.gravityGunActive) {
        this.weapons.update(nowSec);
      }
    } else {
      this.accumulator = 0;
    }

    if (locked && this.drivingVehicleId) {
      this.updateVehicleSteeringCamera(frameDt, nowSec);
    }

    const alpha = locked ? this.accumulator / FIXED_DT : 1.0;
    const { f32: vf, i32: vi } = this.abi;

    const rx = vf[F32.PREV_X] + (vf[F32.POS_X] - vf[F32.PREV_X]) * alpha;
    const ry = vf[F32.PREV_Y] + (vf[F32.POS_Y] - vf[F32.PREV_Y]) * alpha;
    const rz = vf[F32.PREV_Z] + (vf[F32.POS_Z] - vf[F32.PREV_Z]) * alpha;
    const rEye = vf[F32.PREV_VIEW_OFS_Z] + (vf[F32.VIEW_OFS_Z] - vf[F32.PREV_VIEW_OFS_Z]) * alpha;

    const renderYaw = locked ? this.input.viewYaw : this.input.viewYaw + Math.sin(this.idleClock * 0.45) * 0.08;
    const renderPitch = locked ? this.input.viewPitch : this.input.viewPitch + Math.cos(this.idleClock * 0.35) * 0.025;

    const spdXY = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    const spd3D = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y], vf[F32.VEL_Z]);
    const grounded = (vi[I32.FLAGS] & FL_ONGROUND) !== 0;
    const ducking = (vi[I32.FLAGS] & FL_DUCKING) !== 0;

    const heldId = this.physics.getGravityGunState().heldBodyId;
    this.viewmodel.setGravityGunHolding(Boolean(heldId));

    this.input.decayVisuals(frameDt);
    this.viewmodel.update(
      frameDt,
      spdXY,
      grounded,
      this.input.keys.a,
      this.input.keys.d,
      this.input.vmSwayX,
      this.input.vmSwayY,
    );

    let camX = rx;
    let camY = ry;
    let camZ = rz + rEye;

    if (this.drivingVehicleId && this.vehicleCameraMode === 'chase') {
      const veh = this.physics.getVehicles().find((v) => v.id === this.drivingVehicleId);
      const pivot = { x: rx, y: ry, z: rz + 14 };
      const { forward } = computeAngleVectors(-renderPitch, renderYaw, 0);
      const desiredDist = 210 + Math.min(45, spdXY * 0.045);

      this.chaseRayIgnore.clear();
      if (veh) this.chaseRayIgnore.add(veh.chassisId);

      const wallHit = this.physics.traceRay(
        pivot,
        { x: -forward.x, y: -forward.y, z: -forward.z },
        desiredDist,
        this.chaseRayIgnore,
      );
      const clampedDist = wallHit.hit ? Math.max(54, wallHit.distance - 16) : desiredDist;

      const chasePos = this.renderer.resolveVehicleChaseCamera(frameDt, {
        pivotX: pivot.x,
        pivotY: pivot.y,
        pivotZ: pivot.z,
        forwardX: forward.x,
        forwardY: forward.y,
        forwardZ: forward.z,
        clampedDist,
        speedXY: spdXY,
      });
      camX = chasePos.x;
      camY = chasePos.y;
      camZ = chasePos.z;
    } else {
      this.renderer.resetVehicleChaseCamera();
    }

    const eyePos = { x: camX, y: camY, z: camZ };

    this.audio.updateListener({
      pos: eyePos,
      vel: { x: vf[F32.VEL_X], y: vf[F32.VEL_Y], z: vf[F32.VEL_Z] },
      yaw: renderYaw,
      pitch: renderPitch,
    });
    this.audio.updateContinuous(spd3D, vi[I32.MOVESTATE] === MoveState.SURF, !locked, vf[F32.SURF_NZ]);

    this.renderer.update(frameDt, camX, camY, camZ, renderYaw, renderPitch, spdXY);

    const subsystems = this.buildSubsystemTelemetry();
    const weaponSnap = this.weapons.getHudSnapshot(nowSec);
    const econSnap = this.economy.getSnapshot(0);

    if (this.buyMenu.isOpen()) {
      this.buyMenu.refresh(this.playerTeam, econSnap, this.weapons.isMedievalMode());
    }

    this.hud.update({
      now,
      spdXY,
      spd3D,
      velZ: vf[F32.VEL_Z],
      simMsAvg: this.simMsAvg,
      syncPct: this.strafeSync.getSyncPercent(),
      smoothYawVisual: this.input.smoothYawVisual,
      moveState: vi[I32.MOVESTATE],
      ducking,
      keys: this.input.keys,
      cvarLabel: `${this.currentMapId} | aa:${Math.round(vf[F32.CVAR_AIRACCEL])} mv:${Math.round(vf[F32.CVAR_MAXVEL])}`,
      subsystems,
      grenade: weaponSnap.grenade,
      match: this.buildMatchHudState(),
    });

    this.combatHud.update(frameDt, this.physics.getVitals(), weaponSnap);
    this.arsenalHud.update(
      econSnap,
      weaponSnap,
      this.gravityGunActive,
      this.weapons.getMoveSpeed(),
    );

    const bodies = this.physics.getRigidBodies();
    const heldBody = heldId ? bodies.find((b) => b.id === heldId) ?? null : null;

    this.renderer.syncSubsystems(
      bodies,
      this.physics.getRopes(),
      this.physics.getVehicles(),
      this.physics.getJoints(),
      heldBody ? eyePos : null,
      heldBody,
    );
    this.renderer.syncActors(this.abi, frameDt, this.physics.solidTeammates);
    this.nameplates?.sync(this.abi, this.actorNames, 0);
    this.renderer.render();
  };
}

;;//TeamMatchManager.ts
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


;;//WeaponSystem.ts  
// src/gameplay/WeaponSystem.ts
import { f32, FL_ONGROUND } from '../core/constants';
import {
  ACTOR_F32_BASE_INDEX,
  ACTOR_F32_STRIDE,
  ACTOR_I32_BASE_INDEX,
  ACTOR_I32_STRIDE,
  ActorF32,
  ActorI32,
  F32,
  HitGroup,
  I32,
  PhysicsMemoryAbi,
  TeamId,
} from '../core/memoryAbi';
import {
  computeAngleVectors,
  createBoxRigidBody,
  createWeaponRigidBody,
  GoldSrcPhysicsEngine,
  SourceRigidBody,
  Vec3,
  WeaponSlot,
} from '../physics/GoldSrcPhysicsEngine';
import { SurfAudioEngine } from '../audio/SurfAudioEngine';
import { ViewmodelRig } from '../render/ViewmodelRig';
import { WorldRenderer } from '../render/WorldRenderer';
import { InputController } from './InputController';
import { getWeaponSpec, WeaponId, WeaponSpec } from './WeaponCatalog';

const DEG2RAD = Math.PI / 180;
const C4_PLANT_DURATION_SEC = 3.0;
const C4_FUSE_DURATION_SEC = 45.0;
const C4_DEFUSE_NO_KIT_SEC = 10.0;
const C4_DEFUSE_WITH_KIT_SEC = 5.0;
const BOW_FULL_DRAW_SEC = 0.85;
const SHIELD_CHARGE_DURATION_SEC = 1.35;
const SHIELD_CHARGE_COOLDOWN_SEC = 5.5;
const BANNER_BUFF_DURATION_SEC = 10.0;
const BANNER_COOLDOWN_SEC = 14.0;

export interface GunSlotState {
  weaponId: WeaponId;
  owned: boolean;
  clip: number;
  clipMax: number;
  reserve: number;
  silenced?: boolean;
  burstMode?: boolean;
}

export interface GrenadeSlotState {
  owned: boolean;
  count: number;
  maxCount: number;
}

export interface WeaponHudSnapshot {
  activeSlot: WeaponSlot;
  activeWeaponId: WeaponId;
  activeWeaponName: string;
  /** Mapped to active primary slot (Slot 1) for HUD backward compatibility */
  scout: GunSlotState;
  /** Mapped to active secondary slot (Slot 2) for HUD backward compatibility */
  usp: GunSlotState;
  knifeOwned: boolean;
  meleeWeaponId: WeaponId;
  grenade: GrenadeSlotState;
  reloading: boolean;
  reloadProgress: number;
  scopeZoom: 0 | 1 | 2;
  burstMode: boolean;
  silenced: boolean;
  nearbyPickupLabel: string | null;
  c4Owned: boolean;
  c4PlantProgress: number;
  c4Planted: boolean;
  c4CountdownSec: number;
  c4DefuseProgress: number;
  medievalMode: boolean;
  bowCharge: number;
  shieldCharging: boolean;
  bannerRemainingSec: number;
}

export interface WeaponSystemCallbacks {
  onToast?: (msg: string, color: string) => void;
  onHitMarker?: (isBlood: boolean, isKill: boolean) => void;
  onActiveSlotChanged?: (slot: WeaponSlot) => void;
  onPlayerFired?: (origin: Vec3, soundRadiusHu: number) => void;
  onActorKilled?: (victimId: number, hitGroup: HitGroup, weaponId: WeaponId) => void;
  onC4Planted?: (pos: Vec3) => void;
  onC4Defused?: () => void;
  onC4Detonated?: (pos: Vec3) => void;
  hasDefuseKit?: () => boolean;
}

export interface ResetLoadoutOptions {
  team?: TeamId;
  matchActive?: boolean;
  preserveSurvived?: boolean;
  playerAlive?: boolean;
}

export class WeaponSystem {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly audio: SurfAudioEngine;
  private readonly viewmodel: ViewmodelRig;
  private readonly renderer: WorldRenderer;
  private readonly input: InputController;
  private readonly callbacks: WeaponSystemCallbacks;

  private activeSlot: WeaponSlot = 1;
  private lastSlot: WeaponSlot = 3;
  private scopeZoom: 0 | 1 | 2 = 0;
  private currentTeam: TeamId = TeamId.CT;
  private matchActive = true;
  private medievalMode = false;

  // Slot 1 (Primary firearm or Huntsman Longbow)
  private readonly primary: GunSlotState = {
    weaponId: 'scout',
    owned: true,
    clip: 10,
    clipMax: 10,
    reserve: 90,
    silenced: false,
    burstMode: false,
  };

  // Slot 2 (Secondary pistol or Chargin' Heater Shield)
  private readonly secondary: GunSlotState = {
    weaponId: 'usp',
    owned: true,
    clip: 12,
    clipMax: 12,
    reserve: 100,
    silenced: true,
    burstMode: false,
  };

  // Slot 3 (Knife or Highland Claymore)
  private meleeWeaponId: WeaponId = 'knife';

  // Slot 5 (HE Grenade — default 1 unless player buys more — or Warlord Rally Banner)
  private readonly grenade: GrenadeSlotState = {
    owned: true,
    count: 1,
    maxCount: 1,
  };

  // Slot 6 (C4 Explosive — Terrorists only)
  private c4Owned = false;
  private c4Planting = false;
  private c4PlantStartSec = 0;
  private c4PlantProgress = 0;
  private c4Planted = false;
  private c4WorldPos: Vec3 = { x: 0, y: 0, z: 0 };
  private c4DetonateAtSec = 0;
  private c4NextBeepAtSec = 0;
  private c4DefuseProgress = 0;
  private c4DefuseStartSec = 0;
  private c4Defusing = false;

  // Deterministic recoil spray & 3-round burst queues
  private sprayShotIndex = 0;
  private lastShotAtSec = 0;
  private burstShotsRemaining = 0;
  private nextBurstShotAtSec = 0;

  // Medieval Mode state (Longbow draw, Heater Shield charge, Warlord Banner aura)
  private bowDrawing = false;
  private bowDrawStartSec = 0;
  private bowCharge = 0;
  private shieldChargeEndSec = 0;
  private shieldNextChargeAtSec = 0;
  private shieldChargeSlammed = false;
  private bannerBuffEndSec = 0;
  private bannerNextReadyAtSec = 0;

  // Timing & world pickup tracking
  private nextPrimaryAt = 0;
  private nextSecondaryAt = 0;
  private reloadEndsAt = 0;
  private reloadDuration = 1.15;
  private reloadingSlot: 1 | 2 | 5 | null = null;
  private droppedCounter = 0;
  private grenadeCounter = 0;
  private nearbyWeapon: SourceRigidBody | null = null;
  private lastNowSec = 0;

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    audio: SurfAudioEngine,
    viewmodel: ViewmodelRig,
    renderer: WorldRenderer,
    input: InputController,
    callbacks: WeaponSystemCallbacks = {},
  ) {
    this.abi = abi;
    this.physics = physics;
    this.audio = audio;
    this.viewmodel = viewmodel;
    this.renderer = renderer;
    this.input = input;
    this.callbacks = callbacks;

    this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
    this.viewmodel.setM4Silenced(false);
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.selectSlot(1, true);
  }

  public getActiveSlot(): WeaponSlot {
    return this.activeSlot;
  }

  public getActiveWeaponId(): WeaponId {
    if (this.activeSlot === 1) return this.primary.weaponId;
    if (this.activeSlot === 2) return this.secondary.weaponId;
    if (this.activeSlot === 3) return this.meleeWeaponId;
    if (this.activeSlot === 5) return this.medievalMode ? 'banner' : 'hegrenade';
    return 'c4';
  }

  public isMedievalMode(): boolean {
    return this.medievalMode;
  }

  public isC4Planted(): boolean {
    return this.c4Planted;
  }

  public getGrenadeCount(): number {
    return this.grenade.count;
  }

  /** Re-sync viewmodel visibility/model after exiting Gravity Gun or vehicle */
  public syncViewmodel(): void {
    const id = this.getActiveWeaponId();
    this.viewmodel.setActiveWeapon(id, this.activeSlot);
    if (id === 'usp') this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
    if (id === 'm4a1') this.viewmodel.setM4Silenced(Boolean(this.primary.silenced));
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.viewmodel.setC4Owned(this.c4Owned);
    this.viewmodel.setScoped(this.scopeZoom > 0);
  }

  /** Enforce authentic CS 1.6 maxspeed caps per equipped item + Medieval buffs */
  public getMoveSpeed(): number {
    const nowSec = this.lastNowSec;
    const id = this.getActiveWeaponId();
    const spec = getWeaponSpec(id);

    let speed = spec.maxSpeed;
    if (id === 'scout') {
      if (this.scopeZoom > 0) {
        speed = spec.altMaxSpeed ?? 220;
      } else {
        speed = this.abi.i32[I32.LEGACY_SCOUT] === 1 ? 260 : 250;
      }
    } else if (id === 'awp' && this.scopeZoom > 0) {
      speed = spec.altMaxSpeed ?? 150;
    } else if (id === 'famas' && this.primary.burstMode) {
      speed = spec.altMaxSpeed ?? 220;
    } else if (id === 'longbow' && this.bowDrawing) {
      speed = spec.altMaxSpeed ?? 160;
    } else if (id === 'shield' && nowSec < this.shieldChargeEndSec) {
      speed = spec.altMaxSpeed ?? 430;
    }

    // Warlord Rally Banner grants +15% movement speed aura
    if (nowSec < this.bannerBuffEndSec) {
      speed *= 1.15;
    }

    return f32(speed);
  }

  /** Toggle TF2-style Medieval Mode (bans firearms, explosives & C4; equips Bow, Shield, Claymore & Banner) */
  public setMedievalMode(enabled: boolean): void {
    if (this.medievalMode === enabled) return;
    this.medievalMode = enabled;
    this.clearPlantedC4();
    this.cancelReload();
    this.setScopeZoom(0);
    this.burstShotsRemaining = 0;
    this.bowDrawing = false;
    this.bowCharge = 0;
    this.shieldChargeEndSec = 0;
    this.bannerBuffEndSec = 0;
    this.viewmodel.setBowCharge(0);
    this.viewmodel.setBannerActive(false);

    if (enabled) {
      this.equipSpecToSlot('longbow', true);
      this.equipSpecToSlot('shield', true);
      this.meleeWeaponId = 'broadsword';
      this.grenade.owned = true;
      this.grenade.count = 1;
      this.grenade.maxCount = 1;
      this.c4Owned = false;
      this.viewmodel.setC4Owned(false);
      this.selectSlot(3, true);
      this.callbacks.onToast?.(
        'MEDIEVAL MODE ENABLED — FIREARMS & EXPLOSIVES BANNED! [1] BOW • [2] SHIELD • [3] CLAYMORE • [5] BANNER',
        'rgba(245, 158, 11, 0.92)',
      );
    } else {
      this.meleeWeaponId = 'knife';
      this.resetLoadout({
        team: this.currentTeam,
        matchActive: this.matchActive,
        preserveSurvived: false,
      });
      this.callbacks.onToast?.(
        'CS 1.6 ARSENAL RESTORED — PRESS [B] IN SPAWN BUY ZONE',
        'rgba(56, 189, 248, 0.88)',
      );
    }
  }

  public resetLoadout(opts: ResetLoadoutOptions = {}): void {
    if (opts.team !== undefined) this.currentTeam = opts.team;
    if (opts.matchActive !== undefined) this.matchActive = opts.matchActive;

    this.clearPlantedC4();
    this.cancelReload();
    this.setScopeZoom(0);
    this.sprayShotIndex = 0;
    this.burstShotsRemaining = 0;
    this.bowDrawing = false;
    this.bowCharge = 0;
    this.shieldChargeEndSec = 0;
    this.bannerBuffEndSec = 0;
    this.viewmodel.setBowCharge(0);
    this.viewmodel.setBannerActive(false);

    if (this.medievalMode) {
      this.equipSpecToSlot('longbow', true);
      this.equipSpecToSlot('shield', true);
      this.meleeWeaponId = 'broadsword';
      this.c4Owned = false;
      this.viewmodel.setC4Owned(false);
      this.selectSlot(3, true);
      return;
    }

    this.meleeWeaponId = 'knife';
    const keepGear = Boolean(opts.preserveSurvived && opts.playerAlive);

    if (!keepGear) {
      // Secondary default: USP .45 for CT, Glock-18 for Terrorist
      const defaultPistol: WeaponId = this.currentTeam === TeamId.T ? 'glock18' : 'usp';
      this.equipSpecToSlot(defaultPistol, false);

      // In solo surf sandbox, start with Steyr Scout; in CS 1.6 match, start pistol-round ($800)
      if (!this.matchActive) {
        this.equipSpecToSlot('scout', false);
      } else {
        this.primary.owned = false;
        this.primary.clip = 0;
        this.primary.reserve = 0;
      }

      // Authentic default: 1 HE Grenade unless player buys more
      this.grenade.owned = true;
      this.grenade.count = 1;
      this.grenade.maxCount = 1;
    } else {
      // Refill surviving weapons' magazines for new round
      if (this.primary.owned) {
        const ps = getWeaponSpec(this.primary.weaponId);
        this.primary.clip = ps.clipMax;
        this.primary.reserve = ps.reserveMax;
      }
      if (this.secondary.owned) {
        const ss = getWeaponSpec(this.secondary.weaponId);
        this.secondary.clip = ss.clipMax;
        this.secondary.reserve = ss.reserveMax;
      }
      if (this.grenade.count < 1) {
        this.grenade.count = 1;
        this.grenade.maxCount = Math.max(1, this.grenade.maxCount);
      }
    }

    // Slot 6 C4 for Terrorists
    this.c4Owned = this.currentTeam === TeamId.T;
    this.viewmodel.setC4Owned(this.c4Owned);
    this.viewmodel.setC4PlantProgress(0);
    this.viewmodel.setGrenadeCount(this.grenade.count);

    const startSlot: WeaponSlot = this.primary.owned ? 1 : 2;
    this.selectSlot(startSlot, true);
  }

  /** Grant a weapon from Buy Menu or Medieval Armory */
  public grantWeapon(weaponId: WeaponId, announce = true): boolean {
    const spec = getWeaponSpec(weaponId);

    if (this.medievalMode && !spec.isMedieval) {
      this.callbacks.onToast?.('FIREARMS & EXPLOSIVES ARE BANNED IN MEDIEVAL MODE', 'rgba(239,68,68,0.88)');
      return false;
    }
    if (!this.medievalMode && spec.isMedieval && weaponId !== 'knife') {
      this.callbacks.onToast?.('ENABLE MEDIEVAL MODE [F4] FOR MEDIEVAL GEAR', 'rgba(245,158,11,0.85)');
      return false;
    }

    if (weaponId === 'hegrenade') {
      return this.addPurchasedGrenade();
    }
    if (weaponId === 'broadsword' || weaponId === 'knife') {
      this.meleeWeaponId = weaponId;
      this.selectSlot(3, true);
      if (announce) {
        this.callbacks.onToast?.(`EQUIPPED ${spec.name.toUpperCase()}`, 'rgba(52,211,153,0.88)');
      }
      return true;
    }
    if (weaponId === 'banner') {
      this.grenade.owned = true;
      this.grenade.count = 1;
      this.selectSlot(5, true);
      if (announce) {
        this.callbacks.onToast?.('EQUIPPED WARLORD RALLY BANNER [5]', 'rgba(245,158,11,0.88)');
      }
      return true;
    }

    // Drop previous primary/secondary firearm onto ground if swapping in CS 1.6 mode
    if (!this.medievalMode && (spec.slot === 1 || spec.slot === 2)) {
      const targetGun = spec.slot === 1 ? this.primary : this.secondary;
      if (targetGun.owned && targetGun.weaponId !== weaponId) {
        const prevSlot = this.activeSlot;
        this.activeSlot = spec.slot;
        this.dropActiveWeapon(true);
        this.activeSlot = prevSlot;
      }
    }

    this.equipSpecToSlot(weaponId, true);
    this.selectSlot(spec.slot, true);
    this.audio.playWeaponPickup();

    if (announce) {
      this.callbacks.onToast?.(
        `EQUIPPED ${spec.name.toUpperCase()} (${spec.damage} DMG • ${spec.maxSpeed} u/s)`,
        'rgba(52, 211, 153, 0.9)',
      );
    }
    return true;
  }

  /** Add a bought HE Grenade (default carry is 1; buying stacks up to 5) */
  public addPurchasedGrenade(): boolean {
    if (this.medievalMode) {
      this.callbacks.onToast?.('EXPLOSIVES ARE BANNED IN MEDIEVAL MODE', 'rgba(239,68,68,0.85)');
      return false;
    }
    if (this.grenade.count >= 5) {
      this.callbacks.onToast?.('HE GRENADE CARRY LIMIT REACHED (5)', 'rgba(245,158,11,0.85)');
      return false;
    }
    this.grenade.owned = true;
    this.grenade.count += 1;
    this.grenade.maxCount = Math.max(this.grenade.maxCount, this.grenade.count);
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.audio.playWeaponPickup();
    return true;
  }

  private equipSpecToSlot(weaponId: WeaponId, resetMode = true): void {
    const spec = getWeaponSpec(weaponId);
    if (spec.slot === 1) {
      this.primary.weaponId = weaponId;
      this.primary.owned = true;
      this.primary.clip = spec.clipMax;
      this.primary.clipMax = spec.clipMax;
      this.primary.reserve = spec.reserveMax;
      if (resetMode) {
        this.primary.silenced = weaponId === 'm4a1';
        this.primary.burstMode = false;
      }
      if (weaponId === 'm4a1') {
        this.viewmodel.setM4Silenced(Boolean(this.primary.silenced));
      }
    } else if (spec.slot === 2) {
      this.secondary.weaponId = weaponId;
      this.secondary.owned = true;
      this.secondary.clip = spec.clipMax;
      this.secondary.clipMax = spec.clipMax;
      this.secondary.reserve = spec.reserveMax;
      if (resetMode) {
        this.secondary.silenced = weaponId === 'usp';
        this.secondary.burstMode = false;
      }
      if (weaponId === 'usp') {
        this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
      }
    }
  }

  public selectSlot(slot: number, silent = false): boolean {
    if (slot !== 1 && slot !== 2 && slot !== 3 && slot !== 5 && slot !== 6) return false;

    if (slot === 1 && !this.primary.owned) {
      if (!silent) {
        this.callbacks.onToast?.('NO PRIMARY WEAPON — PRESS [B] TO BUY', 'rgba(148,163,184,0.75)');
      }
      return false;
    }
    if (slot === 2 && !this.secondary.owned) {
      if (!silent) {
        this.callbacks.onToast?.('NO SECONDARY WEAPON — PRESS [B] TO BUY', 'rgba(148,163,184,0.75)');
      }
      return false;
    }
    if (slot === 5 && !this.medievalMode && this.grenade.count <= 0) {
      if (!silent) {
        this.callbacks.onToast?.('NO HE GRENADES — BUY IN [B] -> [6] EQUIPMENT', 'rgba(249,115,22,0.8)');
      }
      return false;
    }
    if (slot === 6) {
      if (this.medievalMode || !this.c4Owned) {
        if (!silent) {
          this.callbacks.onToast?.(
            this.medievalMode ? 'C4 BANNED IN MEDIEVAL MODE' : 'NO C4 EXPLOSIVE (TERRORISTS ONLY)',
            'rgba(148,163,184,0.75)',
          );
        }
        return false;
      }
    }

    if (slot === this.activeSlot && !silent) return true;

    if (this.activeSlot !== slot) {
      this.lastSlot = this.activeSlot;
    }

    this.cancelReload();
    this.setScopeZoom(0);
    this.c4Planting = false;
    this.c4PlantProgress = 0;
    this.viewmodel.setC4PlantProgress(0);
    this.bowDrawing = false;
    this.bowCharge = 0;
    this.viewmodel.setBowCharge(0);
    this.burstShotsRemaining = 0;
    this.sprayShotIndex = 0;

    this.activeSlot = slot;
    this.abi.i32[I32.WEAPON] = slot;
    this.abi.i32[ACTOR_I32_BASE_INDEX + ActorI32.ACTIVE_SLOT] = slot;

    const activeId = this.getActiveWeaponId();
    this.viewmodel.setActiveWeapon(activeId, slot);
    if (activeId === 'usp') this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
    if (activeId === 'm4a1') this.viewmodel.setM4Silenced(Boolean(this.primary.silenced));
    if (slot === 5 && !this.medievalMode) {
      this.viewmodel.setGrenadeCount(this.grenade.count);
      if (!silent) {
        this.callbacks.onToast?.(
          `HE GRENADE [5] (${this.grenade.count} LEFT)  •  [LMB] THROW  •  [RMB] LOB`,
          'rgba(249, 115, 22, 0.85)',
        );
      }
    } else if (slot === 6) {
      this.viewmodel.setC4Owned(this.c4Owned);
      if (!silent) {
        this.callbacks.onToast?.(
          'C4 EXPLOSIVE [6]  •  HOLD [LMB] WHILE STANDING TO PLANT (3.0s)',
          'rgba(239, 68, 68, 0.9)',
        );
      }
    }

    this.viewmodel.triggerDeploy();
    if (!silent) {
      this.audio.playWeaponSwitch();
    }
    this.callbacks.onActiveSlotChanged?.(slot);
    return true;
  }

  public quickSwitch(): void {
    if (this.selectSlot(this.lastSlot)) return;
    if (this.activeSlot !== 3) {
      this.selectSlot(3);
    } else if (this.primary.owned) {
      this.selectSlot(1);
    } else if (this.secondary.owned) {
      this.selectSlot(2);
    }
  }

  public handlePrimaryPress(nowSec: number): void {
    if (this.physics.getVitals().dead) return;
    if (nowSec < this.nextPrimaryAt) return;

    const id = this.getActiveWeaponId();

    // Medieval Mode active gear
    if (id === 'longbow') {
      this.startBowDraw(nowSec);
      return;
    }
    if (id === 'shield') {
      this.performShieldBash(nowSec);
      return;
    }
    if (id === 'banner') {
      this.activateWarBanner(nowSec);
      return;
    }

    // Slot 6: C4 plant begin
    if (id === 'c4') {
      this.tryStartC4Plant(nowSec);
      return;
    }

    // Slot 5: HE Grenade
    if (id === 'hegrenade') {
      this.throwGrenade(nowSec, false);
      return;
    }

    // Slot 3: Knife / Claymore
    if (this.activeSlot === 3) {
      this.performMeleeAttack(nowSec, false);
      return;
    }

    // Slot 1 / 2: Firearms
    this.fireActiveGun(nowSec, true);
  }

  public handlePrimaryRelease(nowSec: number): void {
    if (this.bowDrawing) {
      this.releaseBowArrow(nowSec);
    }
    if (this.c4Planting) {
      this.c4Planting = false;
      this.c4PlantProgress = 0;
      this.viewmodel.setC4PlantProgress(0);
    }
  }

  public handleSecondaryPress(nowSec: number): void {
    if (this.physics.getVitals().dead) return;
    if (nowSec < this.nextSecondaryAt) return;

    const id = this.getActiveWeaponId();
    const spec = getWeaponSpec(id);

    // Dual-stage sniper zoom (Scout & AWP)
    if (spec.hasScope) {
      const nextZoom: 0 | 1 | 2 = this.scopeZoom === 0 ? 1 : this.scopeZoom === 1 ? 2 : 0;
      this.setScopeZoom(nextZoom);
      this.audio.playScopeZoom();
      this.nextSecondaryAt = nowSec + 0.22;
      return;
    }

    // Detachable silencer toggle (M4A1 & USP .45)
    if (spec.hasSilencer) {
      this.cancelReload();
      const gun = this.activeSlot === 1 ? this.primary : this.secondary;
      gun.silenced = !gun.silenced;
      if (id === 'm4a1') this.viewmodel.setM4Silenced(gun.silenced);
      if (id === 'usp') this.viewmodel.setUspSilenced(gun.silenced);
      this.audio.playSilencerToggle(gun.silenced);
      const lockSec = id === 'm4a1' ? 0.55 : 0.45;
      this.nextSecondaryAt = nowSec + lockSec;
      this.nextPrimaryAt = Math.max(this.nextPrimaryAt, nowSec + lockSec);
      this.callbacks.onToast?.(
        `${spec.shortName} SILENCER ${gun.silenced ? 'ATTACHED' : 'REMOVED'}`,
        'rgba(148,163,184,0.85)',
      );
      return;
    }

    // 3-round burst-fire toggle (Glock-18 & FAMAS)
    if (spec.hasBurst) {
      const gun = this.activeSlot === 1 ? this.primary : this.secondary;
      gun.burstMode = !gun.burstMode;
      this.burstShotsRemaining = 0;
      this.audio.playWeaponSwitch();
      this.nextSecondaryAt = nowSec + 0.25;
      this.callbacks.onToast?.(
        `${spec.shortName}: ${gun.burstMode ? '3-ROUND BURST MODE' : id === 'famas' ? 'FULL-AUTO MODE' : 'SEMI-AUTO MODE'}`,
        'rgba(251, 191, 36, 0.88)',
      );
      return;
    }

    // Medieval: Longbow cancel draw
    if (id === 'longbow') {
      if (this.bowDrawing) {
        this.bowDrawing = false;
        this.bowCharge = 0;
        this.viewmodel.setBowCharge(0);
        this.audio.playWeaponSwitch();
        this.nextSecondaryAt = nowSec + 0.2;
      }
      return;
    }

    // Medieval: Heater Shield charge sprint
    if (id === 'shield') {
      this.startShieldCharge(nowSec);
      return;
    }

    // HE Grenade underhand lob
    if (id === 'hegrenade') {
      this.throwGrenade(nowSec, true);
      return;
    }

    // Melee heavy stab / cleave
    if (this.activeSlot === 3) {
      this.performMeleeAttack(nowSec, true);
    }
  }

  public tryReload(nowSec: number): boolean {
    if (this.physics.getVitals().dead) return false;
    if (this.activeSlot === 3 || this.activeSlot === 6 || this.reloadingSlot !== null) return false;

    if (this.activeSlot === 5) {
      // Only allow free [R] grenade restock in Solo Surf Sandbox; in match mode, buy grenades via [B]
      if (this.medievalMode || this.matchActive) return false;
      if (this.grenade.count >= Math.max(1, this.grenade.maxCount)) return false;
      this.reloadingSlot = 5;
      this.reloadDuration = 0.85;
      this.reloadEndsAt = nowSec + this.reloadDuration;
      this.nextPrimaryAt = Math.max(this.nextPrimaryAt, this.reloadEndsAt);
      this.nextSecondaryAt = Math.max(this.nextSecondaryAt, this.reloadEndsAt);
      this.viewmodel.triggerReload(this.reloadDuration);
      this.audio.playReload();
      this.callbacks.onToast?.('RESTOCKING HE GRENADE (SANDBOX)...', 'rgba(251, 191, 36, 0.8)');
      return true;
    }

    const gun = this.activeSlot === 1 ? this.primary : this.secondary;
    if (!gun.owned || gun.clipMax <= 0 || gun.clip >= gun.clipMax || gun.reserve <= 0) return false;

    const spec = getWeaponSpec(gun.weaponId);
    this.setScopeZoom(0);
    this.burstShotsRemaining = 0;
    this.reloadingSlot = this.activeSlot;
    this.reloadDuration = spec.reloadSec;
    this.reloadEndsAt = nowSec + this.reloadDuration;
    this.nextPrimaryAt = Math.max(this.nextPrimaryAt, this.reloadEndsAt);
    this.viewmodel.triggerReload(this.reloadDuration);
    this.audio.playReload();
    return true;
  }

  /** Drop active firearm (Slot 1 or 2) into the world as a VPhysics rigid body */
  public dropActiveWeapon(silent = false): void {
    if (this.physics.getVitals().dead) return;
    if (this.medievalMode) {
      if (!silent) this.callbacks.onToast?.('CANNOT DROP MEDIEVAL GEAR', 'rgba(148,163,184,0.75)');
      return;
    }
    if (this.activeSlot !== 1 && this.activeSlot !== 2) {
      if (!silent) {
        this.callbacks.onToast?.('ONLY PRIMARY & SECONDARY FIREARMS CAN BE DROPPED', 'rgba(148,163,184,0.75)');
      }
      return;
    }

    const slot = this.activeSlot;
    const gun = slot === 1 ? this.primary : this.secondary;
    if (!gun.owned) return;

    this.cancelReload();
    this.setScopeZoom(0);
    this.burstShotsRemaining = 0;

    const vf = this.abi.f32;
    const eye = this.physics.getPlayerEyePosition();
    const { forward, right } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const spawnPos: Vec3 = {
      x: f32(eye.x + forward.x * 34 + right.x * 6),
      y: f32(eye.y + forward.y * 34 + right.y * 6),
      z: f32(eye.z + forward.z * 34 - 6),
    };

    const throwSpeed = 310;
    const vel: Vec3 = {
      x: f32(vf[F32.VEL_X] + forward.x * throwSpeed),
      y: f32(vf[F32.VEL_Y] + forward.y * throwSpeed),
      z: f32(vf[F32.VEL_Z] + forward.z * throwSpeed + 75),
    };
    const angVel: Vec3 = {
      x: f32((Math.random() - 0.5) * 4.5),
      y: f32((Math.random() - 0.5) * 4.5),
      z: f32(5.2),
    };

    const tick = this.abi.i32[I32.TICK];
    const droppedId = gun.weaponId;
    const spec = getWeaponSpec(droppedId);
    const body = createWeaponRigidBody(
      `dropped_wpn_${droppedId}_${++this.droppedCounter}`,
      spawnPos,
      {
        slot,
        weaponId: droppedId,
        clipAmmo: gun.clip,
        reserveAmmo: gun.reserve,
        silenced: spec.hasSilencer ? Boolean(gun.silenced) : undefined,
        pickupCooldownTick: tick + 85,
      },
      vel,
      angVel,
    );

    this.physics.addRigidBody(body);
    gun.owned = false;
    gun.clip = 0;
    gun.reserve = 0;

    if (!silent) {
      this.audio.playWeaponDrop();
      this.callbacks.onToast?.(
        `DROPPED ${spec.name.toUpperCase()}  (Press E to Pick Up)`,
        'rgba(56,189,248,0.82)',
      );
      if (slot === 1 && this.secondary.owned) {
        this.selectSlot(2, true);
      } else if (slot === 2 && this.primary.owned) {
        this.selectSlot(1, true);
      } else {
        this.selectSlot(3, true);
      }
    }
  }

  public tryPickupLookedWeapon(): boolean {
    if (this.physics.getVitals().dead || this.medievalMode) return false;
    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const candidate = this.physics.findNearbyWeapon(135, eye, forward, 0.72, false);
    if (!candidate || !candidate.weaponData) return false;

    return this.equipGroundWeapon(candidate, true);
  }

  /** Per-frame update: reload, full-auto, 3-round burst, C4 plant/defuse/timer, Medieval bow/shield/banner */
  public update(nowSec: number): void {
    this.lastNowSec = nowSec;

    // Always step planted C4 timer even if local player died
    if (this.c4Planted) {
      this.updatePlantedC4(nowSec);
    }

    if (this.physics.getVitals().dead) {
      this.nearbyWeapon = null;
      this.bowDrawing = false;
      this.c4Planting = false;
      this.c4Defusing = false;
      return;
    }

    // 1. Complete reload or sandbox grenade restock
    if (this.reloadingSlot !== null && nowSec >= this.reloadEndsAt) {
      if (this.reloadingSlot === 5) {
        this.grenade.count = Math.max(1, this.grenade.maxCount);
        this.viewmodel.setGrenadeCount(this.grenade.count);
      } else {
        const gun = this.reloadingSlot === 1 ? this.primary : this.secondary;
        if (gun.owned) {
          const needed = gun.clipMax - gun.clip;
          const load = Math.min(needed, gun.reserve);
          gun.clip += load;
          gun.reserve -= load;
        }
      }
      this.reloadingSlot = null;
    }

    // 2. Process queued 3-round burst shots (Glock-18 / FAMAS)
    if (this.burstShotsRemaining > 0 && nowSec >= this.nextBurstShotAtSec) {
      this.burstShotsRemaining -= 1;
      const gun = this.activeSlot === 1 ? this.primary : this.secondary;
      if (gun.owned && gun.clip > 0) {
        this.executeGunShot(nowSec, gun, getWeaponSpec(gun.weaponId), true);
        if (this.burstShotsRemaining > 0) {
          this.nextBurstShotAtSec = nowSec + 0.055;
        }
      } else {
        this.burstShotsRemaining = 0;
      }
    }

    // 3. Held-trigger handling (full-auto rifles/SMG/LMG, melee repeat, C4 planting, Longbow draw)
    const activeId = this.getActiveWeaponId();
    if (this.input.keys.attack1) {
      if (activeId === 'c4' && this.c4Planting) {
        this.updateC4Planting(nowSec);
      } else if (activeId === 'longbow' && this.bowDrawing) {
        this.bowCharge = Math.min(1, (nowSec - this.bowDrawStartSec) / BOW_FULL_DRAW_SEC);
        this.viewmodel.setBowCharge(this.bowCharge);
      } else if (this.activeSlot === 3 && nowSec >= this.nextPrimaryAt) {
        this.performMeleeAttack(nowSec, false);
      } else if ((this.activeSlot === 1 || this.activeSlot === 2) && nowSec >= this.nextPrimaryAt) {
        const gun = this.activeSlot === 1 ? this.primary : this.secondary;
        const spec = getWeaponSpec(gun.weaponId);
        if (spec.automatic && !gun.burstMode) {
          this.fireActiveGun(nowSec, false);
        }
      }
    } else if (this.activeSlot === 3 && this.input.keys.attack2 && nowSec >= this.nextSecondaryAt) {
      this.performMeleeAttack(nowSec, true);
    }

    // 4. Medieval Shield Charge sprint velocity boost & impact slam
    if (nowSec < this.shieldChargeEndSec && activeId === 'shield') {
      this.updateShieldCharge(nowSec);
    }

    // 5. Warlord Banner aura expiry
    this.viewmodel.setBannerActive(nowSec < this.bannerBuffEndSec);

    // 6. Auto-pickup ground firearm into empty slot (CS 1.6 mode only)
    if (!this.medievalMode) {
      const feetPickup = this.physics.findNearbyWeapon(54, undefined, undefined, -1, true);
      if (feetPickup && feetPickup.weaponData) {
        const slot = feetPickup.weaponData.slot;
        const gun = slot === 1 ? this.primary : this.secondary;
        if (!gun.owned) {
          this.equipGroundWeapon(feetPickup, false);
        }
      }

      const eye = this.physics.getPlayerEyePosition();
      const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
      this.nearbyWeapon = this.physics.findNearbyWeapon(135, eye, forward, 0.72, false);
    } else {
      this.nearbyWeapon = null;
    }
  }

  public getHudSnapshot(nowSec: number): WeaponHudSnapshot {
    const reloading = this.reloadingSlot !== null;
    const reloadProgress = reloading
      ? Math.max(0, Math.min(1, 1 - (this.reloadEndsAt - nowSec) / Math.max(0.01, this.reloadDuration)))
      : 0;

    const activeId = this.getActiveWeaponId();
    const activeSpec = getWeaponSpec(activeId);
    const activeGun = this.activeSlot === 1 ? this.primary : this.activeSlot === 2 ? this.secondary : null;

    let nearbyPickupLabel: string | null = null;
    if (this.nearbyWeapon?.weaponData) {
      const wd = this.nearbyWeapon.weaponData;
      const wId = (wd.weaponId as WeaponId | undefined) ?? (wd.slot === 1 ? 'scout' : 'usp');
      const spec = getWeaponSpec(wId);
      const owned = wd.slot === 1 ? this.primary.owned : this.secondary.owned;
      nearbyPickupLabel = `[E] ${owned ? 'Swap' : 'Pick up'} ${spec.name} (${wd.clipAmmo}/${wd.reserveAmmo})`;
    }

    return {
      activeSlot: this.activeSlot,
      activeWeaponId: activeId,
      activeWeaponName: activeSpec.shortName,
      scout: { ...this.primary },
      usp: { ...this.secondary },
      knifeOwned: true,
      meleeWeaponId: this.meleeWeaponId,
      grenade: { ...this.grenade },
      reloading,
      reloadProgress,
      scopeZoom: this.scopeZoom,
      burstMode: Boolean(activeGun?.burstMode),
      silenced: Boolean(activeGun?.silenced),
      nearbyPickupLabel,
      c4Owned: this.c4Owned,
      c4PlantProgress: this.c4PlantProgress,
      c4Planted: this.c4Planted,
      c4CountdownSec: this.c4Planted ? Math.max(0, this.c4DetonateAtSec - nowSec) : 0,
      c4DefuseProgress: this.c4DefuseProgress,
      medievalMode: this.medievalMode,
      bowCharge: this.bowCharge,
      shieldCharging: nowSec < this.shieldChargeEndSec,
      bannerRemainingSec: Math.max(0, this.bannerBuffEndSec - nowSec),
    };
  }

  // ---------------------------------------------------------------------------
  // Firearms, Deterministic Recoil Tables & 3-Round Burst
  // ---------------------------------------------------------------------------

  private fireActiveGun(nowSec: number, isFreshPress: boolean): void {
    if (this.reloadingSlot !== null) return;
    const gun = this.activeSlot === 1 ? this.primary : this.secondary;
    if (!gun.owned) return;

    const spec = getWeaponSpec(gun.weaponId);

    if (gun.clip <= 0) {
      this.audio.playDryFire();
      this.nextPrimaryAt = nowSec + 0.25;
      this.tryReload(nowSec);
      return;
    }

    // 3-round burst mode (Glock-18 / FAMAS)
    if (spec.hasBurst && gun.burstMode) {
      if (!isFreshPress) return;
      const rounds = Math.min(3, gun.clip);
      this.executeGunShot(nowSec, gun, spec, true);
      this.burstShotsRemaining = Math.max(0, rounds - 1);
      this.nextBurstShotAtSec = nowSec + 0.055;
      this.nextPrimaryAt = nowSec + (gun.weaponId === 'famas' ? 0.42 : 0.48);
      return;
    }

    this.executeGunShot(nowSec, gun, spec, false);
    this.nextPrimaryAt = nowSec + spec.fireIntervalSec;
    if (spec.hasScope) {
      this.nextSecondaryAt = Math.max(this.nextSecondaryAt, nowSec + 0.35);
      if (this.scopeZoom > 0) {
        this.setScopeZoom(0);
      }
    }
  }

  private executeGunShot(nowSec: number, gun: GunSlotState, spec: WeaponSpec, inBurst: boolean): void {
    gun.clip = Math.max(0, gun.clip - 1);

    // Recoil spray index recovery between bursts/taps
    const elapsed = nowSec - this.lastShotAtSec;
    if (elapsed > 0.36) {
      this.sprayShotIndex = 0;
    } else if (elapsed > spec.fireIntervalSec * 1.4) {
      const decay = Math.floor((elapsed - spec.fireIntervalSec) / 0.085);
      this.sprayShotIndex = Math.max(0, this.sprayShotIndex - decay);
    }
    this.lastShotAtSec = nowSec;

    const silenced = Boolean(spec.hasSilencer && gun.silenced);
    const vf = this.abi.f32;
    const grounded = (this.abi.i32[I32.FLAGS] & FL_ONGROUND) !== 0;
    const spdXY = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);

    // Base spread + sniper unscoped inaccuracy + movement + airborne penalty
    let spreadRad =
      spec.hasScope && this.scopeZoom === 0
        ? (spec.unscopedSpreadRad ?? 0.055)
        : spec.baseSpreadRad;
    spreadRad += spdXY * spec.moveSpreadScale;
    if (!grounded) spreadRad += spec.airSpreadRad;
    if (inBurst) spreadRad += gun.weaponId === 'famas' ? 0.004 : 0.011;

    // Deterministic recoil spray table lookup (AK-47, M4A1, FAMAS, MP5, M249)
    let pitchKickRad = 0.018;
    let yawKickRad = (Math.random() - 0.5) * 0.007;

    if (spec.sprayTable && spec.sprayTable.length > 0) {
      const idx = Math.min(this.sprayShotIndex, spec.sprayTable.length - 1);
      const step = spec.sprayTable[idx];
      const silenceScale = silenced ? 0.9 : 1.0;
      pitchKickRad = step.pitchDeg * DEG2RAD * silenceScale;
      yawKickRad = step.yawDeg * DEG2RAD * silenceScale;
      spreadRad += step.spreadRad * silenceScale;
    } else if (gun.weaponId === 'awp') {
      pitchKickRad = 0.062;
      yawKickRad = (Math.random() - 0.5) * 0.014;
    } else if (gun.weaponId === 'scout') {
      pitchKickRad = 0.036;
      yawKickRad = (Math.random() - 0.5) * 0.01;
    } else if (gun.weaponId === 'deagle') {
      pitchKickRad = 0.042;
      yawKickRad = (Math.random() - 0.5) * 0.012;
      spreadRad += Math.min(0.035, this.sprayShotIndex * 0.009);
    } else if (gun.weaponId === 'm3') {
      pitchKickRad = 0.052;
      yawKickRad = (Math.random() - 0.5) * 0.015;
    } else if (silenced) {
      pitchKickRad = 0.012;
    }

    this.sprayShotIndex += 1;

    // Audio & Viewmodel trigger
    this.playGunAudio(gun.weaponId, silenced);
    this.viewmodel.triggerFire(gun.weaponId, silenced);
    this.input.applyRecoilKick(pitchKickRad, yawKickRad);

    const dmg = silenced && spec.silencedDamage !== undefined ? spec.silencedDamage : spec.damage;
    const soundRadius =
      silenced && spec.silencedSoundRadius !== undefined
        ? spec.silencedSoundRadius
        : spec.soundRadius;
    const tracerColor = silenced ? 0xbae6fd : spec.tracerColor;
    const pellets = spec.pellets ?? 1;

    for (let p = 0; p < pellets; p++) {
      this.fireHitscanRay(
        spec.range,
        spreadRad,
        dmg,
        spec.armorRatio,
        spec.impulse,
        tracerColor,
        p === 0 ? soundRadius : 0,
        gun.weaponId,
      );
    }
  }

  private playGunAudio(id: WeaponId, silenced: boolean): void {
    switch (id) {
      case 'scout':
        this.audio.playScoutShot();
        break;
      case 'awp':
        this.audio.playAwpShot();
        break;
      case 'usp':
        this.audio.playUspShot(silenced);
        break;
      case 'glock18':
      case 'deagle':
        this.audio.playPistolShot(id);
        break;
      case 'm3':
        this.audio.playShotgunShot();
        break;
      case 'mp5':
        this.audio.playSmgShot();
        break;
      case 'ak47':
      case 'm4a1':
      case 'famas':
      case 'm249':
        this.audio.playRifleShot(id, silenced);
        break;
      default:
        this.audio.playUspShot(silenced);
        break;
    }
  }

  private fireHitscanRay(
    range: number,
    spreadRad: number,
    damage: number,
    armorRatio: number,
    impulseMag: number,
    tracerColor: number,
    soundRadiusHu: number,
    weaponId: WeaponId,
  ): void {
    const eye = this.physics.getPlayerEyePosition();
    const { forward, right, up } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const sx = (Math.random() - 0.5) * 2 * spreadRad;
    const sy = (Math.random() - 0.5) * 2 * spreadRad;
    const rx = forward.x + right.x * sx + up.x * sy;
    const ry = forward.y + right.y * sx + up.y * sy;
    const rz = forward.z + right.z * sx + up.z * sy;
    const invLen = 1 / Math.max(1e-6, Math.hypot(rx, ry, rz));
    const dir: Vec3 = {
      x: f32(rx * invLen),
      y: f32(ry * invLen),
      z: f32(rz * invLen),
    };

    if (soundRadiusHu > 0) {
      this.callbacks.onPlayerFired?.(eye, soundRadiusHu);
    }

    const hit = this.physics.traceRayWithActors(eye, dir, range, 0);

    const muzzleStart: Vec3 = {
      x: f32(eye.x + forward.x * 20 + right.x * 6 - up.x * 4),
      y: f32(eye.y + forward.y * 20 + right.y * 6 - up.y * 4),
      z: f32(eye.z + forward.z * 20 + right.z * 6 - up.z * 4),
    };
    const tracerEnd: Vec3 = hit.hit
      ? hit.point
      : {
          x: f32(eye.x + dir.x * range),
          y: f32(eye.y + dir.y * range),
          z: f32(eye.z + dir.z * range),
        };
    this.renderer.spawnBulletTracer(muzzleStart, tracerEnd, tracerColor);

    if (!hit.hit) return;

    const bannerMult = this.lastNowSec < this.bannerBuffEndSec ? 1.35 : 1.0;
    const finalDamage = damage * bannerMult;

    if (hit.actorId !== undefined && hit.hitGroup !== undefined) {
      const dmgRes = this.physics.applyActorDamage(
        hit.actorId,
        finalDamage,
        hit.hitGroup,
        armorRatio,
        hit.point,
        dir,
        impulseMag,
      );
      this.renderer.spawnImpactEffect(hit.point, hit.normal, 'blood');
      this.audio.playImpact(hit.point, 'blood', impulseMag);
      this.callbacks.onHitMarker?.(true, dmgRes.killed);
      if (dmgRes.killed) {
        this.callbacks.onActorKilled?.(hit.actorId, hit.hitGroup, weaponId);
      }
      return;
    }

    if (hit.kind === 'rigidBody' && hit.body) {
      const res = this.physics.applyPointImpulse(hit.body, hit.point, dir, impulseMag, finalDamage);
      const mat = res.bled ? 'blood' : hit.body.kind === 'weapon' ? 'weapon' : 'prop';
      this.renderer.spawnImpactEffect(hit.point, hit.normal, mat);
      this.audio.playImpact(hit.point, mat, impulseMag, hit.body.vel);
      this.callbacks.onHitMarker?.(res.bled, res.destroyed);
      return;
    }

    this.renderer.spawnImpactEffect(hit.point, hit.normal, 'world');
    this.audio.playImpact(hit.point, 'world', impulseMag * 0.45);
  }

  // ---------------------------------------------------------------------------
  // Melee (Knife & Highland Claymore with 3x Backstab)
  // ---------------------------------------------------------------------------

  private performMeleeAttack(nowSec: number, heavy: boolean): void {
    const id = this.meleeWeaponId;
    const spec = getWeaponSpec(id);
    const isClaymore = id === 'broadsword';

    const cooldown = isClaymore ? (heavy ? 0.88 : 0.62) : heavy ? 0.72 : 0.36;
    this.nextPrimaryAt = nowSec + cooldown;
    this.nextSecondaryAt = nowSec + cooldown;

    this.viewmodel.triggerKnifeAttack(heavy);
    this.audio.playKnifeSwing(heavy || isClaymore);

    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const reach = isClaymore ? spec.range : heavy ? 68 : 74;
    const baseDamage = isClaymore ? (heavy ? 95 : 65) : heavy ? 65 : 25;
    const bannerMult = nowSec < this.bannerBuffEndSec ? 1.35 : 1.0;
    const impulse = isClaymore ? (heavy ? 26000 : 19500) : heavy ? 17500 : 8800;

    const actorHit = this.physics.traceRayWithActors(eye, forward, reach, 0);
    if (actorHit.hit && actorHit.actorId !== undefined && actorHit.hitGroup !== undefined) {
      // Authentic CS 1.6 3x backstab check
      const victimYaw =
        this.abi.f32[ACTOR_F32_BASE_INDEX + actorHit.actorId * ACTOR_F32_STRIDE + ActorF32.YAW];
      const vFwdX = Math.cos(victimYaw);
      const vFwdY = Math.sin(victimYaw);
      const aLen = Math.hypot(forward.x, forward.y) || 1;
      const backstabDot = (forward.x / aLen) * vFwdX + (forward.y / aLen) * vFwdY;
      const backstabMult = backstabDot > 0.45 ? 3.0 : 1.0;

      const dmgRes = this.physics.applyActorDamage(
        actorHit.actorId,
        baseDamage * backstabMult * bannerMult,
        actorHit.hitGroup,
        spec.armorRatio,
        actorHit.point,
        forward,
        impulse,
      );
      this.renderer.spawnImpactEffect(actorHit.point, actorHit.normal, 'blood');
      this.audio.playImpact(actorHit.point, 'blood', impulse);
      this.callbacks.onHitMarker?.(true, dmgRes.killed);
      if (backstabMult > 1 && !dmgRes.killed) {
        this.callbacks.onToast?.('BACKSTAB! (3x DAMAGE)', 'rgba(239, 68, 68, 0.9)');
      }
      if (dmgRes.killed) {
        this.callbacks.onActorKilled?.(actorHit.actorId, actorHit.hitGroup, id);
      }
      return;
    }

    const hit = this.physics.traceMelee(eye, forward, reach);
    if (!hit.hit) return;

    if (hit.kind === 'rigidBody' && hit.body) {
      const res = this.physics.applyPointImpulse(
        hit.body,
        hit.point,
        forward,
        impulse,
        baseDamage * bannerMult,
      );
      const mat = res.bled ? 'blood' : hit.body.kind === 'weapon' ? 'weapon' : 'prop';
      this.renderer.spawnImpactEffect(hit.point, hit.normal, mat);
      this.audio.playImpact(hit.point, mat, impulse, hit.body.vel);
      this.callbacks.onHitMarker?.(res.bled, res.destroyed);
    } else {
      this.renderer.spawnImpactEffect(hit.point, hit.normal, 'world');
      this.audio.playImpact(hit.point, 'world', impulse * 0.5);
    }
  }

  // ---------------------------------------------------------------------------
  // HE Grenade (Default 1 unless bought)
  // ---------------------------------------------------------------------------

  private throwGrenade(nowSec: number, underhand: boolean): void {
    if (this.reloadingSlot !== null || this.medievalMode) return;
    if (this.grenade.count <= 0) {
      this.audio.playDryFire();
      this.nextPrimaryAt = nowSec + 0.25;
      this.nextSecondaryAt = nowSec + 0.25;
      if (!this.matchActive) {
        this.tryReload(nowSec);
      } else {
        this.callbacks.onToast?.('OUT OF HE GRENADES — BUY IN [B] -> [6]', 'rgba(249, 115, 22, 0.85)');
      }
      return;
    }

    this.grenade.count -= 1;
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.viewmodel.triggerGrenadeThrow(underhand);
    const cooldown = 0.72;
    this.nextPrimaryAt = nowSec + cooldown;
    this.nextSecondaryAt = nowSec + cooldown;

    const vf = this.abi.f32;
    const eye = this.physics.getPlayerEyePosition();
    const { forward, right, up } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const desiredDist = 30;
    const wallCheck = this.physics.traceRay(eye, forward, desiredDist);
    const safeDist = wallCheck.hit ? Math.max(8, wallCheck.distance - 8) : desiredDist;

    const spawnPos: Vec3 = {
      x: f32(eye.x + forward.x * safeDist + right.x * 5),
      y: f32(eye.y + forward.y * safeDist + right.y * 5),
      z: f32(eye.z + forward.z * safeDist - up.z * 4),
    };

    const throwSpeed = underhand ? 360 : 760;
    const upBoost = underhand ? 110 : 155;
    const velInherit = underhand ? 0.35 : 0.55;

    const vel: Vec3 = {
      x: f32(vf[F32.VEL_X] * velInherit + forward.x * throwSpeed),
      y: f32(vf[F32.VEL_Y] * velInherit + forward.y * throwSpeed),
      z: f32(vf[F32.VEL_Z] * velInherit + forward.z * throwSpeed + upBoost),
    };

    const spinRate = underhand ? 5.0 : 9.5;
    const angVel: Vec3 = {
      x: f32(right.x * spinRate + (Math.random() - 0.5) * 2.5),
      y: f32(right.y * spinRate + (Math.random() - 0.5) * 2.5),
      z: f32((Math.random() - 0.5) * 5.0),
    };

    const fuseSec = 1.8;
    this.physics.spawnGrenade(`he_grenade_${++this.grenadeCounter}`, spawnPos, vel, fuseSec, {
      angVel,
      maxDamage: 85000,
      radius: 560,
      pushScale: 1.25,
      applyPlayerHpDamage: true,
    });

    this.audio.playKnifeSwing(!underhand);
    this.input.applyRecoilKick(underhand ? 0.008 : 0.016, 0);

    const modeLabel = underhand ? 'LOBBED' : 'THROWN';
    const remNote =
      this.grenade.count > 0
        ? `${this.grenade.count} LEFT`
        : this.matchActive
          ? 'EMPTY — BUY MORE VIA [B] -> [6]'
          : 'EMPTY — PRESS R TO RESTOCK';
    this.callbacks.onToast?.(
      `HE GRENADE ${modeLabel} (${fuseSec.toFixed(1)}s FUSE)  •  ${remNote}`,
      'rgba(249, 115, 22, 0.85)',
    );
  }

  // ---------------------------------------------------------------------------
  // Slot 6: Terrorist C4 Explosive (Planting, Countdown & CT Defusal)
  // ---------------------------------------------------------------------------

  private tryStartC4Plant(nowSec: number): void {
    if (!this.c4Owned || this.c4Planted || this.medievalMode) return;
    const grounded = (this.abi.i32[I32.FLAGS] & FL_ONGROUND) !== 0;
    const vf = this.abi.f32;
    const spd = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    if (!grounded || spd > 140) {
      this.callbacks.onToast?.('STAND STILL ON GROUND TO PLANT C4', 'rgba(239,68,68,0.85)');
      return;
    }
    this.c4Planting = true;
    this.c4PlantStartSec = nowSec;
    this.c4PlantProgress = 0;
    this.audio.playC4Beep(false);
  }

  private updateC4Planting(nowSec: number): void {
    const grounded = (this.abi.i32[I32.FLAGS] & FL_ONGROUND) !== 0;
    const vf = this.abi.f32;
    const spd = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    if (!grounded || spd > 155) {
      this.c4Planting = false;
      this.c4PlantProgress = 0;
      this.viewmodel.setC4PlantProgress(0);
      this.callbacks.onToast?.('C4 PLANT INTERRUPTED', 'rgba(245,158,11,0.85)');
      return;
    }

    const prevStep = Math.floor(this.c4PlantProgress * 6);
    this.c4PlantProgress = Math.min(1, (nowSec - this.c4PlantStartSec) / C4_PLANT_DURATION_SEC);
    this.viewmodel.setC4PlantProgress(this.c4PlantProgress);
    const curStep = Math.floor(this.c4PlantProgress * 6);
    if (curStep > prevStep && curStep < 6) {
      this.audio.playC4Beep(false);
    }

    if (this.c4PlantProgress >= 1) {
      this.c4Planting = false;
      this.c4PlantProgress = 0;
      this.c4Owned = false;
      this.viewmodel.setC4Owned(false);
      this.viewmodel.setC4PlantProgress(0);

      const footZ = vf[F32.POS_Z] - this.physics.getHullHalfZ() + 4;
      this.c4WorldPos = { x: f32(vf[F32.POS_X]), y: f32(vf[F32.POS_Y]), z: f32(footZ) };
      this.c4Planted = true;
      this.c4DetonateAtSec = nowSec + C4_FUSE_DURATION_SEC;
      this.c4NextBeepAtSec = nowSec + 1.0;

      // Spawn a physical C4 package in the world
      const c4Body = createBoxRigidBody('planted_c4', this.c4WorldPos, { x: 8, y: 6, z: 3 }, 500, {
        kind: 'prop',
        restitution: 0.05,
        surfaceFriction: 4.0,
      });
      this.physics.addRigidBody(c4Body);

      this.audio.playC4Beep(true);
      this.callbacks.onC4Planted?.({ ...this.c4WorldPos });
      this.callbacks.onToast?.(
        `THE BOMB HAS BEEN PLANTED! (${C4_FUSE_DURATION_SEC}s TIMER)`,
        'rgba(239, 68, 68, 0.95)',
      );

      if (this.primary.owned) this.selectSlot(1, true);
      else if (this.secondary.owned) this.selectSlot(2, true);
      else this.selectSlot(3, true);
    }
  }

  private updatePlantedC4(nowSec: number): void {
    const remaining = this.c4DetonateAtSec - nowSec;

    if (remaining <= 0) {
      const blastPos = { ...this.c4WorldPos };
      this.clearPlantedC4();
      this.physics.applyExplosionImpulse(blastPos, 150000, 1100, 1.4, 'c4_detonation', true, 0);
      this.callbacks.onC4Detonated?.(blastPos);
      return;
    }

    if (nowSec >= this.c4NextBeepAtSec) {
      const interval = Math.max(0.14, Math.min(1.0, remaining / 32));
      this.c4NextBeepAtSec = nowSec + interval;
      this.audio.playC4Beep(remaining < 8);
    }

    // CT defusal via holding [E] within 115u of planted C4
    if (this.currentTeam === TeamId.CT && !this.physics.getVitals().dead) {
      const vf = this.abi.f32;
      const dist = Math.hypot(
        vf[F32.POS_X] - this.c4WorldPos.x,
        vf[F32.POS_Y] - this.c4WorldPos.y,
        vf[F32.POS_Z] - this.c4WorldPos.z,
      );
      if (this.input.keys.use && dist <= 115) {
        const hasKit = Boolean(this.callbacks.hasDefuseKit?.());
        const defuseDur = hasKit ? C4_DEFUSE_WITH_KIT_SEC : C4_DEFUSE_NO_KIT_SEC;
        if (!this.c4Defusing) {
          this.c4Defusing = true;
          this.c4DefuseStartSec = nowSec;
          this.audio.playWeaponSwitch();
          this.callbacks.onToast?.(
            `DEFUSING C4 (${defuseDur}s${hasKit ? ' — KIT' : ''}) — HOLD [E]`,
            'rgba(56, 189, 248, 0.92)',
          );
        }
        this.c4DefuseProgress = Math.min(1, (nowSec - this.c4DefuseStartSec) / defuseDur);
        if (this.c4DefuseProgress >= 1) {
          this.clearPlantedC4();
          this.audio.playFinishChime();
          this.callbacks.onC4Defused?.();
        }
      } else {
        this.c4Defusing = false;
        this.c4DefuseProgress = 0;
      }
    }
  }

  public clearPlantedC4(): void {
    this.c4Planted = false;
    this.c4Planting = false;
    this.c4PlantProgress = 0;
    this.c4Defusing = false;
    this.c4DefuseProgress = 0;
    this.physics.removeRigidBody('planted_c4');
  }

  // ---------------------------------------------------------------------------
  // TF2-Style Medieval Gear: Huntsman Longbow, Heater Shield, Warlord Banner
  // ---------------------------------------------------------------------------

  private startBowDraw(nowSec: number): void {
    if (this.reloadingSlot !== null) return;
    if (this.primary.clip <= 0) {
      if (this.primary.reserve > 0) {
        this.tryReload(nowSec);
      } else {
        this.audio.playDryFire();
        this.callbacks.onToast?.('OUT OF ARROWS — SWITCH TO CLAYMORE [3]', 'rgba(245,158,11,0.85)');
      }
      return;
    }
    this.bowDrawing = true;
    this.bowDrawStartSec = nowSec;
    this.bowCharge = 0.08;
    this.viewmodel.setBowCharge(this.bowCharge);
    this.audio.playWeaponSwitch();
  }

  private releaseBowArrow(nowSec: number): void {
    this.bowDrawing = false;
    const charge = Math.max(0.25, this.bowCharge);
    this.bowCharge = 0;
    this.viewmodel.setBowCharge(0);

    if (this.primary.clip <= 0) return;
    this.primary.clip -= 1;
    const spec = getWeaponSpec('longbow');

    const damage = Math.round(45 + charge * (spec.damage - 45)); // 45..95 (headshot 1-shot)
    const spread = 0.002 + (1 - charge) * 0.014;
    const impulse = Math.round(spec.impulse * (0.55 + charge * 0.6));

    this.audio.playBowRelease(charge);
    this.viewmodel.triggerFire('longbow', false);
    this.input.applyRecoilKick(0.014 * charge, 0);

    this.fireHitscanRay(
      spec.range,
      spread,
      damage,
      spec.armorRatio,
      impulse,
      spec.tracerColor,
      spec.soundRadius,
      'longbow',
    );

    this.nextPrimaryAt = nowSec + 0.55;
    // Auto-nock next arrow from quiver
    if (this.primary.clip <= 0 && this.primary.reserve > 0) {
      this.tryReload(nowSec);
    }
  }

  private performShieldBash(nowSec: number): void {
    const spec = getWeaponSpec('shield');
    this.nextPrimaryAt = nowSec + spec.fireIntervalSec;
    this.viewmodel.triggerKnifeAttack(true);
    this.audio.playShieldCharge();

    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const bannerMult = nowSec < this.bannerBuffEndSec ? 1.35 : 1.0;

    const actorHit = this.physics.traceRayWithActors(eye, forward, spec.range, 0);
    if (actorHit.hit && actorHit.actorId !== undefined && actorHit.hitGroup !== undefined) {
      const dmgRes = this.physics.applyActorDamage(
        actorHit.actorId,
        spec.damage * bannerMult,
        actorHit.hitGroup,
        spec.armorRatio,
        actorHit.point,
        forward,
        spec.impulse,
      );
      this.renderer.spawnImpactEffect(actorHit.point, actorHit.normal, 'blood');
      this.audio.playImpact(actorHit.point, 'blood', spec.impulse);
      this.callbacks.onHitMarker?.(true, dmgRes.killed);
      if (dmgRes.killed) {
        this.callbacks.onActorKilled?.(actorHit.actorId, actorHit.hitGroup, 'shield');
      }
      return;
    }

    const hit = this.physics.traceMelee(eye, forward, spec.range);
    if (hit.hit && hit.kind === 'rigidBody' && hit.body) {
      const res = this.physics.applyPointImpulse(hit.body, hit.point, forward, spec.impulse, spec.damage);
      this.renderer.spawnImpactEffect(hit.point, hit.normal, res.bled ? 'blood' : 'prop');
      this.audio.playImpact(hit.point, res.bled ? 'blood' : 'prop', spec.impulse, hit.body.vel);
      this.callbacks.onHitMarker?.(res.bled, res.destroyed);
    }
  }

  private startShieldCharge(nowSec: number): void {
    if (nowSec < this.shieldNextChargeAtSec) {
      const wait = (this.shieldNextChargeAtSec - nowSec).toFixed(1);
      this.callbacks.onToast?.(`SHIELD CHARGE RECHARGING (${wait}s)`, 'rgba(148,163,184,0.8)');
      return;
    }
    this.shieldChargeEndSec = nowSec + SHIELD_CHARGE_DURATION_SEC;
    this.shieldNextChargeAtSec = nowSec + SHIELD_CHARGE_COOLDOWN_SEC;
    this.shieldChargeSlammed = false;
    this.audio.playShieldCharge();
    this.viewmodel.triggerKnifeAttack(true);
    this.callbacks.onToast?.("CHARGIN' HEATER SHIELD!", 'rgba(56, 189, 248, 0.92)');
  }

  private updateShieldCharge(nowSec: number): void {
    const vf = this.abi.f32;
    const yaw = this.input.viewYaw;
    const fx = Math.cos(yaw);
    const fy = Math.sin(yaw);
    const chargeSpeed = 430;
    vf[F32.VEL_X] = f32(vf[F32.VEL_X] * 0.72 + fx * chargeSpeed * 0.28);
    vf[F32.VEL_Y] = f32(vf[F32.VEL_Y] * 0.72 + fy * chargeSpeed * 0.28);

    if (!this.shieldChargeSlammed) {
      const eye = this.physics.getPlayerEyePosition();
      const hit = this.physics.traceRayWithActors(eye, { x: fx, y: fy, z: 0 }, 56, 0);
      if (hit.hit && hit.actorId !== undefined && hit.hitGroup !== undefined) {
        this.shieldChargeSlammed = true;
        this.shieldChargeEndSec = nowSec;
        const dmgRes = this.physics.applyActorDamage(
          hit.actorId,
          85,
          hit.hitGroup,
          0.95,
          hit.point,
          { x: fx, y: fy, z: 0.25 },
          36000,
        );
        this.renderer.spawnImpactEffect(hit.point, hit.normal, 'blood');
        this.audio.playImpact(hit.point, 'blood', 36000);
        this.callbacks.onHitMarker?.(true, dmgRes.killed);
        this.callbacks.onToast?.('SHIELD CHARGE IMPACT! (85 DMG)', 'rgba(56,189,248,0.95)');
        if (dmgRes.killed) {
          this.callbacks.onActorKilled?.(hit.actorId, hit.hitGroup, 'shield');
        }
      }
    }
  }

  private activateWarBanner(nowSec: number): void {
    if (nowSec < this.bannerNextReadyAtSec) {
      const wait = (this.bannerNextReadyAtSec - nowSec).toFixed(1);
      this.callbacks.onToast?.(`WAR BANNER COOLDOWN (${wait}s)`, 'rgba(148,163,184,0.8)');
      return;
    }
    this.bannerBuffEndSec = nowSec + BANNER_BUFF_DURATION_SEC;
    this.bannerNextReadyAtSec = nowSec + BANNER_COOLDOWN_SEC;
    this.viewmodel.setBannerActive(true);
    this.viewmodel.triggerDeploy();
    this.audio.playWarHorn();
    this.callbacks.onToast?.(
      'WARLORD RALLY BANNER! (+15% SPEED • +35% MINI-CRIT DAMAGE FOR 10s)',
      'rgba(245, 158, 11, 0.95)',
    );
  }

  // ---------------------------------------------------------------------------
  // Ground Pickup & Scope Helpers
  // ---------------------------------------------------------------------------

  private equipGroundWeapon(body: SourceRigidBody, allowSwap: boolean): boolean {
    const wd = body.weaponData;
    if (!wd) return false;
    const targetSlot = wd.slot;
    const wId = (wd.weaponId as WeaponId | undefined) ?? (targetSlot === 1 ? 'scout' : 'usp');
    const spec = getWeaponSpec(wId);
    const gun = targetSlot === 1 ? this.primary : this.secondary;

    if (gun.owned) {
      if (!allowSwap) return false;
      const prevActive = this.activeSlot;
      this.activeSlot = targetSlot;
      this.dropActiveWeapon(true);
      this.activeSlot = prevActive;
    }

    const removed = this.physics.removeRigidBody(body.id);
    if (!removed) return false;

    gun.weaponId = wId;
    gun.owned = true;
    gun.clip = wd.clipAmmo;
    gun.clipMax = spec.clipMax;
    gun.reserve = wd.reserveAmmo;
    gun.silenced = spec.hasSilencer ? (wd.silenced ?? true) : false;
    gun.burstMode = false;

    if (wId === 'usp') this.viewmodel.setUspSilenced(Boolean(gun.silenced));
    if (wId === 'm4a1') this.viewmodel.setM4Silenced(Boolean(gun.silenced));

    this.audio.playWeaponPickup();
    this.selectSlot(targetSlot, true);
    this.callbacks.onToast?.(
      `EQUIPPED ${spec.name.toUpperCase()} (${gun.clip}/${gun.reserve})`,
      'rgba(52,211,153,0.85)',
    );
    return true;
  }

  private setScopeZoom(level: 0 | 1 | 2): void {
    this.scopeZoom = level;
    this.renderer.setScopeZoom(level);
    this.viewmodel.setScoped(level > 0);
    this.input.sensitivityScale = level === 2 ? 0.25 : level === 1 ? 0.48 : 1.0;
  }

  private cancelReload(): void {
    this.reloadingSlot = null;
    this.reloadEndsAt = 0;
  }
}


;;//InputController.ts 
// src/gameplay/InputController.ts
import * as THREE from 'three';
import { SpawnPoint } from '../physics/GoldSrcPhysicsEngine';

export interface KeyState {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  jump: boolean;
  duck: boolean;
  attack1: boolean;
  attack2: boolean;
  use: boolean;
  reload: boolean;
}

export interface InputCallbacks {
  onUnlockRequest?: () => void;
  onSelectWeapon?: (slot: number) => void;
  onQuickSwitch?: () => void;
  onDropWeapon?: () => void;
  onPickupWeapon?: () => void;
  onReloadOrReset?: () => void;
  onResetRun?: () => void;
  onToggleDebug?: () => void;
  onToggleBuyMenu?: () => void;
  onBuyMenuDigit?: (digit: number) => boolean;
  onToggleMedievalMode?: () => void;
  onAttack1Press?: () => void;
  onAttack1Release?: () => void;
  onAttack2Press?: () => void;
}

export class InputController {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: InputCallbacks;
  private readonly menuOverlay: HTMLElement | null;
  private readonly lockHint: HTMLElement | null;

  public readonly keys: KeyState = {
    w: false,
    a: false,
    s: false,
    d: false,
    jump: false,
    duck: false,
    attack1: false,
    attack2: false,
    use: false,
    reload: false,
  };

  public isPointerLocked = false;
  public sensitivity = 1.8;
  public sensitivityScale = 1.0;
  public viewYaw: number;
  public viewPitch: number;
  public smoothYawVisual = 0;
  public vmSwayX = 0;
  public vmSwayY = 0;

  private scrollJumpQueued = false;
  private accumYawDeltaTick = 0;

  constructor(canvas: HTMLCanvasElement, spawn: SpawnPoint, callbacks: InputCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.viewYaw = spawn.yaw;
    this.viewPitch = spawn.pitch;
    this.menuOverlay = document.getElementById('menu-overlay');
    this.lockHint = document.getElementById('lock-hint');

    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
    document.addEventListener('pointerlockerror', this.handlePointerLockError);
    this.canvas.addEventListener('click', this.handleCanvasClick);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    document.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.releaseAllKeys);
  }

  public resetView(yaw: number, pitch: number): void {
    this.viewYaw = yaw;
    this.viewPitch = pitch;
  }

  /** Apply recoil view punch in radians (+pitch kicks upward) */
  public applyRecoilKick(pitchRad: number, yawRad: number): void {
    this.viewPitch = Math.max(-1.535, Math.min(1.535, this.viewPitch + pitchRad));
    this.viewYaw += yawRad;
  }

  public consumeScrollJump(): boolean {
    const queued = this.scrollJumpQueued;
    this.scrollJumpQueued = false;
    return queued;
  }

  public consumeTickYawDelta(): number {
    const delta = this.accumYawDeltaTick;
    this.accumYawDeltaTick = 0;
    return delta;
  }

  public decayVisuals(dtSec: number): void {
    this.smoothYawVisual *= Math.pow(0.0005, dtSec);
    this.vmSwayX *= Math.pow(0.001, dtSec);
    this.vmSwayY *= Math.pow(0.001, dtSec);
  }

  public requestLock(): void {
    this.callbacks.onUnlockRequest?.();
    try {
      const p = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined;
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (this.lockHint) {
            this.lockHint.textContent = 'Browser cooldown active — click again to lock mouse.';
          }
        });
      }
    } catch {
      if (this.lockHint) {
        this.lockHint.textContent = 'Click the orange button again to engage Pointer Lock.';
      }
    }
  }

  private openMenu(): void {
    this.menuOverlay?.classList.remove('hidden');
    this.releaseAllKeys();
  }

  private closeMenu(): void {
    this.menuOverlay?.classList.add('hidden');
    if (this.lockHint) this.lockHint.textContent = '';
  }

  private releaseAllKeys = (): void => {
    this.keys.w = false;
    this.keys.a = false;
    this.keys.s = false;
    this.keys.d = false;
    this.keys.jump = false;
    this.keys.duck = false;
    this.keys.attack1 = false;
    this.keys.attack2 = false;
    this.keys.use = false;
    this.keys.reload = false;
    this.scrollJumpQueued = false;
  };

  private handlePointerLockChange = (): void => {
    this.isPointerLocked = document.pointerLockElement === this.canvas;
    if (this.isPointerLocked) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  };

  private handlePointerLockError = (): void => {
    if (this.lockHint) {
      this.lockHint.textContent = 'Pointer lock paused briefly by browser — click button again.';
    }
  };

  private handleCanvasClick = (): void => {
    if (!this.isPointerLocked && this.menuOverlay?.classList.contains('hidden')) {
      this.requestLock();
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    if (this.isPointerLocked) {
      e.preventDefault();
    }
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (!this.isPointerLocked) return;
    if (e.button === 0) {
      this.keys.attack1 = true;
      this.callbacks.onAttack1Press?.();
    } else if (e.button === 2) {
      this.keys.attack2 = true;
      this.callbacks.onAttack2Press?.();
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) {
      if (this.keys.attack1) {
        this.keys.attack1 = false;
        this.callbacks.onAttack1Release?.();
      }
    } else if (e.button === 2) {
      this.keys.attack2 = false;
    }
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.isPointerLocked) return;

    const radPerCount = (0.022 * Math.PI) / 180;
    const effSens = this.sensitivity * this.sensitivityScale;
    const dYaw = -e.movementX * effSens * radPerCount;
    const dPitch = -e.movementY * effSens * radPerCount;

    this.viewYaw += dYaw;
    this.viewPitch = Math.max(-1.535, Math.min(1.535, this.viewPitch + dPitch));

    this.accumYawDeltaTick += dYaw;
    this.smoothYawVisual = THREE.MathUtils.clamp(this.smoothYawVisual + dYaw * 14, -1, 1);

    this.vmSwayX = THREE.MathUtils.clamp(this.vmSwayX - e.movementX * 0.00028, -0.055, 0.055);
    this.vmSwayY = THREE.MathUtils.clamp(this.vmSwayY + e.movementY * 0.00022, -0.04, 0.04);
  };

  private handleWheel = (): void => {
    if (!this.isPointerLocked) return;
    this.scrollJumpQueued = true;
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Tab') {
      e.preventDefault();
      if (this.isPointerLocked) {
        document.exitPointerLock();
      } else {
        this.requestLock();
      }
      return;
    }

    if (e.code === 'F2') {
      e.preventDefault();
      this.callbacks.onToggleDebug?.();
      return;
    }

    if (e.code === 'F4' && !e.repeat) {
      e.preventDefault();
      this.callbacks.onToggleMedievalMode?.();
      return;
    }

    if (!this.isPointerLocked) return;

    // Intercept numeric keys 0..9 when CS 1.6 VGUI Buy Menu is open
    if (!e.repeat && e.code.startsWith('Digit')) {
      const digit = Number(e.code.slice(5));
      if (!Number.isNaN(digit) && this.callbacks.onBuyMenuDigit?.(digit)) {
        e.preventDefault();
        return;
      }
    }

    // Plain [B] toggles CS 1.6 Buy Menu (Shift+B remains stage checkpoint respawn in SurfApp)
    if (e.code === 'KeyB' && !e.shiftKey && !e.repeat) {
      e.preventDefault();
      this.callbacks.onToggleBuyMenu?.();
      return;
    }

    switch (e.code) {
      case 'KeyW':
        this.keys.w = true;
        break;
      case 'KeyS':
        this.keys.s = true;
        break;
      case 'KeyA':
        this.keys.a = true;
        break;
      case 'KeyD':
        this.keys.d = true;
        break;
      case 'Space':
        this.keys.jump = true;
        e.preventDefault();
        break;
      case 'ControlLeft':
      case 'ControlRight':
        this.keys.duck = true;
        break;
      case 'Digit1':
        if (!e.repeat) this.callbacks.onSelectWeapon?.(1);
        break;
      case 'Digit2':
        if (!e.repeat) this.callbacks.onSelectWeapon?.(2);
        break;
      case 'Digit3':
        if (!e.repeat) this.callbacks.onSelectWeapon?.(3);
        break;
      case 'Digit5':
        if (!e.repeat) this.callbacks.onSelectWeapon?.(5);
        break;
      case 'Digit6':
        if (!e.repeat) this.callbacks.onSelectWeapon?.(6);
        break;
      case 'KeyQ':
        if (!e.repeat) this.callbacks.onQuickSwitch?.();
        break;
      case 'KeyG':
        if (!e.repeat) this.callbacks.onDropWeapon?.();
        break;
      case 'KeyE':
        this.keys.use = true;
        if (!e.repeat) this.callbacks.onPickupWeapon?.();
        break;
      case 'KeyR':
        this.keys.reload = true;
        if (!e.repeat) {
          if (e.shiftKey) {
            this.callbacks.onResetRun?.();
          } else {
            this.callbacks.onReloadOrReset?.();
          }
        }
        break;
      case 'Backspace':
        if (!e.repeat) this.callbacks.onResetRun?.();
        break;
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    switch (e.code) {
      case 'KeyW':
        this.keys.w = false;
        break;
      case 'KeyS':
        this.keys.s = false;
        break;
      case 'KeyA':
        this.keys.a = false;
        break;
      case 'KeyD':
        this.keys.d = false;
        break;
      case 'Space':
        this.keys.jump = false;
        break;
      case 'ControlLeft':
      case 'ControlRight':
        this.keys.duck = false;
        break;
      case 'KeyE':
        this.keys.use = false;
        break;
      case 'KeyR':
        this.keys.reload = false;
        break;
    }
  };
}


;;//ViewmodelRig.ts
// src/render/ViewmodelRig.ts
import * as THREE from 'three';
import { WeaponId } from '../gameplay/WeaponCatalog';

export type ViewmodelModelKey = WeaponId | 'gravgun';

export class ViewmodelRig {
  public readonly root = new THREE.Group();

  private readonly models = new Map<ViewmodelModelKey, THREE.Group>();
  private readonly flashes = new Map<ViewmodelModelKey, THREE.Mesh>();

  // Animated sub-parts
  private readonly uspSlide: THREE.Mesh;
  private readonly uspSuppressor: THREE.Mesh;
  private readonly m4Suppressor: THREE.Mesh;
  private readonly scoutBoltHandle: THREE.Group;
  private readonly awpBoltHandle: THREE.Group;
  private readonly gravCore: THREE.Mesh;
  private readonly gravProngs: THREE.Group;
  private readonly grenadeBodyGroup = new THREE.Group();
  private readonly grenadePinRing: THREE.Mesh;
  private readonly grenadeSpoon: THREE.Mesh;
  private readonly c4Led: THREE.Mesh;
  private readonly bowArrowGroup: THREE.Group;
  private readonly bannerCloth: THREE.Mesh;

  private activeModel: ViewmodelModelKey = 'scout';
  private activeSlot = 1;
  private scoped = false;
  private grenadeCount = 1;
  private c4Owned = false;
  private gravHolding = false;
  private bowCharge = 0; // 0..1
  private bannerActive = false;

  private bobPhase = 0;
  private deployTimer = 0;
  private recoilKick = 0;
  private recoilPitch = 0;
  private flashTimer = 0;
  private boltCycleTimer = 0;
  private slideBlowbackTimer = 0;
  private reloadTimer = 0;
  private reloadDuration = 1.1;

  private meleeAnimTimer = 0;
  private meleeAnimDuration = 0.24;
  private meleeHeavy = false;

  private grenadeAnimTimer = 0;
  private grenadeAnimDuration = 0.62;
  private grenadeUnderhand = false;

  private c4PlantProgress = 0; // 0..1

  constructor() {
    // Shared authentic PBR materials
    const gunmetal = new THREE.MeshStandardMaterial({
      color: 0x2a3340,
      roughness: 0.36,
      metalness: 0.78,
    });
    const darkSteel = new THREE.MeshStandardMaterial({
      color: 0x1b212b,
      roughness: 0.42,
      metalness: 0.84,
    });
    const darkPolymer = new THREE.MeshStandardMaterial({
      color: 0x161b22,
      roughness: 0.8,
      metalness: 0.14,
    });
    const oliveStock = new THREE.MeshStandardMaterial({
      color: 0x3b4a36,
      roughness: 0.66,
      metalness: 0.12,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x6b3e21,
      roughness: 0.62,
      metalness: 0.08,
    });
    const chromeSteel = new THREE.MeshStandardMaterial({
      color: 0xdbe3ec,
      roughness: 0.2,
      metalness: 0.94,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a13c,
      roughness: 0.3,
      metalness: 0.85,
    });
    const grenadeOlive = new THREE.MeshStandardMaterial({
      color: 0x3f4f2f,
      roughness: 0.56,
      metalness: 0.34,
    });
    const orangeAccent = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.55,
      roughness: 0.32,
      metalness: 0.2,
    });
    const c4Tan = new THREE.MeshStandardMaterial({
      color: 0xb7a98c,
      roughness: 0.78,
      metalness: 0.05,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.5,
      roughness: 0.1,
      metalness: 0.85,
    });
    const gravGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.3,
    });
    const c4LedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const crimsonCloth = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const shieldBlue = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.5,
      metalness: 0.35,
    });
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    const registerModel = (
      key: ViewmodelModelKey,
      group: THREE.Group,
      pos: [number, number, number],
      rot: [number, number, number] = [0, 0, 0],
    ) => {
      group.position.set(pos[0], pos[1], pos[2]);
      group.rotation.set(rot[0], rot[1], rot[2]);
      group.visible = false;
      this.models.set(key, group);
      this.root.add(group);
    };

    const addFlash = (key: ViewmodelModelKey, parent: THREE.Group, pos: [number, number, number], r: number) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), flashMat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.visible = false;
      parent.add(m);
      this.flashes.set(key, m);
      return m;
    };

    // =========================================================================
    // 1. REVISED STEYR SCOUT .308 (Fluted barrel, rail, dual turrets, cheekpad)
    // =========================================================================
    const scout = new THREE.Group();
    const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.078, 0.64), oliveStock);
    sStock.position.set(0, -0.022, 0.07);
    scout.add(sStock);

    const sCheek = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.028, 0.2), darkPolymer);
    sCheek.position.set(0, 0.022, 0.26);
    scout.add(sCheek);

    const sGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.11, 0.075), darkPolymer);
    sGrip.position.set(0, -0.075, 0.16);
    sGrip.rotation.x = 0.28;
    scout.add(sGrip);

    const sMag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.058, 0.09), darkPolymer);
    sMag.position.set(0, -0.068, -0.01);
    scout.add(sMag);

    const sRecv = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.05, 0.36), gunmetal);
    sRecv.position.set(0, 0.032, -0.02);
    scout.add(sRecv);

    const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.42), darkSteel);
    sRail.position.set(0, 0.061, -0.14);
    scout.add(sRail);

    const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.018, 0.66, 14), darkSteel);
    sBarrel.rotation.x = Math.PI * 0.5;
    sBarrel.position.set(0, 0.036, -0.48);
    scout.add(sBarrel);

    const sMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.05, 12), gunmetal);
    sMuzzle.rotation.x = Math.PI * 0.5;
    sMuzzle.position.set(0, 0.036, -0.82);
    scout.add(sMuzzle);

    // Scope rings + tube + turrets + lens
    for (const zOff of [-0.14, 0.03]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.022, 12), darkSteel);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(0, 0.095, zOff);
      scout.add(ring);
    }
    const sScopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.34, 14), darkPolymer);
    sScopeTube.rotation.x = Math.PI * 0.5;
    sScopeTube.position.set(0, 0.095, -0.05);
    scout.add(sScopeTube);

    const sScopeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.022, 0.085, 14), darkPolymer);
    sScopeBell.rotation.x = Math.PI * 0.5;
    sScopeBell.position.set(0, 0.095, -0.24);
    scout.add(sScopeBell);

    const sTurretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.024, 10), gunmetal);
    sTurretTop.position.set(0, 0.12, -0.06);
    scout.add(sTurretTop);

    const sLens = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.008, 14), lensMat);
    sLens.rotation.x = Math.PI * 0.5;
    sLens.position.set(0, 0.095, 0.122);
    scout.add(sLens);

    this.scoutBoltHandle = new THREE.Group();
    const sBoltStem = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.012, 0.014), chromeSteel);
    const sBoltKnob = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), darkPolymer);
    sBoltKnob.position.set(0.024, -0.006, 0);
    this.scoutBoltHandle.add(sBoltStem, sBoltKnob);
    this.scoutBoltHandle.position.set(0.04, 0.042, 0.075);
    scout.add(this.scoutBoltHandle);

    addFlash('scout', scout, [0, 0.036, -0.86], 0.078);
    registerModel('scout', scout, [0.24, -0.22, -0.42]);

    // =========================================================================
    // 2. REVISED USP .45 TACTICAL (Reciprocating slide, sights, trigger guard)
    // =========================================================================
    const usp = new THREE.Group();
    this.uspSlide = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.044, 0.255), gunmetal);
    this.uspSlide.position.set(0, 0.034, -0.055);
    usp.add(this.uspSlide);

    // Iron sights & ejection port on slide
    const uspRearSight = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.016), darkSteel);
    uspRearSight.position.set(0, 0.026, 0.11);
    this.uspSlide.add(uspRearSight);
    const uspFrontSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.013, 0.016), orangeAccent);
    uspFrontSight.position.set(0, 0.026, -0.115);
    this.uspSlide.add(uspFrontSight);
    const uspPort = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.02, 0.052), chromeSteel);
    uspPort.position.set(0.022, 0.006, -0.01);
    this.uspSlide.add(uspPort);

    const uspFrame = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.24), darkPolymer);
    uspFrame.position.set(0, -0.002, -0.045);
    usp.add(uspFrame);

    const uspGuard = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.034, 0.068), darkPolymer);
    uspGuard.position.set(0, -0.032, -0.025);
    usp.add(uspGuard);

    const uspGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.135, 0.066), darkPolymer);
    uspGrip.position.set(0, -0.072, 0.046);
    uspGrip.rotation.x = 0.22;
    usp.add(uspGrip);

    const uspMagBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.018, 0.07), darkSteel);
    uspMagBase.position.set(0, -0.142, 0.064);
    uspMagBase.rotation.x = 0.22;
    usp.add(uspMagBase);

    const uspBarrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.035, 10), chromeSteel);
    uspBarrelTip.rotation.x = Math.PI * 0.5;
    uspBarrelTip.position.set(0, 0.034, -0.195);
    usp.add(uspBarrelTip);

    this.uspSuppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.225, 14), darkSteel);
    this.uspSuppressor.rotation.x = Math.PI * 0.5;
    this.uspSuppressor.position.set(0, 0.034, -0.31);
    usp.add(this.uspSuppressor);

    addFlash('usp', usp, [0, 0.034, -0.44], 0.05);
    registerModel('usp', usp, [0.21, -0.19, -0.36]);

    // =========================================================================
    // 3. REVISED COMBAT KNIFE (Fuller, guard, ribbed grip, pommel, clip-point)
    // =========================================================================
    const knife = new THREE.Group();
    const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.155, 12), darkPolymer);
    kHandle.rotation.x = Math.PI * 0.38;
    kHandle.position.set(0, -0.042, 0.042);
    knife.add(kHandle);

    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.003, 6, 12), gunmetal);
      rib.rotation.x = Math.PI * 0.38;
      rib.position.set(0, -0.068 + i * 0.019, 0.072 - i * 0.022);
      knife.add(rib);
    }

    const kPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.018, 0.022, 10), brassMat);
    kPommel.rotation.x = Math.PI * 0.38;
    kPommel.position.set(0, -0.088, 0.11);
    knife.add(kPommel);

    const kGuard = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.016, 0.024), brassMat);
    kGuard.position.set(0, 0.012, -0.014);
    knife.add(kGuard);

    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.038, 0.24), chromeSteel);
    kBlade.position.set(0, 0.038, -0.14);
    kBlade.rotation.x = -0.14;
    knife.add(kBlade);

    const kFuller = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.01, 0.16), darkSteel);
    kFuller.position.set(0, 0.044, -0.125);
    kFuller.rotation.x = -0.14;
    knife.add(kFuller);

    const kTip = new THREE.Mesh(new THREE.ConeGeometry(0.021, 0.075, 4), chromeSteel);
    kTip.rotation.x = -Math.PI * 0.5 - 0.14;
    kTip.rotation.z = Math.PI * 0.25;
    kTip.scale.set(0.28, 1, 1);
    kTip.position.set(0, 0.06, -0.295);
    knife.add(kTip);

    registerModel('knife', knife, [0.23, -0.2, -0.34], [0.14, 0.24, -0.18]);

    // =========================================================================
    // 4. NEW GRAVITY GUN (Slot 4: Zero-Point Energy Field Manipulator)
    // =========================================================================
    const grav = new THREE.Group();
    const gChassis = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.105, 0.38), gunmetal);
    gChassis.position.set(0, -0.01, -0.06);
    grav.add(gChassis);

    const gTopRail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.035, 0.28), orangeAccent);
    gTopRail.position.set(0, 0.056, -0.08);
    grav.add(gTopRail);

    const gCage = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.15, 14, 1, true), darkSteel);
    gCage.rotation.x = Math.PI * 0.5;
    gCage.position.set(0, 0.0, -0.31);
    grav.add(gCage);

    this.gravCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 1), gravGlowMat);
    this.gravCore.position.set(0, 0.0, -0.32);
    grav.add(this.gravCore);

    this.gravProngs = new THREE.Group();
    this.gravProngs.position.set(0, 0.0, -0.36);
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const prongPivot = new THREE.Group();
      prongPivot.rotation.z = ang;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.024, 0.18), darkSteel);
      arm.position.set(0, 0.072, -0.07);
      arm.rotation.x = -0.24;
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.08), orangeAccent);
      claw.position.set(0, 0.064, -0.17);
      claw.rotation.x = 0.42;
      prongPivot.add(arm, claw);
      this.gravProngs.add(prongPivot);
    }
    grav.add(this.gravProngs);
    registerModel('gravgun', grav, [0.25, -0.23, -0.4]);

    // =========================================================================
    // 5. HE GRENADE (Slot 5 — Preserved high-detail benchmark)
    // =========================================================================
    const grenade = new THREE.Group();
    const grenadeHull = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), grenadeOlive);
    grenadeHull.scale.set(1.0, 1.24, 1.0);
    this.grenadeBodyGroup.add(grenadeHull);

    const grenadeBand = new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.0055, 8, 18), orangeAccent);
    grenadeBand.rotation.x = Math.PI * 0.5;
    grenadeBand.position.y = 0.008;
    this.grenadeBodyGroup.add(grenadeBand);

    const fuseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.021, 0.032, 10), gunmetal);
    fuseCollar.position.set(0, 0.074, 0);
    this.grenadeBodyGroup.add(fuseCollar);

    const fuseHead = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.02, 0.026), chromeSteel);
    fuseHead.position.set(0.004, 0.095, 0);
    this.grenadeBodyGroup.add(fuseHead);

    this.grenadeSpoon = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.095, 0.02), gunmetal);
    this.grenadeSpoon.position.set(0.044, 0.045, 0);
    this.grenadeSpoon.rotation.z = -0.22;
    this.grenadeBodyGroup.add(this.grenadeSpoon);

    this.grenadePinRing = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0026, 8, 16), chromeSteel);
    this.grenadePinRing.position.set(-0.028, 0.092, 0.008);
    this.grenadePinRing.rotation.y = 0.35;
    this.grenadeBodyGroup.add(this.grenadePinRing);

    grenade.add(this.grenadeBodyGroup);
    registerModel('hegrenade', grenade, [0.22, -0.19, -0.34], [0.12, -0.28, 0.14]);

    // =========================================================================
    // 6. C4 EXPLOSIVE (Slot 6 — Terrorists)
    // =========================================================================
    const c4 = new THREE.Group();
    const c4Block = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.058, 0.21), c4Tan);
    c4.add(c4Block);

    for (const zOff of [-0.055, 0.055]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.166, 0.064, 0.022), darkPolymer);
      strap.position.set(0, 0, zOff);
      c4.add(strap);
    }
    const c4Module = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.02, 0.115), darkSteel);
    c4Module.position.set(0, 0.035, 0.01);
    c4.add(c4Module);

    const c4Screen = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.006, 0.028), lensMat);
    c4Screen.position.set(0, 0.046, -0.026);
    c4.add(c4Screen);

    this.c4Led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), c4LedMat);
    this.c4Led.position.set(0.032, 0.048, -0.026);
    c4.add(this.c4Led);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.012), chromeSteel);
        btn.position.set(-0.022 + c * 0.022, 0.047, 0.004 + r * 0.018);
        c4.add(btn);
      }
    }
    const c4Wire = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 6, 12, Math.PI), orangeAccent);
    c4Wire.position.set(-0.05, 0.032, -0.075);
    c4.add(c4Wire);

    registerModel('c4', c4, [0.16, -0.21, -0.34], [0.46, -0.22, 0.1]);

    // =========================================================================
    // 7. AK-47 (Wood stock/handguard, curved banana mag, gas tube, front sight)
    // =========================================================================
    const ak = new THREE.Group();
    const akRecv = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.32), darkSteel);
    akRecv.position.set(0, 0.015, 0.02);
    ak.add(akRecv);

    const akStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.088, 0.28), woodMat);
    akStock.position.set(0, -0.015, 0.3);
    akStock.rotation.x = -0.14;
    ak.add(akStock);

    const akGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.058), woodMat);
    akGrip.position.set(0, -0.068, 0.12);
    akGrip.rotation.x = 0.3;
    ak.add(akGrip);

    const akHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.058, 0.24), woodMat);
    akHandguard.position.set(0, 0.016, -0.25);
    ak.add(akHandguard);

    const akGasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 10), gunmetal);
    akGasTube.rotation.x = Math.PI * 0.5;
    akGasTube.position.set(0, 0.052, -0.28);
    ak.add(akGasTube);

    const akBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.42, 12), darkSteel);
    akBarrel.rotation.x = Math.PI * 0.5;
    akBarrel.position.set(0, 0.026, -0.52);
    ak.add(akBarrel);

    const akFrontPost = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.048, 0.022), darkSteel);
    akFrontPost.position.set(0, 0.056, -0.68);
    ak.add(akFrontPost);

    // Iconic curved banana magazine
    const akMagTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.12, 0.072), darkSteel);
    akMagTop.position.set(0, -0.072, -0.085);
    akMagTop.rotation.x = -0.18;
    ak.add(akMagTop);
    const akMagBot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.12, 0.068), darkSteel);
    akMagBot.position.set(0, -0.175, -0.128);
    akMagBot.rotation.x = -0.46;
    ak.add(akMagBot);

    addFlash('ak47', ak, [0, 0.028, -0.76], 0.082);
    registerModel('ak47', ak, [0.24, -0.22, -0.44]);

    // =========================================================================
    // 8. M4A1 CARBINE (Quad rail, carry handle, STANAG mag, detachable suppressor)
    // =========================================================================
    const m4 = new THREE.Group();
    const m4Recv = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.072, 0.28), darkSteel);
    m4Recv.position.set(0, 0.016, 0.02);
    m4.add(m4Recv);

    const m4CarryTop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.22), darkSteel);
    m4CarryTop.position.set(0, 0.082, 0.02);
    m4.add(m4CarryTop);
    for (const zOff of [-0.075, 0.11]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.036, 0.026), darkSteel);
      pillar.position.set(0, 0.064, zOff);
      m4.add(pillar);
    }

    const m4StockTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 10), gunmetal);
    m4StockTube.rotation.x = Math.PI * 0.5;
    m4StockTube.position.set(0, 0.02, 0.27);
    m4.add(m4StockTube);

    const m4Butt = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.115, 0.12), darkPolymer);
    m4Butt.position.set(0, -0.01, 0.34);
    m4.add(m4Butt);

    const m4Grip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.056), darkPolymer);
    m4Grip.position.set(0, -0.068, 0.1);
    m4Grip.rotation.x = 0.28;
    m4.add(m4Grip);

    const m4Mag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.16, 0.07), gunmetal);
    m4Mag.position.set(0, -0.095, -0.055);
    m4Mag.rotation.x = -0.14;
    m4.add(m4Mag);

    const m4Rail = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.27, 8), darkPolymer);
    m4Rail.rotation.x = Math.PI * 0.5;
    m4Rail.position.set(0, 0.024, -0.25);
    m4.add(m4Rail);

    const m4Barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.28, 12), darkSteel);
    m4Barrel.rotation.x = Math.PI * 0.5;
    m4Barrel.position.set(0, 0.024, -0.5);
    m4.add(m4Barrel);

    const m4SightA = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.032), darkSteel);
    m4SightA.position.set(0, 0.058, -0.42);
    m4.add(m4SightA);

    this.m4Suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 14), darkPolymer);
    this.m4Suppressor.rotation.x = Math.PI * 0.5;
    this.m4Suppressor.position.set(0, 0.024, -0.74);
    m4.add(this.m4Suppressor);

    addFlash('m4a1', m4, [0, 0.024, -0.88], 0.065);
    registerModel('m4a1', m4, [0.24, -0.22, -0.44]);

    // =========================================================================
    // 9. AWP MAGNUM SNIPER (Thumbhole olive chassis, brake, large scope)
    // =========================================================================
    const awp = new THREE.Group();
    const awpChassis = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.092, 0.72), oliveStock);
    awpChassis.position.set(0, -0.024, 0.06);
    awp.add(awpChassis);

    const awpRecv = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.056, 0.38), darkSteel);
    awpRecv.position.set(0, 0.036, -0.02);
    awp.add(awpRecv);

    const awpMag = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.092, 0.11), darkPolymer);
    awpMag.position.set(0, -0.095, -0.04);
    awp.add(awpMag);

    const awpBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.76, 14), darkSteel);
    awpBarrel.rotation.x = Math.PI * 0.5;
    awpBarrel.position.set(0, 0.038, -0.56);
    awp.add(awpBarrel);

    const awpBrake = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.034, 0.08), gunmetal);
    awpBrake.position.set(0, 0.038, -0.96);
    awp.add(awpBrake);

    const awpScope = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 16), darkPolymer);
    awpScope.rotation.x = Math.PI * 0.5;
    awpScope.position.set(0, 0.106, -0.06);
    awp.add(awpScope);

    const awpBell = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.11, 16), darkPolymer);
    awpBell.rotation.x = Math.PI * 0.5;
    awpBell.position.set(0, 0.106, -0.29);
    awp.add(awpBell);

    const awpLens = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.008, 14), lensMat);
    awpLens.rotation.x = Math.PI * 0.5;
    awpLens.position.set(0, 0.106, 0.152);
    awp.add(awpLens);

    this.awpBoltHandle = new THREE.Group();
    const awpBoltBar = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.016), chromeSteel);
    const awpBoltBall = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), darkPolymer);
    awpBoltBall.position.set(0.028, -0.008, 0);
    this.awpBoltHandle.add(awpBoltBar, awpBoltBall);
    this.awpBoltHandle.position.set(0.046, 0.046, 0.08);
    awp.add(this.awpBoltHandle);

    addFlash('awp', awp, [0, 0.038, -1.02], 0.11);
    registerModel('awp', awp, [0.25, -0.23, -0.44]);

    // =========================================================================
    // 10. FAMAS (Bullpup carry-handle profile)
    // =========================================================================
    const famas = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.088, 0.56), darkPolymer);
    fBody.position.set(0, -0.008, 0.02);
    famas.add(fBody);
    const fHandle = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.022, 0.44), darkPolymer);
    fHandle.position.set(0, 0.082, -0.02);
    famas.add(fHandle);
    for (const zOff of [-0.21, 0.18]) {
      const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.048, 0.032), darkPolymer);
      fPost.position.set(0, 0.055, zOff);
      famas.add(fPost);
    }
    const fBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.28, 12), darkSteel);
    fBarrel.rotation.x = Math.PI * 0.5;
    fBarrel.position.set(0, 0.014, -0.39);
    famas.add(fBarrel);
    const fMag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.14, 0.068), gunmetal);
    fMag.position.set(0, -0.1, 0.18);
    famas.add(fMag);
    addFlash('famas', famas, [0, 0.014, -0.56], 0.07);
    registerModel('famas', famas, [0.24, -0.22, -0.42]);

    // =========================================================================
    // 11. GLOCK-18 & DESERT EAGLE .50 AE
    // =========================================================================
    const glock = new THREE.Group();
    const glSlide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.04, 0.23), darkSteel);
    glSlide.position.set(0, 0.03, -0.045);
    glock.add(glSlide);
    const glFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.028, 0.22), darkPolymer);
    glFrame.position.set(0, -0.002, -0.04);
    glock.add(glFrame);
    const glGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.128, 0.064), darkPolymer);
    glGrip.position.set(0, -0.068, 0.045);
    glGrip.rotation.x = 0.26;
    glock.add(glGrip);
    addFlash('glock18', glock, [0, 0.03, -0.19], 0.045);
    registerModel('glock18', glock, [0.21, -0.19, -0.36]);

    const deagle = new THREE.Group();
    const dSlide = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.054, 0.31), chromeSteel);
    dSlide.position.set(0, 0.038, -0.075);
    deagle.add(dSlide);
    const dRib = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.22), gunmetal);
    dRib.position.set(0, 0.07, -0.11);
    deagle.add(dRib);
    const dGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.145, 0.078), darkPolymer);
    dGrip.position.set(0, -0.066, 0.048);
    dGrip.rotation.x = 0.24;
    deagle.add(dGrip);
    addFlash('deagle', deagle, [0, 0.04, -0.26], 0.075);
    registerModel('deagle', deagle, [0.21, -0.19, -0.37]);

    // =========================================================================
    // 12. M3 SHOTGUN, MP5 NAVY, M249 SAW
    // =========================================================================
    const m3 = new THREE.Group();
    const m3Recv = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.072, 0.28), darkSteel);
    m3Recv.position.set(0, 0.01, 0.04);
    m3.add(m3Recv);
    const m3Stock = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.088, 0.3), darkPolymer);
    m3Stock.position.set(0, -0.02, 0.3);
    m3Stock.rotation.x = -0.12;
    m3.add(m3Stock);
    const m3Barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.62, 12), darkSteel);
    m3Barrel.rotation.x = Math.PI * 0.5;
    m3Barrel.position.set(0, 0.03, -0.38);
    m3.add(m3Barrel);
    const m3Tube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 12), gunmetal);
    m3Tube.rotation.x = Math.PI * 0.5;
    m3Tube.position.set(0, 0.0, -0.35);
    m3.add(m3Tube);
    const m3Pump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 12), darkPolymer);
    m3Pump.rotation.x = Math.PI * 0.5;
    m3Pump.position.set(0, -0.002, -0.34);
    m3.add(m3Pump);
    addFlash('m3', m3, [0, 0.03, -0.72], 0.095);
    registerModel('m3', m3, [0.24, -0.22, -0.44]);

    const mp5 = new THREE.Group();
    const mpBody = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.068, 0.34), darkSteel);
    mpBody.position.set(0, 0.015, -0.02);
    mp5.add(mpBody);
    const mpHand = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 12), darkPolymer);
    mpHand.rotation.x = Math.PI * 0.5;
    mpHand.position.set(0, 0.012, -0.28);
    mp5.add(mpHand);
    const mpBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), gunmetal);
    mpBarrel.rotation.x = Math.PI * 0.5;
    mpBarrel.position.set(0, 0.02, -0.42);
    mp5.add(mpBarrel);
    const mpMag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.17, 0.044), darkSteel);
    mpMag.position.set(0, -0.095, -0.14);
    mpMag.rotation.x = -0.22;
    mp5.add(mpMag);
    addFlash('mp5', mp5, [0, 0.02, -0.52], 0.06);
    registerModel('mp5', mp5, [0.23, -0.21, -0.4]);

    const m249 = new THREE.Group();
    const lmgBody = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.105, 0.44), darkSteel);
    lmgBody.position.set(0, 0.01, -0.02);
    m249.add(lmgBody);
    const lmgBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.135, 0.14), oliveStock);
    lmgBox.position.set(-0.02, -0.105, -0.06);
    m249.add(lmgBox);
    const lmgBelt = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.065), brassMat);
    lmgBelt.position.set(-0.055, 0.01, -0.06);
    lmgBelt.rotation.z = 0.45;
    m249.add(lmgBelt);
    const lmgShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.36, 12), gunmetal);
    lmgShroud.rotation.x = Math.PI * 0.5;
    lmgShroud.position.set(0, 0.025, -0.4);
    m249.add(lmgShroud);
    const lmgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.24, 12), darkSteel);
    lmgBarrel.rotation.x = Math.PI * 0.5;
    lmgBarrel.position.set(0, 0.025, -0.66);
    m249.add(lmgBarrel);
    addFlash('m249', m249, [0, 0.025, -0.82], 0.095);
    registerModel('m249', m249, [0.26, -0.24, -0.44]);

    // =========================================================================
    // 13. MEDIEVAL MODE GEAR (Longbow, Heater Shield, Claymore, War Banner)
    // =========================================================================
    // Huntsman Longbow
    const bow = new THREE.Group();
    const bowArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.016, 8, 22, Math.PI * 0.85),
      woodMat,
    );
    bowArc.rotation.z = -Math.PI * 0.425;
    bowArc.rotation.y = Math.PI * 0.5;
    bowArc.position.set(0, 0, -0.05);
    bow.add(bowArc);

    const bowGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.11, 10), darkPolymer);
    bowGrip.position.set(0, 0, -0.37);
    bow.add(bowGrip);

    const bowString = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.62, 6), chromeSteel);
    bowString.position.set(0, 0, -0.13);
    bow.add(bowString);

    this.bowArrowGroup = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.54, 8), woodMat);
    shaft.rotation.x = Math.PI * 0.5;
    shaft.position.set(0.02, 0.01, -0.34);
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 4), chromeSteel);
    arrowHead.rotation.x = -Math.PI * 0.5;
    arrowHead.position.set(0.02, 0.01, -0.62);
    const fletching = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.075), crimsonCloth);
    fletching.position.set(0.02, 0.01, -0.1);
    this.bowArrowGroup.add(shaft, arrowHead, fletching);
    bow.add(this.bowArrowGroup);
    registerModel('longbow', bow, [0.22, -0.14, -0.26], [0, 0.14, 0.18]);

    // Chargin' Heater Shield
    const shield = new THREE.Group();
    const shPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.028), shieldBlue);
    shield.add(shPlate);
    const shRim = new THREE.Mesh(new THREE.BoxGeometry(0.345, 0.405, 0.02), chromeSteel);
    shRim.position.z = 0.003;
    shield.add(shRim);
    const shBoss = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), brassMat);
    shBoss.scale.set(1, 1, 0.55);
    shBoss.position.set(0, 0.02, -0.022);
    shield.add(shBoss);
    const shCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.036, 0.032), brassMat);
    shCrossH.position.set(0, 0.02, -0.004);
    const shCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.032), brassMat);
    shCrossV.position.set(0, 0, -0.004);
    shield.add(shCrossH, shCrossV);
    registerModel('shield', shield, [-0.2, -0.18, -0.38], [0.08, 0.48, -0.06]);

    // Highland Claymore Broadsword
    const sword = new THREE.Group();
    const swHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.22, 10), woodMat);
    swHilt.position.set(0, -0.11, 0.02);
    sword.add(swHilt);
    const swPommel = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), brassMat);
    swPommel.position.set(0, -0.23, 0.02);
    sword.add(swPommel);
    const swGuard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.028), brassMat);
    swGuard.position.set(0, 0.01, 0.02);
    sword.add(swGuard);
    const swBlade = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.64, 0.012), chromeSteel);
    swBlade.position.set(0, 0.34, 0.02);
    sword.add(swBlade);
    const swFuller = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.48, 0.015), darkSteel);
    swFuller.position.set(0, 0.29, 0.02);
    sword.add(swFuller);
    const swTip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 4), chromeSteel);
    swTip.scale.set(1, 1, 0.3);
    swTip.position.set(0, 0.71, 0.02);
    sword.add(swTip);
    registerModel('broadsword', sword, [0.27, -0.26, -0.36], [-0.52, 0.28, 0.18]);

    // Warlord Rally Banner
    const banner = new THREE.Group();
    const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.72, 10), woodMat);
    bPole.position.set(0, 0.12, 0);
    banner.add(bPole);
    const bCross = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8), brassMat);
    bCross.rotation.z = Math.PI * 0.5;
    bCross.position.set(0, 0.42, 0);
    banner.add(bCross);
    this.bannerCloth = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.34, 4, 4), crimsonCloth);
    this.bannerCloth.position.set(0, 0.24, 0.015);
    banner.add(this.bannerCloth);
    const bFinial = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.075, 6), brassMat);
    bFinial.position.set(0, 0.51, 0);
    banner.add(bFinial);
    registerModel('banner', banner, [0.26, -0.28, -0.38], [-0.15, -0.32, 0.08]);

    this.setActiveWeapon('scout', 1);
  }

  public setActiveSlot(slot: number): void {
    this.activeSlot = slot;
    if (slot === 4) {
      this.activeModel = 'gravgun';
    }
    this.syncVisibility();
  }

  public setActiveWeapon(model: ViewmodelModelKey, slot: number): void {
    this.activeModel = model;
    this.activeSlot = slot;
    this.syncVisibility();
  }

  public setUspSilenced(silenced: boolean): void {
    this.uspSuppressor.visible = silenced;
    const f = this.flashes.get('usp');
    if (f) f.position.z = silenced ? -0.44 : -0.22;
  }

  public setM4Silenced(silenced: boolean): void {
    this.m4Suppressor.visible = silenced;
    const f = this.flashes.get('m4a1');
    if (f) f.position.z = silenced ? -0.88 : -0.66;
  }

  public setScoped(scoped: boolean): void {
    this.scoped = scoped;
    this.syncVisibility();
  }

  public setGrenadeCount(count: number): void {
    this.grenadeCount = Math.max(0, Math.round(count));
    this.syncVisibility();
  }

  public setC4Owned(owned: boolean): void {
    this.c4Owned = owned;
    this.syncVisibility();
  }

  public setC4PlantProgress(progress: number): void {
    this.c4PlantProgress = Math.max(0, Math.min(1, progress));
  }

  public setGravityGunHolding(holding: boolean): void {
    this.gravHolding = holding;
  }

  public setBowCharge(charge: number): void {
    this.bowCharge = Math.max(0, Math.min(1, charge));
  }

  public setBannerActive(active: boolean): void {
    this.bannerActive = active;
  }

  private syncVisibility(): void {
    for (const [key, grp] of this.models.entries()) {
      if (key !== this.activeModel) {
        grp.visible = false;
        continue;
      }
      if (this.scoped && (key === 'scout' || key === 'awp')) {
        grp.visible = false;
      } else if (key === 'hegrenade') {
        grp.visible = this.grenadeCount > 0 || this.grenadeAnimTimer > 0;
      } else if (key === 'c4') {
        grp.visible = this.c4Owned;
      } else {
        grp.visible = true;
      }
    }
  }

  public triggerDeploy(): void {
    this.deployTimer = 0.24;
    this.reloadTimer = 0;
    this.grenadeAnimTimer = 0;
    this.resetGrenadeParts();
    this.syncVisibility();
  }

  public triggerFire(slotOrModel: number | ViewmodelModelKey, silenced = false): void {
    const model = typeof slotOrModel === 'string' ? slotOrModel : this.activeModel;
    const isHeavySniper = model === 'awp' || model === 'scout' || model === 'm3';
    this.recoilKick = isHeavySniper ? 0.13 : model === 'ak47' || model === 'deagle' ? 0.08 : 0.05;
    this.recoilPitch = isHeavySniper ? 0.24 : model === 'ak47' || model === 'deagle' ? 0.14 : 0.085;
    this.flashTimer = silenced ? 0.022 : 0.048;

    if (model === 'scout' || model === 'awp') {
      this.boltCycleTimer = 0.78;
    }
    if (model === 'usp') {
      this.slideBlowbackTimer = 0.12;
    }
  }

  public triggerKnifeAttack(heavy: boolean): void {
    this.meleeHeavy = heavy;
    this.meleeAnimDuration = heavy ? 0.36 : 0.22;
    this.meleeAnimTimer = this.meleeAnimDuration;
  }

  public triggerGrenadeThrow(underhand = false): void {
    this.grenadeUnderhand = underhand;
    this.grenadeAnimDuration = underhand ? 0.56 : 0.64;
    this.grenadeAnimTimer = this.grenadeAnimDuration;
    this.deployTimer = 0;
    this.syncVisibility();
  }

  public triggerReload(durationSec = 1.15): void {
    this.reloadDuration = durationSec;
    this.reloadTimer = durationSec;
  }

  private resetGrenadeParts(): void {
    this.grenadeBodyGroup.visible = true;
    this.grenadePinRing.visible = true;
    this.grenadePinRing.position.set(-0.028, 0.092, 0.008);
    this.grenadePinRing.rotation.set(0, 0.35, 0);
    this.grenadeSpoon.position.set(0.044, 0.045, 0);
    this.grenadeSpoon.rotation.set(0, 0, -0.22);
  }

  public update(
    dt: number,
    spdXY: number,
    grounded: boolean,
    strafeA: boolean,
    strafeD: boolean,
    swayX: number,
    swayY: number,
  ): void {
    const moveFactor = grounded ? Math.min(1, spdXY / 260) : 0.14;
    this.bobPhase += dt * (grounded ? 8.5 : 2.6);

    const bobX = Math.cos(this.bobPhase) * 0.011 * moveFactor;
    const bobY = Math.abs(Math.sin(this.bobPhase)) * -0.014 * moveFactor;
    const strafeRoll = (strafeA ? 0.055 : 0) + (strafeD ? -0.055 : 0);

    if (this.deployTimer > 0) this.deployTimer = Math.max(0, this.deployTimer - dt);
    this.recoilKick *= Math.pow(0.00025, dt);
    this.recoilPitch *= Math.pow(0.0004, dt);

    // Muzzle flash
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      const showFlash = this.flashTimer > 0 && !this.scoped;
      for (const [k, mesh] of this.flashes.entries()) {
        mesh.visible = showFlash && k === this.activeModel;
        if (mesh.visible) {
          mesh.scale.setScalar(0.75 + Math.random() * 0.55);
          mesh.rotation.z = Math.random() * Math.PI;
        }
      }
    } else {
      for (const mesh of this.flashes.values()) mesh.visible = false;
    }

    // USP reciprocating slide
    if (this.slideBlowbackTimer > 0) {
      this.slideBlowbackTimer = Math.max(0, this.slideBlowbackTimer - dt);
      const back = Math.sin((this.slideBlowbackTimer / 0.12) * Math.PI) * 0.036;
      this.uspSlide.position.z = -0.055 + back;
    } else {
      this.uspSlide.position.z = -0.055;
    }

    // Sniper bolt cycling (Scout + AWP)
    if (this.boltCycleTimer > 0) {
      this.boltCycleTimer = Math.max(0, this.boltCycleTimer - dt);
      const phase = 1 - this.boltCycleTimer / 0.78;
      const pull = phase > 0.3 && phase < 0.85 ? Math.sin(((phase - 0.3) / 0.55) * Math.PI) : 0;
      this.scoutBoltHandle.position.set(0.04 + pull * 0.018, 0.042 + pull * 0.025, 0.075 + pull * 0.085);
      this.awpBoltHandle.position.set(0.046 + pull * 0.02, 0.046 + pull * 0.026, 0.08 + pull * 0.095);
    } else {
      this.scoutBoltHandle.position.set(0.04, 0.042, 0.075);
      this.awpBoltHandle.position.set(0.046, 0.046, 0.08);
    }

    // Gravity Gun plasma core & rotating prongs
    if (this.activeModel === 'gravgun') {
      const spin = this.gravHolding ? 5.5 : 1.1;
      this.gravCore.rotation.y += dt * spin;
      this.gravCore.rotation.x += dt * (spin * 0.7);
      this.gravCore.scale.setScalar(this.gravHolding ? 1.18 + Math.sin(this.bobPhase * 3) * 0.12 : 0.95);
      this.gravProngs.rotation.z += dt * (this.gravHolding ? 2.4 : 0.35);
    }

    // C4 LED blink
    if (this.activeModel === 'c4') {
      const rate = this.c4PlantProgress > 0 ? 18 : 3.5;
      const pulse = Math.sin(this.bobPhase * rate) > 0;
      (this.c4Led.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse ? 2.4 : 0.2;
    }

    // Huntsman Longbow draw-back
    if (this.activeModel === 'longbow') {
      this.bowArrowGroup.position.z = this.bowCharge * 0.16;
    }

    // War Banner cloth sway
    if (this.activeModel === 'banner') {
      this.bannerCloth.rotation.y = Math.sin(this.bobPhase * (this.bannerActive ? 4 : 1.4)) * 0.18;
    }

    // Reload dip
    let reloadDipY = 0;
    let reloadRoll = 0;
    if (this.reloadTimer > 0) {
      this.reloadTimer = Math.max(0, this.reloadTimer - dt);
      const p = 1 - this.reloadTimer / Math.max(0.01, this.reloadDuration);
      const arc = Math.sin(p * Math.PI);
      reloadDipY = -0.15 * arc;
      reloadRoll = 0.52 * arc;
    }

    // Melee / Shield Bash swing kinematics
    let animOffX = 0;
    let animOffY = 0;
    let animOffZ = 0;
    let animRotX = 0;
    let animRotY = 0;
    let animRotZ = 0;

    if (
      this.meleeAnimTimer > 0 &&
      (this.activeModel === 'knife' ||
        this.activeModel === 'broadsword' ||
        this.activeModel === 'shield')
    ) {
      this.meleeAnimTimer = Math.max(0, this.meleeAnimTimer - dt);
      const p = 1 - this.meleeAnimTimer / Math.max(0.01, this.meleeAnimDuration);
      const swing = Math.sin(p * Math.PI);
      if (this.activeModel === 'shield') {
        animOffX = 0.14 * swing;
        animOffZ = -0.22 * swing;
        animRotY = -0.35 * swing;
      } else if (this.meleeHeavy) {
        animOffX = -0.14 * swing;
        animOffY = 0.04 * swing;
        animOffZ = -0.28 * swing;
        animRotX = -0.68 * swing;
        animRotY = 0.28 * swing;
      } else {
        animOffX = -0.26 * swing;
        animOffY = -0.05 * swing;
        animOffZ = -0.12 * swing;
        animRotY = 0.88 * swing;
        animRotZ = 0.65 * swing;
      }
    }

    // C4 plant keying animation
    if (this.activeModel === 'c4' && this.c4PlantProgress > 0) {
      animOffY = -0.06 - Math.sin(this.c4PlantProgress * Math.PI * 10) * 0.012;
      animRotX = -0.28;
    }

    // HE Grenade pin-pull -> throw -> re-draw
    if (this.grenadeAnimTimer > 0 && this.activeModel === 'hegrenade') {
      this.grenadeAnimTimer = Math.max(0, this.grenadeAnimTimer - dt);
      const p = 1 - this.grenadeAnimTimer / Math.max(0.01, this.grenadeAnimDuration);
      if (p < 0.28) {
        const ease = Math.sin((p / 0.28) * Math.PI * 0.5);
        this.grenadeBodyGroup.visible = true;
        this.grenadePinRing.visible = true;
        this.grenadePinRing.position.set(-0.028 - ease * 0.09, 0.092 + ease * 0.02, 0.008 + ease * 0.02);
        this.grenadeSpoon.rotation.set(0, 0, -0.22 - ease * 0.14);
        animOffY = (this.grenadeUnderhand ? -0.09 : 0.08) * ease;
        animOffZ = (this.grenadeUnderhand ? 0.07 : 0.11) * ease;
        animRotX = (this.grenadeUnderhand ? -0.35 : 0.52) * ease;
      } else if (p < 0.6) {
        const k = (p - 0.28) / 0.32;
        const whip = Math.sin(k * Math.PI * 0.5);
        this.grenadePinRing.visible = false;
        this.grenadeSpoon.rotation.set(0, 0, -0.58);
        this.grenadeBodyGroup.visible = k < 0.45;
        animOffZ = 0.08 - 0.32 * whip;
        animRotX = 0.45 - 1.1 * whip;
      } else {
        const k = (p - 0.6) / 0.4;
        this.resetGrenadeParts();
        this.grenadeBodyGroup.visible = this.grenadeCount > 0;
        const rise = 1 - k;
        animOffY = -0.24 * rise * rise;
        animRotX = -0.4 * rise;
      }
      if (this.grenadeAnimTimer === 0) {
        this.resetGrenadeParts();
        this.syncVisibility();
      }
    } else if (this.activeModel === 'hegrenade') {
      this.resetGrenadeParts();
    }

    const deployNorm = this.deployTimer / 0.24;
    const deployDrop = deployNorm * deployNorm * -0.24;

    this.root.position.set(
      bobX + swayX + animOffX,
      bobY + swayY + deployDrop + reloadDipY + animOffY,
      this.recoilKick + animOffZ,
    );
    this.root.rotation.set(
      this.recoilPitch - deployNorm * 0.45 + animRotX,
      swayX * 1.4 + animRotY,
      strafeRoll + reloadRoll + animRotZ,
    );
  }
}

;;//SurfAudioEngine.ts
// src/audio/SurfAudioEngine.ts
import { computeAngleVectors, RigidBodyKind, Vec3 } from '../physics/GoldSrcPhysicsEngine';

/** 1 Hammer unit = 0.01905 meters -> Speed of sound 343 m/s ≈ 18005.25 Hammer u/s */
const HAMMER_TO_METERS = 0.01905;
const SPEED_OF_SOUND_HU = 343 / HAMMER_TO_METERS;

export interface ListenerKinematics {
  pos: Vec3;
  vel: Vec3;
  yaw: number;
  /** Camera pitch (+up); converted internally to Source pitch (+down) */
  pitch: number;
}

interface SpatialCue {
  gain: number;
  pan: number;
  dopplerRatio: number;
  lowpassHz: number;
}

export class SurfAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private ready = false;
  private noiseBuf: AudioBuffer | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private slideGain: GainNode | null = null;
  private slideFilter: BiquadFilterNode | null = null;
  private loggedNanWarning = false;

  private listener: ListenerKinematics = {
    pos: { x: 0, y: 0, z: 0 },
    vel: { x: 0, y: 0, z: 0 },
    yaw: 0,
    pitch: 0,
  };

  public unlock(): void {
    if (this.ready) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();

      const len = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuf = noiseBuf;

      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = noiseBuf;
      windSrc.loop = true;
      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 320;
      this.windFilter.Q.value = 1.3;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;
      windSrc.connect(this.windFilter).connect(this.windGain).connect(this.ctx.destination);
      windSrc.start();

      const slideSrc = this.ctx.createBufferSource();
      slideSrc.buffer = noiseBuf;
      slideSrc.loop = true;
      this.slideFilter = this.ctx.createBiquadFilter();
      this.slideFilter.type = 'bandpass';
      this.slideFilter.frequency.value = 220;
      this.slideFilter.Q.value = 4.5;
      this.slideGain = this.ctx.createGain();
      this.slideGain.gain.value = 0;
      slideSrc.connect(this.slideFilter).connect(this.slideGain).connect(this.ctx.destination);
      slideSrc.start();

      this.ready = true;
    } catch (err) {
      console.warn('Web Audio initialization skipped:', err);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted && this.ready && this.ctx && this.windGain && this.slideGain) {
      const t = this.ctx.currentTime;
      this.windGain.gain.setTargetAtTime(0, t, 0.04);
      this.slideGain.gain.setTargetAtTime(0, t, 0.04);
    }
  }

  public updateListener(kinematics: ListenerKinematics): void {
    const { pos, vel, yaw, pitch } = kinematics;
    if (
      !Number.isFinite(pos.x) ||
      !Number.isFinite(pos.y) ||
      !Number.isFinite(pos.z) ||
      !Number.isFinite(vel.x) ||
      !Number.isFinite(vel.y) ||
      !Number.isFinite(vel.z) ||
      !Number.isFinite(yaw) ||
      !Number.isFinite(pitch)
    ) {
      if (!this.loggedNanWarning) {
        this.loggedNanWarning = true;
        console.error('[SurfAudioEngine] Non-finite listener kinematics:', kinematics);
      }
      return;
    }
    this.listener = kinematics;
  }

  private computeSpatialCue(
    sourcePos?: Vec3,
    sourceVel: Vec3 = { x: 0, y: 0, z: 0 },
    refDistHu = 240,
  ): SpatialCue {
    const fallback: SpatialCue = { gain: 1, pan: 0, dopplerRatio: 1, lowpassHz: 18000 };
    if (!sourcePos) return fallback;

    const dx = sourcePos.x - this.listener.pos.x;
    const dy = sourcePos.y - this.listener.pos.y;
    const dz = sourcePos.z - this.listener.pos.z;
    const distHu = Math.hypot(dx, dy, dz);

    if (!Number.isFinite(distHu)) return fallback;
    if (distHu < 8) return fallback;

    const dirX = dx / distHu;
    const dirY = dy / distHu;
    const dirZ = dz / distHu;

    const { right } = computeAngleVectors(-this.listener.pitch, this.listener.yaw, 0);
    const rawPan = dirX * right.x + dirY * right.y + dirZ * right.z;
    const pan = Number.isFinite(rawPan) ? Math.max(-1, Math.min(1, rawPan)) : 0;

    const distM = distHu * HAMMER_TO_METERS;
    const refM = Math.max(1.5, refDistHu * HAMMER_TO_METERS);
    const rawGain = 1 / (1 + Math.pow(distM / refM, 1.35));
    const gain = Number.isFinite(rawGain) ? Math.max(0.03, Math.min(1, rawGain)) : 1;

    const vListenerAlong =
      this.listener.vel.x * dirX + this.listener.vel.y * dirY + this.listener.vel.z * dirZ;
    const vSourceAlong = sourceVel.x * dirX + sourceVel.y * dirY + sourceVel.z * dirZ;
    const rawDoppler =
      (SPEED_OF_SOUND_HU + vListenerAlong) / Math.max(2000, SPEED_OF_SOUND_HU + vSourceAlong);
    const dopplerRatio = Number.isFinite(rawDoppler)
      ? Math.max(0.72, Math.min(1.38, rawDoppler))
      : 1;

    const rawLp = 18000 * Math.exp(-distM * 0.022);
    const lowpassHz = Number.isFinite(rawLp) ? Math.max(1400, rawLp) : 18000;

    return { gain, pan, dopplerRatio, lowpassHz };
  }

  private createSpatialOut(cue: SpatialCue): AudioNode {
    const ctx = this.ctx!;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Number.isFinite(cue.lowpassHz) ? cue.lowpassHz : 18000;

    const gain = ctx.createGain();
    gain.gain.value = Number.isFinite(cue.gain) ? cue.gain : 1;

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Number.isFinite(cue.pan) ? cue.pan : 0;
      lp.connect(gain).connect(panner).connect(ctx.destination);
    } else {
      lp.connect(gain).connect(ctx.destination);
    }
    return lp;
  }

  public updateContinuous(
    speed3D: number,
    isSurfing: boolean,
    isPaused: boolean,
    surfNormalZ = 0,
  ): void {
    if (
      !this.ready ||
      !this.ctx ||
      !this.windGain ||
      !this.windFilter ||
      !this.slideGain ||
      !this.slideFilter
    ) {
      return;
    }

    const t = this.ctx.currentTime;
    if (this.muted || isPaused) {
      this.windGain.gain.setTargetAtTime(0, t, 0.05);
      this.slideGain.gain.setTargetAtTime(0, t, 0.05);
      return;
    }

    const windNorm = Math.max(0, Math.min(1, (speed3D - 450) / 3050));
    this.windGain.gain.setTargetAtTime(windNorm * windNorm * 0.2, t, 0.06);
    this.windFilter.frequency.setTargetAtTime(260 + windNorm * 1550, t, 0.06);

    const slopeFactor = isSurfing ? Math.max(0.4, 1.15 - surfNormalZ) : 0;
    const slideTarget = isSurfing ? Math.min(0.13, (0.025 + windNorm * 0.095) * slopeFactor) : 0;
    this.slideGain.gain.setTargetAtTime(slideTarget, t, 0.04);
    this.slideFilter.frequency.setTargetAtTime(160 + windNorm * 460 * slopeFactor, t, 0.05);
  }

  public playLand(impactSpeed: number): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const intensity = Math.min(1, Math.max(0.18, impactSpeed / 650));

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105 + intensity * 25, t);
    osc.frequency.exponentialRampToValueAtTime(36, t + 0.095);
    gain.gain.setValueAtTime(0.24 * intensity, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.115);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.125);
  }

  public playJump(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(215, t + 0.055);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playBoost(): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(280, t);
    filter.frequency.exponentialRampToValueAtTime(2400, t + 0.28);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.36);

    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.24);
    og.gain.setValueAtTime(0.11, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(og).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  public playExplosion(origin: Vec3, radius: number): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const cue = this.computeSpatialCue(origin, { x: 0, y: 0, z: 0 }, Math.max(360, radius * 0.65));
    const out = this.createSpatialOut(cue);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(950 * cue.dopplerRatio, t);
    lp.frequency.exponentialRampToValueAtTime(95, t + 0.55);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.45, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
    src.connect(lp).connect(ng).connect(out);
    src.start(t);
    src.stop(t + 0.65);

    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118 * cue.dopplerRatio, t);
    sub.frequency.exponentialRampToValueAtTime(26, t + 0.42);
    sg.gain.setValueAtTime(0.42, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    sub.connect(sg).connect(out);
    sub.start(t);
    sub.stop(t + 0.5);
  }

  public playScoutShot(): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, t);
    bp.frequency.exponentialRampToValueAtTime(260, t + 0.24);
    bp.Q.value = 0.85;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.42, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    noise.connect(bp).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + 0.3);

    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, t);
    body.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    bg.gain.setValueAtTime(0.32, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    body.connect(bg).connect(this.ctx.destination);
    body.start(t);
    body.stop(t + 0.17);

    const boltTimes = [0.34, 0.46, 0.58];
    const boltFreqs = [920, 640, 1180];
    boltTimes.forEach((offset, idx) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(boltFreqs[idx], t + offset);
      o.frequency.exponentialRampToValueAtTime(boltFreqs[idx] * 0.55, t + offset + 0.035);
      g.gain.setValueAtTime(0.038, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.04);
      o.connect(g).connect(this.ctx.destination);
      o.start(t + offset);
      o.stop(t + offset + 0.045);
    });
  }

  public playAwpShot(): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, t);
    lp.frequency.exponentialRampToValueAtTime(150, t + 0.48);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.55, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
    noise.connect(lp).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + 0.54);

    const boom = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(135, t);
    boom.frequency.exponentialRampToValueAtTime(28, t + 0.28);
    bg.gain.setValueAtTime(0.42, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    boom.connect(bg).connect(this.ctx.destination);
    boom.start(t);
    boom.stop(t + 0.34);

    // Heavy bolt pull
    [0.44, 0.58, 0.72].forEach((offset, idx) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'square';
      const f = [740, 520, 960][idx];
      o.frequency.setValueAtTime(f, t + offset);
      o.frequency.exponentialRampToValueAtTime(f * 0.55, t + offset + 0.045);
      g.gain.setValueAtTime(0.048, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.05);
      o.connect(g).connect(this.ctx.destination);
      o.start(t + offset);
      o.stop(t + offset + 0.055);
    });
  }

  public playRifleShot(type: 'ak47' | 'm4a1' | 'famas' | 'm249', silenced = false): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = silenced ? 'bandpass' : 'lowpass';
    const startHz = silenced
      ? 2300
      : type === 'ak47'
        ? 1850
        : type === 'm249'
          ? 2100
          : 2600;
    const dur = silenced ? 0.075 : type === 'ak47' || type === 'm249' ? 0.17 : 0.14;
    filter.frequency.setValueAtTime(startHz, t);
    filter.frequency.exponentialRampToValueAtTime(silenced ? 620 : 280, t + dur);
    filter.Q.value = silenced ? 2.2 : 0.9;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(silenced ? 0.18 : type === 'ak47' ? 0.42 : 0.34, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.02);
    noise.connect(filter).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + dur + 0.03);

    const punch = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    punch.type = silenced ? 'sine' : 'sawtooth';
    const baseFreq = type === 'ak47' ? 165 : type === 'm249' ? 145 : silenced ? 310 : 220;
    punch.frequency.setValueAtTime(baseFreq, t);
    punch.frequency.exponentialRampToValueAtTime(44, t + 0.085);
    pg.gain.setValueAtTime(silenced ? 0.11 : 0.28, t);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
    punch.connect(pg).connect(this.ctx.destination);
    punch.start(t);
    punch.stop(t + 0.1);
  }

  public playShotgunShot(): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, t);
    lp.frequency.exponentialRampToValueAtTime(160, t + 0.28);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.48, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    noise.connect(lp).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + 0.32);

    // Pump rack clack
    [0.32, 0.44].forEach((offset, i) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(i === 0 ? 480 : 660, t + offset);
      o.frequency.exponentialRampToValueAtTime(220, t + offset + 0.05);
      g.gain.setValueAtTime(0.075, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.06);
      o.connect(g).connect(this.ctx.destination);
      o.start(t + offset);
      o.stop(t + offset + 0.065);
    });
  }

  public playSmgShot(): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, t);
    bp.frequency.exponentialRampToValueAtTime(520, t + 0.075);
    bp.Q.value = 1.2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.24, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    noise.connect(bp).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + 0.09);
  }

  public playPistolShot(type: 'glock18' | 'deagle'): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const isDeagle = type === 'deagle';

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isDeagle ? 2400 : 3200, t);
    lp.frequency.exponentialRampToValueAtTime(isDeagle ? 210 : 540, t + (isDeagle ? 0.24 : 0.1));
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(isDeagle ? 0.46 : 0.26, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + (isDeagle ? 0.26 : 0.11));
    noise.connect(lp).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + (isDeagle ? 0.28 : 0.12));

    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = isDeagle ? 'sawtooth' : 'triangle';
    body.frequency.setValueAtTime(isDeagle ? 170 : 290, t);
    body.frequency.exponentialRampToValueAtTime(isDeagle ? 38 : 85, t + (isDeagle ? 0.14 : 0.05));
    bg.gain.setValueAtTime(isDeagle ? 0.34 : 0.15, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + (isDeagle ? 0.16 : 0.06));
    body.connect(bg).connect(this.ctx.destination);
    body.start(t);
    body.stop(t + (isDeagle ? 0.17 : 0.065));
  }

  public playUspShot(silenced: boolean): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = silenced ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(silenced ? 2600 : 3400, t);
    filter.frequency.exponentialRampToValueAtTime(silenced ? 750 : 420, t + (silenced ? 0.065 : 0.13));
    filter.Q.value = silenced ? 2.4 : 0.9;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(silenced ? 0.19 : 0.34, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + (silenced ? 0.075 : 0.15));
    noise.connect(filter).connect(ng).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + (silenced ? 0.085 : 0.16));

    const slide = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    slide.type = silenced ? 'sine' : 'sawtooth';
    slide.frequency.setValueAtTime(silenced ? 360 : 250, t);
    slide.frequency.exponentialRampToValueAtTime(silenced ? 115 : 58, t + 0.055);
    sg.gain.setValueAtTime(silenced ? 0.11 : 0.22, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    slide.connect(sg).connect(this.ctx.destination);
    slide.start(t);
    slide.stop(t + 0.07);
  }

  public playSilencerToggle(attaching: boolean): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const steps = attaching ? [320, 480, 680] : [680, 480, 320];
    steps.forEach((f, idx) => {
      if (!this.ctx) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      const st = t + idx * 0.08;
      o.frequency.setValueAtTime(f, st);
      o.frequency.exponentialRampToValueAtTime(f * 0.82, st + 0.055);
      g.gain.setValueAtTime(0.06, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.065);
      o.connect(g).connect(this.ctx.destination);
      o.start(st);
      o.stop(st + 0.07);
    });
  }

  public playBowRelease(charge: number): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const base = 160 + charge * 130;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(68, t + 0.16);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  public playShieldCharge(): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.25);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  public playWarHorn(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const chord = [196, 293.66, 392]; // G3 - D4 - G4 brass war horn
    for (const freq of chord) {
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.96, t);
      osc.frequency.linearRampToValueAtTime(freq, t + 0.12);
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(lp).connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.0);
    }
  }

  public playC4Beep(urgent = false): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(urgent ? 3100 : 2450, t);
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playCashRegister(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    [880, 1318.5].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const st = t + idx * 0.055;
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.09, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(st);
      osc.stop(st + 0.13);
    });
  }

  public playKnifeSwing(heavy: boolean): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const dur = heavy ? 0.19 : 0.12;

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(heavy ? 620 : 1200, t);
    bp.frequency.exponentialRampToValueAtTime(heavy ? 2100 : 2800, t + dur * 0.45);
    bp.frequency.exponentialRampToValueAtTime(380, t + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(heavy ? 0.21 : 0.14, t + dur * 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    noise.connect(bp).connect(gain).connect(this.ctx.destination);
    noise.start(t);
    noise.stop(t + dur + 0.02);
  }

  public playImpact(
    pos: Vec3,
    material: 'world' | 'prop' | 'blood' | 'weapon',
    impulseMag = 1200,
    sourceVel: Vec3 = { x: 0, y: 0, z: 0 },
  ): void {
    if (!this.ready || this.muted || !this.ctx || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const cue = this.computeSpatialCue(pos, sourceVel, 320);
    const out = this.createSpatialOut(cue);
    const strength = Math.min(1, Math.max(0.22, impulseMag / 3400));

    if (material === 'blood') {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(920 * cue.dopplerRatio, t);
      bp.frequency.exponentialRampToValueAtTime(240, t + 0.09);
      bp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28 * strength, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      noise.connect(bp).connect(ng).connect(out);
      noise.start(t);
      noise.stop(t + 0.12);

      const thud = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(165 * cue.dopplerRatio, t);
      thud.frequency.exponentialRampToValueAtTime(52, t + 0.08);
      tg.gain.setValueAtTime(0.22 * strength, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      thud.connect(tg).connect(out);
      thud.start(t);
      thud.stop(t + 0.1);
      return;
    }

    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = material === 'prop' ? 'triangle' : 'square';
    const baseFreq = material === 'weapon' ? 880 : material === 'world' ? 1420 : 230;
    osc.frequency.setValueAtTime(baseFreq * cue.dopplerRatio, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.38, t + 0.075);
    og.gain.setValueAtTime(0.14 * strength, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(og).connect(out);
    osc.start(t);
    osc.stop(t + 0.095);
  }

  public playRigidBodyClatter(pos: Vec3, impulseMag: number, kind: RigidBodyKind): void {
    const mat = kind === 'weapon' ? 'weapon' : kind === 'target' ? 'blood' : 'prop';
    this.playImpact(pos, mat, impulseMag);
  }

  public playDryFire(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1650, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.02);
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  public playReload(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const cues = [
      { delay: 0.0, freq: 420, dur: 0.05 },
      { delay: 0.42, freq: 620, dur: 0.05 },
      { delay: 0.82, freq: 980, dur: 0.06 },
    ];
    for (const c of cues) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.freq, t + c.delay);
      osc.frequency.exponentialRampToValueAtTime(c.freq * 0.6, t + c.delay + c.dur);
      g.gain.setValueAtTime(0.08, t + c.delay);
      g.gain.exponentialRampToValueAtTime(0.001, t + c.delay + c.dur + 0.01);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t + c.delay);
      osc.stop(t + c.delay + c.dur + 0.02);
    }
  }

  public playWeaponDrop(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.09);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  public playWeaponPickup(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [440, 740];
    notes.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const st = t + idx * 0.045;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.065, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.06);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(st);
      osc.stop(st + 0.065);
    });
  }

  public playScopeZoom(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1120, t);
    osc.frequency.exponentialRampToValueAtTime(540, t + 0.04);
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  public playPlayerHurt(damage: number): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const intensity = Math.min(1, Math.max(0.25, damage / 45));

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(58, t + 0.14);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    g.gain.setValueAtTime(0.22 * intensity, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(lp).connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  public playPlayerDeath(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.55);
    g.gain.setValueAtTime(0.26, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.65);
  }

  public playTeleport(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(780, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.26);
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = 1600;
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(filt).connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  public playWeaponSwitch(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.045);
    gain.gain.setValueAtTime(0.045, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  public playStartBeep(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.setValueAtTime(880, t + 0.06);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  public playFinishChime(): void {
    if (!this.ready || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const start = t + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }
}


;;//GoldSrcPhysicsEngine.ts
// src/physics/GoldSrcPhysicsEngine.ts


;;//EconomySystem.ts, 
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
        const metaTeam = tr.meta?.team as number | undefined;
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
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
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
      // In solo surf sandbox, allow testing weapons freely inside spawn zone or anytime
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

;;//WeaponCatalog.ts, 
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
    baseSpreadRad: 0.001,
    unscopedSpreadRad: 0.048, // heavy unscoped spread
    moveSpreadScale: 0.000025,
    airSpreadRad: 0.022, // classic lighter air spread for Scout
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
    baseSpreadRad: 0.0008,
    unscopedSpreadRad: 0.095, // heavy authentic AWP unscoped inaccuracy
    moveSpreadScale: 0.000085,
    airSpreadRad: 0.14,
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

;;//BuyMenuController.ts,
// src/ui/BuyMenuController.ts
import { TeamId } from '../core/memoryAbi';
import {
  EconomySnapshot,
  PRICE_DEFUSE_KIT,
  PRICE_HE_GRENADE,
  PRICE_KEVLAR,
  PRICE_KEVLAR_HELMET,
} from '../gameplay/EconomySystem';
import { getWeaponSpec, WeaponId } from '../gameplay/WeaponCatalog';

export type EquipmentBuyItem = 'kevlar' | 'kevlar_helmet' | 'defuse_kit' | 'hegrenade';

export interface BuyMenuCallbacks {
  onBuyWeapon: (weaponId: WeaponId) => void;
  onBuyEquipment: (item: EquipmentBuyItem) => void;
  onToggleMedievalMode: () => void;
}

type BuyPage =
  | 'root'
  | 'pistols'
  | 'shotguns'
  | 'smgs'
  | 'rifles'
  | 'machineguns'
  | 'equipment';

interface MenuEntry {
  key: number;
  label: string;
  price?: number;
  detail: string;
  disabled?: boolean;
  onSelect: () => void;
}

export class BuyMenuController {
  private readonly container: HTMLDivElement;
  private readonly callbacks: BuyMenuCallbacks;
  private open = false;
  private page: BuyPage = 'root';
  private currentTeam: TeamId = TeamId.CT;
  private medievalMode = false;
  private lastEcon: EconomySnapshot | null = null;
  private activeEntries: MenuEntry[] = [];

  constructor(callbacks: BuyMenuCallbacks) {
    this.callbacks = callbacks;
    this.injectStyles();

    this.container = document.createElement('div');
    this.container.id = 'cs16-vgui-buymenu';
    this.container.className = 'cs-buy-overlay hidden';
    document.body.appendChild(this.container);
  }

  public isOpen(): boolean {
    return this.open;
  }

  public toggle(team: TeamId, econ: EconomySnapshot, medievalMode: boolean): void {
    if (this.open) {
      this.close();
    } else {
      this.openMenu(team, econ, medievalMode);
    }
  }

  public openMenu(team: TeamId, econ: EconomySnapshot, medievalMode: boolean): void {
    this.currentTeam = team;
    this.lastEcon = econ;
    this.medievalMode = medievalMode;
    this.page = 'root';
    this.open = true;
    this.container.classList.remove('hidden');
    this.render();
  }

  public close(): void {
    this.open = false;
    this.page = 'root';
    this.container.classList.add('hidden');
  }

  public refresh(team: TeamId, econ: EconomySnapshot, medievalMode: boolean): void {
    if (!this.open) return;
    this.currentTeam = team;
    this.lastEcon = econ;
    this.medievalMode = medievalMode;
    this.render();
  }

  /**
   * Handle numeric key 0..9 while menu is open. Returns true if consumed.
   */
  public handleDigit(digit: number): boolean {
    if (!this.open) return false;
    if (digit === 0) {
      if (this.page !== 'root') {
        this.page = 'root';
        this.render();
      } else {
        this.close();
      }
      return true;
    }

    const entry = this.activeEntries.find((e) => e.key === digit);
    if (!entry) return true;
    if (!entry.disabled) {
      entry.onSelect();
    }
    return true;
  }

  private buildEntries(): MenuEntry[] {
    const cash = this.lastEcon?.cash ?? 0;

    if (this.medievalMode) {
      return [
        {
          key: 1,
          label: 'Huntsman Longbow (Slot 1)',
          price: 0,
          detail: '95 DMG • Chargeable Draw • 245 u/s',
          onSelect: () => {
            this.callbacks.onBuyWeapon('longbow');
            this.close();
          },
        },
        {
          key: 2,
          label: "Chargin' Heater Shield (Slot 2)",
          price: 0,
          detail: '55 DMG Bash • RMB Charge • 35% Frontal Guard',
          onSelect: () => {
            this.callbacks.onBuyWeapon('shield');
            this.close();
          },
        },
        {
          key: 3,
          label: 'Highland Claymore (Slot 3)',
          price: 0,
          detail: '65 DMG • Extended Reach • $1500 Kill',
          onSelect: () => {
            this.callbacks.onBuyWeapon('broadsword');
            this.close();
          },
        },
        {
          key: 4,
          label: 'Warlord Rally Banner (Slot 5)',
          price: 0,
          detail: '10s +15% Speed & +35% Mini-Crit Aura',
          onSelect: () => {
            this.callbacks.onBuyWeapon('banner');
            this.close();
          },
        },
        {
          key: 7,
          label: 'Disable Medieval Mode (Return to CS 1.6)',
          detail: 'Re-enables firearms, C4, HE Grenades & Economy',
          onSelect: () => {
            this.callbacks.onToggleMedievalMode();
            this.close();
          },
        },
      ];
    }

    if (this.page === 'root') {
      return [
        {
          key: 1,
          label: 'Pistols',
          detail: 'Glock-18 • USP .45 • Desert Eagle .50',
          onSelect: () => {
            this.page = 'pistols';
            this.render();
          },
        },
        {
          key: 2,
          label: 'Shotguns',
          detail: 'Leone 12 Gauge Super (M3)',
          onSelect: () => {
            this.page = 'shotguns';
            this.render();
          },
        },
        {
          key: 3,
          label: 'Sub-Machine Guns',
          detail: 'K&M Sub-Machine Gun (MP5 Navy)',
          onSelect: () => {
            this.page = 'smgs';
            this.render();
          },
        },
        {
          key: 4,
          label: 'Rifles & Snipers',
          detail:
            this.currentTeam === TeamId.T
              ? 'AK-47 • Scout • AWP'
              : 'FAMAS • M4A1 • Scout • AWP',
          onSelect: () => {
            this.page = 'rifles';
            this.render();
          },
        },
        {
          key: 5,
          label: 'Machine Guns',
          detail: 'ES M249 Para (100-rd Belt)',
          onSelect: () => {
            this.page = 'machineguns';
            this.render();
          },
        },
        {
          key: 6,
          label: 'Equipment',
          detail: 'Kevlar • Kevlar+Helmet • Defuse Kit • HE Grenade',
          onSelect: () => {
            this.page = 'equipment';
            this.render();
          },
        },
        {
          key: 7,
          label: 'Toggle TF2 Medieval Mode [F4]',
          detail: 'Bans guns & explosives • Equips Bow, Shield, Claymore & Banner',
          onSelect: () => {
            this.callbacks.onToggleMedievalMode();
            this.close();
          },
        },
      ];
    }

    const makeWeaponEntry = (key: number, id: WeaponId): MenuEntry => {
      const spec = getWeaponSpec(id);
      const wrongTeam = spec.teamOnly !== undefined && spec.teamOnly !== this.currentTeam;
      const tooExpensive = cash < spec.price;
      const flags: string[] = [];
      flags.push(`${spec.damage} DMG`);
      flags.push(`${spec.maxSpeed} u/s`);
      if (spec.hasSilencer) flags.push('RMB Silencer');
      if (spec.hasBurst) flags.push('RMB Burst');
      if (spec.hasScope) flags.push('RMB 2x Zoom');
      if (wrongTeam) flags.push(spec.teamOnly === TeamId.CT ? 'CT ONLY' : 'T ONLY');

      return {
        key,
        label: spec.name,
        price: spec.price,
        detail: flags.join(' • '),
        disabled: wrongTeam || tooExpensive,
        onSelect: () => {
          this.callbacks.onBuyWeapon(id);
          this.close();
        },
      };
    };

    switch (this.page) {
      case 'pistols':
        return [
          makeWeaponEntry(1, 'glock18'),
          makeWeaponEntry(2, 'usp'),
          makeWeaponEntry(3, 'deagle'),
        ];
      case 'shotguns':
        return [makeWeaponEntry(1, 'm3')];
      case 'smgs':
        return [makeWeaponEntry(1, 'mp5')];
      case 'rifles':
        return [
          makeWeaponEntry(1, 'famas'),
          makeWeaponEntry(2, 'ak47'),
          makeWeaponEntry(3, 'm4a1'),
          makeWeaponEntry(4, 'scout'),
          makeWeaponEntry(5, 'awp'),
        ];
      case 'machineguns':
        return [makeWeaponEntry(1, 'm249')];
      case 'equipment':
        return [
          {
            key: 1,
            label: 'Kevlar Vest',
            price: PRICE_KEVLAR,
            detail: '100 Armor (Body protection)',
            disabled: cash < PRICE_KEVLAR,
            onSelect: () => {
              this.callbacks.onBuyEquipment('kevlar');
              this.close();
            },
          },
          {
            key: 2,
            label: 'Kevlar + Helmet',
            price: PRICE_KEVLAR_HELMET,
            detail: '100 Armor + Headshot mitigation ($350 upgrade if 100 AP)',
            disabled: cash < 350,
            onSelect: () => {
              this.callbacks.onBuyEquipment('kevlar_helmet');
              this.close();
            },
          },
          {
            key: 3,
            label: 'Defuse Kit (CT Only)',
            price: PRICE_DEFUSE_KIT,
            detail: 'Cuts C4 defusal time from 10s to 5s',
            disabled: this.currentTeam !== TeamId.CT || cash < PRICE_DEFUSE_KIT,
            onSelect: () => {
              this.callbacks.onBuyEquipment('defuse_kit');
              this.close();
            },
          },
          {
            key: 4,
            label: 'HE Grenade',
            price: PRICE_HE_GRENADE,
            detail: 'Max 1 carry • Radial fragmentation blast',
            disabled: cash < PRICE_HE_GRENADE,
            onSelect: () => {
              this.callbacks.onBuyEquipment('hegrenade');
              this.close();
            },
          },
        ];
    }
  }

  private render(): void {
    const econ = this.lastEcon;
    const teamTag = this.currentTeam === TeamId.CT ? 'COUNTER-TERRORIST' : 'TERRORIST';
    const title = this.medievalMode
      ? 'MEDIEVAL ARMORY [F4]'
      : this.page === 'root'
        ? 'BUY MENU — SELECT CATEGORY'
        : `BUY MENU — ${this.page.toUpperCase()}`;

    this.activeEntries = this.buildEntries();

    const rowsHtml = this.activeEntries
      .map((entry) => {
        const priceHtml =
          entry.price !== undefined
            ? `<span class="cs-buy-price">$${entry.price}</span>`
            : '';
        return `
          <button class="cs-buy-row ${entry.disabled ? 'is-disabled' : ''}" data-key="${entry.key}">
            <span class="cs-buy-num">${entry.key}</span>
            <span class="cs-buy-main">
              <span class="cs-buy-label">${entry.label}</span>
              <span class="cs-buy-detail">${entry.detail}</span>
            </span>
            ${priceHtml}
          </button>
        `;
      })
      .join('');

    const buySec = econ ? Math.ceil(econ.buyTimeRemainingSec) : 0;
    const zoneBadge = econ?.inBuyZone
      ? `<span class="cs-buy-ok">BUY ZONE • ${buySec}s</span>`
      : `<span class="cs-buy-warn">OUTSIDE BUY ZONE</span>`;

    this.container.innerHTML = `
      <div class="cs-buy-panel">
        <div class="cs-buy-header">
          <div>
            <div class="cs-buy-title">${title}</div>
            <div class="cs-buy-sub">${teamTag} • PRESS [1-7] TO SELECT • [0] ${this.page === 'root' ? 'CLOSE' : 'BACK'}</div>
          </div>
          <div class="cs-buy-status">
            <div class="cs-buy-cash">$${econ?.cash ?? 800}</div>
            <div class="cs-buy-meta">AP ${econ?.armor ?? 0}${econ?.hasHelmet ? '+H' : ''}${econ?.hasDefuseKit ? ' • KIT' : ''} • ${zoneBadge}</div>
          </div>
        </div>
        <div class="cs-buy-list">${rowsHtml}</div>
        <div class="cs-buy-footer">
          <button class="cs-buy-exit" data-key="0">[0] ${this.page === 'root' ? 'EXIT BUY MENU (B / ESC)' : 'BACK TO CATEGORIES'}</button>
        </div>
      </div>
    `;

    this.container.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((btn) => {
      btn.onclick = () => {
        const k = Number(btn.dataset.key);
        this.handleDigit(k);
      };
    });
  }

  private injectStyles(): void {
    if (document.getElementById('cs16-vgui-buymenu-style')) return;
    const style = document.createElement('style');
    style.id = 'cs16-vgui-buymenu-style';
    style.textContent = `
      .cs-buy-overlay {
        position: fixed;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        padding-left: 5vw;
        pointer-events: none;
        z-index: 45;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      .cs-buy-overlay.hidden { display: none; }
      .cs-buy-panel {
        width: min(520px, 88vw);
        background: rgba(12, 16, 12, 0.88);
        border: 1px solid rgba(245, 158, 11, 0.55);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65);
        border-radius: 6px;
        color: #f5c35c;
        pointer-events: auto;
        backdrop-filter: blur(4px);
      }
      .cs-buy-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid rgba(245, 158, 11, 0.3);
        background: rgba(245, 158, 11, 0.08);
      }
      .cs-buy-title { font-weight: 700; font-size: 14px; letter-spacing: 0.08em; }
      .cs-buy-sub { font-size: 11px; color: rgba(245, 195, 92, 0.72); margin-top: 3px; }
      .cs-buy-status { text-align: right; }
      .cs-buy-cash { font-size: 18px; font-weight: 800; color: #4ade80; }
      .cs-buy-meta { font-size: 11px; color: rgba(245, 195, 92, 0.82); }
      .cs-buy-ok { color: #4ade80; }
      .cs-buy-warn { color: #f87171; }
      .cs-buy-list { display: flex; flex-direction: column; padding: 8px; gap: 5px; }
      .cs-buy-row {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        text-align: left;
        padding: 9px 12px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(245, 158, 11, 0.22);
        border-radius: 4px;
        color: #fde68a;
        cursor: pointer;
        font: inherit;
      }
      .cs-buy-row:hover:not(.is-disabled) {
        background: rgba(245, 158, 11, 0.18);
        border-color: rgba(245, 158, 11, 0.75);
      }
      .cs-buy-row.is-disabled { opacity: 0.42; cursor: not-allowed; }
      .cs-buy-num {
        width: 24px;
        height: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(245, 158, 11, 0.6);
        border-radius: 3px;
        font-weight: 800;
        color: #fbbf24;
        flex-shrink: 0;
      }
      .cs-buy-main { display: flex; flex-direction: column; flex: 1; }
      .cs-buy-label { font-size: 13px; font-weight: 700; }
      .cs-buy-detail { font-size: 11px; color: rgba(253, 230, 138, 0.68); margin-top: 2px; }
      .cs-buy-price { font-size: 13px; font-weight: 800; color: #4ade80; }
      .cs-buy-footer {
        padding: 8px 12px 12px;
        border-top: 1px solid rgba(245, 158, 11, 0.22);
      }
      .cs-buy-exit {
        width: 100%;
        padding: 7px 10px;
        background: rgba(245, 158, 11, 0.1);
        border: 1px solid rgba(245, 158, 11, 0.35);
        border-radius: 4px;
        color: #fbbf24;
        font: inherit;
        font-size: 12px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }
}


;;//ArsenalStatusOverlay.ts
// src/ui/ArsenalStatusOverlay.ts
import { EconomySnapshot } from '../gameplay/EconomySystem';
import { WeaponHudSnapshot } from '../gameplay/WeaponSystem';

export class ArsenalStatusOverlay {
  private readonly root: HTMLDivElement;
  private readonly econEl: HTMLDivElement;
  private readonly barWrap: HTMLDivElement;
  private readonly barLabel: HTMLDivElement;
  private readonly barFill: HTMLDivElement;

  constructor() {
    this.injectStyles();

    this.root = document.createElement('div');
    this.root.className = 'arsenal-hud-root';

    this.econEl = document.createElement('div');
    this.econEl.className = 'arsenal-econ-strip';

    this.barWrap = document.createElement('div');
    this.barWrap.className = 'arsenal-progress-wrap hidden';
    this.barLabel = document.createElement('div');
    this.barLabel.className = 'arsenal-progress-label';
    const track = document.createElement('div');
    track.className = 'arsenal-progress-track';
    this.barFill = document.createElement('div');
    this.barFill.className = 'arsenal-progress-fill';
    track.appendChild(this.barFill);
    this.barWrap.append(this.barLabel, track);

    this.root.append(this.econEl, this.barWrap);
    document.body.appendChild(this.root);
  }

  public update(
    econ: EconomySnapshot,
    wpn: WeaponHudSnapshot,
    gravityGunActive: boolean,
    maxSpeed: number,
  ): void {
    const modeTags: string[] = [];
    if (wpn.medievalMode) modeTags.push('MEDIEVAL [F4]');
    if (gravityGunActive) {
      modeTags.push('PHYS GUN [4]');
    } else {
      modeTags.push(`${wpn.activeWeaponName} (${Math.round(maxSpeed)} u/s)`);
      if (wpn.silenced) modeTags.push('SILENCED');
      if (wpn.burstMode) modeTags.push('3-RD BURST');
      if (wpn.scopeZoom > 0) modeTags.push(`ZOOM ${wpn.scopeZoom}x`);
      if (wpn.c4Owned) modeTags.push('C4 [6]');
      if (wpn.bannerRemainingSec > 0) {
        modeTags.push(`RALLY ${wpn.bannerRemainingSec.toFixed(1)}s`);
      }
    }

    const buyBadge = econ.inBuyZone && econ.buyTimeRemainingSec > 0
      ? `<span class="arsenal-buy-ok">[B] BUY (${Math.ceil(econ.buyTimeRemainingSec)}s)</span>`
      : `<span class="arsenal-buy-off">[B] MENU</span>`;

    const c4Alert = wpn.c4Planted
      ? `<span class="arsenal-c4-alert">C4 LIVE: ${wpn.c4CountdownSec.toFixed(1)}s</span>`
      : '';

    this.econEl.innerHTML = `
      <span class="arsenal-cash">$${econ.cash}</span>
      <span class="arsenal-sep">•</span>
      <span class="arsenal-ap">AP ${econ.armor}${econ.hasHelmet ? '+H' : ''}${econ.hasDefuseKit ? ' • KIT' : ''}</span>
      <span class="arsenal-sep">•</span>
      ${buyBadge}
      <span class="arsenal-sep">•</span>
      <span class="arsenal-wpn">${modeTags.join(' • ')}</span>
      ${c4Alert}
    `;

    // Context progress bar (C4 Plant / C4 Defuse / Longbow Draw)
    if (wpn.c4PlantProgress > 0) {
      this.showBar('PLANTING C4...', wpn.c4PlantProgress, '#ef4444');
    } else if (wpn.c4DefuseProgress > 0) {
      this.showBar('DEFUSING C4...', wpn.c4DefuseProgress, '#38bdf8');
    } else if (wpn.bowCharge > 0.02) {
      this.showBar('LONGBOW DRAW', wpn.bowCharge, '#f59e0b');
    } else {
      this.barWrap.classList.add('hidden');
    }
  }

  private showBar(label: string, pct: number, color: string): void {
    this.barWrap.classList.remove('hidden');
    this.barLabel.textContent = label;
    this.barFill.style.width = `${Math.round(Math.max(0, Math.min(1, pct)) * 100)}%`;
    this.barFill.style.background = color;
  }

  private injectStyles(): void {
    if (document.getElementById('arsenal-hud-style')) return;
    const style = document.createElement('style');
    style.id = 'arsenal-hud-style';
    style.textContent = `
      .arsenal-hud-root {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 32;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      .arsenal-econ-strip {
        position: fixed;
        bottom: 14px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 14px;
        background: rgba(10, 14, 18, 0.78);
        border: 1px solid rgba(245, 158, 11, 0.38);
        border-radius: 5px;
        font-size: 12px;
        color: #e2e8f0;
        white-space: nowrap;
      }
      .arsenal-cash { color: #4ade80; font-weight: 800; font-size: 14px; }
      .arsenal-ap { color: #93c5fd; font-weight: 700; }
      .arsenal-buy-ok { color: #4ade80; font-weight: 700; }
      .arsenal-buy-off { color: rgba(226, 232, 240, 0.55); }
      .arsenal-wpn { color: #fde68a; font-weight: 700; }
      .arsenal-c4-alert {
        margin-left: 6px;
        padding: 2px 7px;
        border-radius: 3px;
        background: rgba(220, 38, 38, 0.85);
        color: #fff;
        font-weight: 800;
      }
      .arsenal-sep { color: rgba(148, 163, 184, 0.45); }
      .arsenal-progress-wrap {
        position: fixed;
        top: 60%;
        left: 50%;
        transform: translateX(-50%);
        width: 240px;
        text-align: center;
      }
      .arsenal-progress-wrap.hidden { display: none; }
      .arsenal-progress-label {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #f8fafc;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.85);
        margin-bottom: 4px;
      }
      .arsenal-progress-track {
        height: 8px;
        background: rgba(15, 23, 42, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 99px;
        overflow: hidden;
      }
      .arsenal-progress-fill { height: 100%; width: 0%; transition: width 40ms linear; }
    `;
    document.head.appendChild(style);
  }
}
