implement new config seting,
1. user can choose with or without bots in the manu setting before go into the map.
2.  user can set how many T or CT bots for the map.
3.  can config the bot shooting accuracy: 

# CONTEXT.md — Browser CS 1.6 Surf & Source Physics Sandbox

## 1. Project Overview
A browser-based Counter-Strike 1.6 Surf & Source VPhysics sandbox built with **TypeScript** and **Three.js**. It pairs a deterministic **100 Hz (`FIXED_DT = 0.01`) GoldSrc/Source `CGameMovement` multi-actor controller** with a **Rapier-inspired TGS Soft + NGS rigid-body solver**, communicating across a zero-allocation `SharedArrayBuffer` / typed-array ABI (`PhysicsMemoryAbi`).

### Core Capabilities
- **Multi-Actor GoldSrc Movement (`GoldSrcPhysicsEngine`):** Exact `f32`-quantized GoldSrc/Source movement math (`AirAccelerate`, `Accelerate`, `Friction`, `ClipVelocity`, multi-plane `PM_FlyMove` with crease cross-products, `StepMove`, crouch/uncrouch hull transitions, sub-tick midpoint yaw, and surf ramp-seam dead-stop recovery) generalized across an indexed actor pool (`MAX_ACTORS = 16`).
- **T vs. CT Combat & Bots (`TeamMatchManager`, `BotController`):** Team assignment (`T`, `CT`, `SPEC`), round timer/economy, solid PvP hull-vs-hull collisions with CS 1.6 teammate head-boosting (`mp_solid_teammates`), 4-zone segmented hitboxes (`Head 4.0x`, `Stomach 1.25x`, `Chest 1.0x`, `Legs 0.75x`) with Kevlar/helmet damage reduction, and PODBot/ZBot-style AI (waypoint A* graph, 5-state FSM, humanized reaction delay/aim cone, footstep/gunfire sound alertness).
- **Rigid-Body & Subsystem Pipeline:** Substepped TGS Soft velocity solver, unbiased relaxation, NGS position projection, circular Coulomb + torsional patch friction, selective CCD sweeps, sleeping islands, articulated breakable ragdolls/joints (with seamless actor death handoff), Verlet ropes, buoyancy/swimming, ladder climbing, Velocity-PID Gravity Gun, 4-wheel raycast vehicles, and deterministic tick-fused HE grenades.
- **Rendering (`WorldRenderer`):** Three.js WebGL renderer translating Hammer Z-up coordinates to Three.js Y-up space, featuring BSP brush meshes, dynamic rigid-body/rope/vehicle/joint visual sync, articulated third-person T (Phoenix/Leet) & CT (SAS/GIGN) models with semiclip proximity fade, viewmodel rig overlay, tracers/particles/decals, a spring-arm third-person vehicle chase camera, and deterministic zero-leak GPU resource disposal across map reloads.
- **Gameplay & UI:** Scout / USP .45 / Knife / HE Grenade weapon system, hitscan + segmented actor hitboxes + expanded melee traces + VPhysics ballistic grenade throws, run timer with checkpoint splits and personal bests, strafe-sync telemetry HUD, and procedural Web Audio synthesizer (`SurfAudioEngine`).

---

## 2. Directory & File Structure

```text
# CONTEXT.md — Browser CS 1.6 Surf & Source Physics Sandbox

## 1. Project Overview
A browser-based Counter-Strike 1.6 Surf & Source VPhysics sandbox built with **TypeScript** and **Three.js**. It pairs a deterministic **100 Hz (`FIXED_DT = 0.01`) GoldSrc/Source `CGameMovement` multi-actor controller** with a **Rapier-inspired TGS Soft + NGS rigid-body solver**, communicating across a zero-allocation `WebAssembly.Memory` / typed-array ABI (`PhysicsMemoryAbi`).

### Core Capabilities
- **Multi-Actor GoldSrc Movement (`GoldSrcPhysicsEngine`):** Exact `f32`-quantized GoldSrc/Source movement math (`AirAccelerate`, `Accelerate`, `Friction`, `ClipVelocity`, multi-plane `PM_FlyMove` with crease cross-products, `StepMove`, crouch/uncrouch hull transitions, sub-tick midpoint yaw, and surf ramp-seam dead-stop recovery) generalized across an indexed actor pool (`MAX_ACTORS = 16`) via zero-duplication slot swapping (`copyPrimaryToActorSlot` / `copyActorSlotToPrimary`).
- **T vs. CT Combat, Bots & Match Loop (`TeamMatchManager`, `BotController`):** Team assignment (`T`, `CT`, `SPEC`), round timer/economy, solid PvP hull-vs-hull collisions with CS 1.6 teammate head-boosting (`mp_solid_teammates`), 4-zone segmented hitboxes (`Head 4.0x`, `Stomach 1.25x`, `Chest 1.0x`, `Legs 0.75x`) with Kevlar/helmet damage reduction, HE grenade radial actor blast damage/knockback, and PODBot/ZBot-style AI (waypoint A* graph, 5-state FSM, humanized reaction delay/aim cone, footstep/gunfire sound alertness).
- **Rigid-Body & Subsystem Pipeline:** Substepped TGS Soft velocity solver, unbiased relaxation, NGS position projection, circular Coulomb + torsional patch friction, selective CCD sweeps, sleeping islands, articulated breakable ragdolls/joints (with seamless actor death handoff), Verlet ropes, buoyancy/swimming, ladder climbing, Velocity-PID Gravity Gun, 4-wheel raycast vehicles, and deterministic tick-fused HE grenades.
- **Rendering & Nameplates (`WorldRenderer`, `TeammateNameplates`):** Three.js WebGL renderer translating Hammer Z-up coordinates to Three.js Y-up space, featuring BSP brush meshes, dynamic rigid-body/rope/vehicle/joint visual sync, articulated third-person T (Phoenix/Leet) & CT (SAS/GIGN) models with equipped weapon meshes, muzzle flashes, red emissive hit-flashes, semiclip proximity fade, green billboard display names above teammates' heads, viewmodel rig overlay, tracers/particles/decals, a spring-arm third-person vehicle chase camera, and deterministic zero-leak GPU resource disposal across map reloads.
- **Gameplay & UI (`WeaponSystem`, `HudController`, `CombatHudOverlay`, `SurfAudioEngine`):** Scout / USP .45 / Knife (with 3× backstab) / HE Grenade weapon system, run timer with checkpoint splits and personal bests, strafe-sync telemetry HUD, T vs. CT round score/clock bar, live kill feed, hold-`[F3]` scoreboard overlay, and finite-guarded procedural Web Audio synthesizer.

---

## 2. Directory & File Structure

```text
index.html                           # Canvas mount, HUD clusters, T vs. CT match bar, kill feed, [F3] scoreboard, settings menu
src/
├── main.ts                          # Entry point: mounts canvas and initializes SurfApp
├── app/SurfApp.ts                   # Main loop (100 Hz fixed step + variable render), map switching, input/subsystem/match/kill-feed orchestration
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
│   ├── InputController.ts           # Pointer lock, WASD/jump/duck/use key state, scroll-wheel bhop, mouse yaw/pitch, weapon hotkeys (1/2/3/5)
│   ├── WeaponSystem.ts              # Slot 1 (Scout), Slot 2 (USP .45), Slot 3 (Knife + 3x backstab), Slot 5 (HE Grenade), actor hitbox traces, hit/muzzle flashes
│   ├── BotController.ts             # PODBot/ZBot AI: MapNavGraph A* routing, 5-state FSM, humanized aim/reaction, sound alertness
│   ├── BotAI.ts
│   ├── TeamMatchManager.ts          # T vs. CT team assignment, spawn distribution, CS 1.6 economy, round win evaluation
│   ├── RunTracker.ts                # Start/checkpoint/finish tick timer, segment deltas, gold splits, PB tracking
│   └── StrafeSyncTracker.ts         # Rolling air-strafe sync percentage calculator (yaw delta vs A/D input)
├── render/
│   ├── WorldRenderer.ts             # Public Three.js scene, Z-up -> Y-up mapping, brush/prop/rope/vehicle/actor rig sync, muzzle/hit flashes, chase cam, zero-leak dispose()
│   ├── TeammateNameplates.ts        # Three.js billboard sprite manager rendering green (#4ade80) display names over living teammates
│   ├── textures.ts                  # Procedural CanvasTexture generators (dev grids, water, boosters, hazard planes)
│   └── ViewmodelRig.ts              # First-person weapon viewmodel animation (bob, strafe tilt, mouse sway, recoil)
├── audio/
│   └── SurfAudioEngine.ts           # Procedural Web Audio API sound effects with finite-value AudioParam guards
├── styles/
│   └── sandbox.css                  # HUD, crosshair, scope overlay, match HUD, kill feed, scoreboard, and pause/settings menu styling
└── ui/
    ├── HudController.ts             # Speedometer, strafe sync, subsystem telemetry, T vs. CT match bar, kill feed, [F3] scoreboard, toasts
    ├── CombatHudOverlay.ts          # Crosshair, dynamic spread, hitmarkers (normal/blood/kill), HP & blood vitals
    └── MenuController.ts            # Pause/settings overlay (map select, sensitivity, FOV, airaccel/maxvel cvars, debug)

3. Critical Architectural Rules & Invariants (Read Before Editing)
A. Coordinate System & Euler Angles
Physics & Maps = Hammer Z-Up Right-Handed:

+X = East (default spawn yaw 0), +Y = North (yaw = +π/2), +Z = Up.

computeAngleVectors(sourcePitch, yaw, roll) follows Source convention where positive sourcePitch looks downward. When converting from InputController.viewPitch (where positive looks upward), always negate pitch: computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0).

Three.js Renderer = Y-Up:

All Hammer-to-Three.js axis swaps stay encapsulated inside WorldRenderer and TeammateNameplates (gsToThree(gx, gy, gz) maps (x, y, z) -> (x, z, -y)). Never mix Three.js Y-up coordinates into GoldSrcPhysicsEngine, BotController, SurfApp, or map files.

B. Deterministic f32 Math & Multi-Actor Memory ABI
All player and bot physics state lives in PhysicsMemoryAbi (this.abi.f32 and this.abi.i32) indexed by F32.*, I32.*, and strided ActorF32 / ActorI32 slots (MAX_ACTORS = 16, 16 floats + 16 ints per actor).

ABI Buffer Sizing Invariant (memoryAbi.ts): f32 spans F32_BUFFER_LENGTH = ACTOR_F32_BASE_INDEX + MAX_ACTORS * ACTOR_F32_STRIDE (320 floats = 1280 bytes at offset 0), and i32 starts at I32_BYTE_OFFSET = 2048 with I32_BUFFER_LENGTH = 320 ints (1280 bytes). Never shrink these views below 320 elements or overlap their byte ranges, or out-of-bounds reads will produce undefined -> NaN in camera transforms and Web Audio AudioParams.

Always check actor slot liveness with !== 1 (i32[idx + ActorI32.ACTIVE] !== 1 || i32[idx + ActorI32.ALIVE] !== 1) rather than === 0 so uninitialized or out-of-bounds slots never evaluate as active.

Actor 0 Slot Swapping: Actor 0 is always the local human player; slots 1..15 hold bots or remote players. stepSingleBotMovement(id) uses copyActorSlotToPrimary(id) -> stepCoreMovement(false) (skipping stepSecondaryPhysics()) -> copyPrimaryToActorSlot(id) so bots run 100% identical GoldSrc physics without stepping rigid bodies multiple times per tick. simulateAllBotsAndPvp() saves and restores Actor 0's interpolation (PREV_X/Y/Z, PREV_VIEW_OFS_Z) and primary-only registers across the bot loop.

Wrap velocity and position writes in f32(...) (Math.fround) inside GoldSrcPhysicsEngine to preserve single-precision determinism across snapshots (capturePlayerSnapshot / restorePlayerSnapshot).

Keep hot-path sweeps allocation-free by reusing traceScratch, bodyTraceScratch, auxTraceScratch, and StaticBrushBvh scratch buffers.

C. Multi-Actor PvP, Hitboxes, Bot Pipeline & Match HUD
Tick Order (SurfApp.stepPhysicsTick): BotController.stepTick(tick) writes bot ActorInputCmds -> GoldSrcPhysicsEngine.simulateTick() steps Actor 0 (stepCoreMovement(true)) + VPhysics (stepSecondaryPhysics) -> GoldSrcPhysicsEngine.simulateAllBotsAndPvp() steps bots (1..15) and resolves PvP hulls -> TeamMatchManager.evaluateRound(tick) updates round scores/restarts.

PvP Collisions & Boosting (mp_solid_teammates): Solid hull checks (32×32×72 standing, 32×32×36 ducking, using HULL_STAND.hx / HULL_STAND.hz / HULL_DUCK.hz) allow vertical stacking where the upper actor receives FL_ONGROUND and inherits the lower actor's horizontal velocity via BASE_VEL_X/Y. When mp_solid_teammates is disabled ([N]), teammates pass through each other and fade opacity in WorldRenderer.syncActors().

Segmented Hitboxes, Explosions & Ragdoll Handoff:

traceRayWithActors() tests 4 yaw-aligned OBBs per alive actor (HEAD 4.0x, STOMACH 1.25x, CHEST 1.0x, LEGS 0.75x).

applyActorDamage() applies Kevlar/helmet reduction (legs ignore armor; head requires helmet) and, on lethal damage, marks ActorI32.ALIVE = 0 and spawns a velocity-inheriting createArticulatedRagdoll() struck by the lethal bullet impulse while WorldRenderer.syncActors() hides the actor mesh.

applyExplosionImpulse(..., ownerActorId) also applies BSP-occluded radial HE damage, knockback, and ragdoll death to bot actors (1..MAX_ACTORS-1), firing onActorExplosionKill(killerId, victimId, sourceId).

damagePlayer() and restoreVitals() keep Actor 0's ActorI32.HP and ActorI32.ALIVE synchronized with PlayerVitalState.

Bot AI & Maps (BotController, deDust2.ts): Driven purely by ActorInputCmd (no teleporting or movement cheats). Uses MapNavGraph (ExtendedMapBuildResult.navGraph) with A* pathing and valid NavFlag values ('ct_spawn', 't_spawn', 'bombsite', 'jump', 'duck', 'ladder', 'surf_ramp', 'camp'). Combat maps (de_dust2) provide separated ctSpawns and tSpawns arrays so opposing teams never spawn together.

Teammate Nameplates & Match UI: TeammateNameplates.sync() renders green (#4ade80) billboard sprites above living teammates (team === localTeam && id !== 0). SurfApp.recordKill() and buildMatchHudState() feed HudController's top-center T vs. CT score/timer bar, top-right kill feed ([HS] tags), and hold-[F3] scoreboard overlay.

D. Subsystems & Dual-State Synchronization
Vehicle Driving: SurfApp.drivingVehicleId and GoldSrcPhysicsEngine.drivenVehicleId must always be updated together via enterVehicle() / exitVehicle(). When drivenVehicleId is active, GoldSrcPhysicsEngine.simulateTick() skips standard player hull movement and pins POS_X/Y/Z to chassis.pos + chassisUp * 36.

Player Shadow Authority: resolvePlayerShadowCollisions(playerIsSurfing) enforces one-way momentum when playerIsSurfing === true so rigid bodies never corrupt player speed on surf ramps, and ignores 'weapon' and 'grenade' bodies so thrown items never snag the thrower.

Gravity Gun PID: Uses velocity-level PID (stepGravityGunPid) rather than hard position snapping so held props (and live grenades mid-flight) still collide with world brushes.

HE Grenade Fuse & Blast Pipeline: WeaponSystem.throwGrenade() spawns a kind: 'grenade' VPhysics body via GoldSrcPhysicsEngine.spawnGrenade() (ownerActorId: 0) with a wall-clamped spawn origin, velocity inheritance, CCD sweeps, and a tick-anchored GrenadeData.detonateTick (1.8 s = 180 ticks). stepGrenades() runs inside stepSecondaryPhysics(), keeps live grenades awake, removes expired bodies before detonation, and delegates blast impulses/damage/VFX/audio directly to applyExplosionImpulse().

E. Renderer Lifecycle & Zero-Leak Map Switching (WorldRenderer.dispose)
SurfApp.loadMap() calls this.nameplates?.dispose() and this.renderer?.dispose() before constructing a new WorldRenderer against the existing <canvas>.

WorldRenderer.dispose() is idempotent (this.disposed guard) and must always:

Remove the window 'resize' listener (handleResize).

Detach vmRoot from vmScene (this.vmScene.remove(this.vmRoot)) without disposing vmRoot's geometries/materials, because ViewmodelRig persists across map loads.

Deduplicate and dispose every BufferGeometry, Material, Sprite, and attached CanvasTexture map (map, emissiveMap, normalMap, etc.) across both this.scene and this.sharedMaterials (covering brush styles, prop materials, third-person actor rig materials, WorldSign textures, and makeHazardTexture()).

Clear dynamic entity maps (rigidBodyMeshes, ropeLines, vehicleVisuals, actorVisuals), active FX arrays (explosionEffects, tracerEffects, particleEffects, decals), this.scene, this.renderer.renderLists, and call this.renderer.dispose().

Never call this.renderer.forceContextLoss(), so the shared <canvas> element can immediately initialize a fresh THREE.WebGLRenderer for the next map.

F. Hotkey & Input Conventions
1 / 2 / 3: Weapon slots (Scout, USP .45, Knife); 4: Toggle Gravity Gun (Physics Gun); 5: Equip HE Grenade (press 5 again or LMB for overhand throw, RMB for underhand lob); Q: Quick-switch.

E: Context-sensitive interact (exitVehicle -> releaseHeldBody -> enterVehicle -> tryPickupLookedWeapon -> tryGrabRigidBody).

M: Swap player team between Counter-Terrorists (TeamId.CT) and Terrorists (TeamId.T) and respawn teams at their respective spawn zones.

N: Toggle mp_solid_teammates (1 = solid hull boosting, 0 = teammate semiclip).

F3 (Hold): Display T vs. CT live match scoreboard overlay.

C (while driving): Toggle 3rd-person chase camera vs. cockpit camera.

B / C / V (on foot): Stage checkpoint respawn / save practice checkpoint / load practice checkpoint.

T / F / X: Spawn crate / detonate test blast / reset props & subsystems.

R: Reload firearm or restock HE grenades on Slot 5 (or exit vehicle if driving; full reset if holding Knife or dead).

4. Coding Conventions for AI Assistants
TypeScript Strictness: Maintain explicit interfaces for subsystem and combat configs (SourceRigidBody, GrenadeData, SourceJoint, SourceRope, WaterVolume, SourceVehicle, LadderVolume, MapNavGraph, ActorInputCmd, BotProfile, TeamSpawnConfig, MatchHudState, ScoreboardRow, KillFeedEntry). Only use valid NavFlag literals when authoring map waypoints.

Complete File Outputs: When modifying core files (GoldSrcPhysicsEngine.ts, SurfApp.ts, WorldRenderer.ts, BotController.ts, HudController.ts), preserve existing public APIs, telemetry hooks (SubsystemTelemetry, PhysicsCallbacks), and map factory signatures (ExtendedMapBuildResult).

Frame-Rate Independence: Simulation and bot AI logic run strictly inside SurfApp.stepPhysicsTick() at 100 Hz (FIXED_DT = 0.01). Camera smoothing, viewmodel sway, third-person limb animation, nameplate positioning, and visual interpolation belong in SurfApp.frame() / WorldRenderer.update() using exponential smoothing 1 - Math.exp(-rate * frameDt).

<FollowUp label="Want me to output the complete patched SurfApp.ts and WeaponSystem.ts wired to BotController and TeamMatchManager?" query="Output the complete updated SurfApp.ts and WeaponSystem.ts wired to BotController, TeamMatchManager, traceRayWithActors, and WorldRenderer.syncActors."/>

need to wire simulateAllBotsAndPvp() into SurfApp's fixed-tick loop and bot AI?


MenuController.ts :
// src/ui/MenuController.ts
import { f32 } from '../core/constants';
import { F32, I32, PhysicsMemoryAbi } from '../core/memoryAbi';
import { DEFAULT_MAP_ID, getMapById, MAP_LIST, MapId } from '../maps/mapRegistry';

export interface MenuCallbacks {
  onPlay: () => void;
  onRestart: () => void;
  onMapSelect: (mapId: MapId) => void;
  onSensitivityChange: (sens: number) => void;
  onBaseFovChange: (fov: number) => void;
  onScout260Change: (enabled: boolean) => void;
  onStrafeHudChange: (visible: boolean) => void;
  onDebugChange: (enabled: boolean) => void;
  onMuteChange: (muted: boolean) => void;
}

export class MenuController {
  private readonly abi: PhysicsMemoryAbi;
  private readonly callbacks: MenuCallbacks;

  private readonly slAirAccel = document.getElementById('sl-airaccel') as HTMLInputElement;
  private readonly slMaxVel = document.getElementById('sl-maxvel') as HTMLInputElement;
  private readonly slGravity = document.getElementById('sl-gravity') as HTMLInputElement;
  private readonly slSens = document.getElementById('sl-sens') as HTMLInputElement;
  private readonly slFov = document.getElementById('sl-fov') as HTMLInputElement;

  private readonly valAirAccel = document.getElementById('val-airaccel')!;
  private readonly valMaxVel = document.getElementById('val-maxvel')!;
  private readonly valGravity = document.getElementById('val-gravity')!;
  private readonly valSens = document.getElementById('val-sens')!;
  private readonly valFov = document.getElementById('val-fov')!;

  private readonly btnDefault = document.getElementById('preset-default')!;
  private readonly btnHardcore = document.getElementById('preset-hardcore')!;
  private readonly presetInd = document.getElementById('preset-indicator')!;
  private readonly ngCvars = document.getElementById('ng-cvars')!;

  private readonly tgAutoBhop = document.getElementById('tg-autobhop') as HTMLInputElement;
  private readonly tgScout260 = document.getElementById('tg-scout260') as HTMLInputElement;
  private readonly tgStrafe = document.getElementById('tg-strafe') as HTMLInputElement;
  private readonly tgDebug = document.getElementById('tg-debug') as HTMLInputElement;
  private readonly tgMute = document.getElementById('tg-mute') as HTMLInputElement;
  private readonly debugPill = document.getElementById('debug-pill')!;

  private selectedMapId: MapId;
  private readonly mapButtons = new Map<MapId, HTMLButtonElement>();
  private mapDescEl: HTMLElement | null = null;

  constructor(
    abi: PhysicsMemoryAbi,
    callbacks: MenuCallbacks,
    initialMapId: MapId = DEFAULT_MAP_ID,
  ) {
    this.abi = abi;
    this.callbacks = callbacks;
    this.selectedMapId = initialMapId;

    this.mountMapSelector();

    this.btnDefault.addEventListener('click', () => this.applyPreset('default'));
    this.btnHardcore.addEventListener('click', () => this.applyPreset('hardcore'));

    this.slAirAccel.addEventListener('input', () => {
      this.abi.f32[F32.CVAR_AIRACCEL] = f32(Number(this.slAirAccel.value));
      this.syncAll();
    });
    this.slMaxVel.addEventListener('input', () => {
      this.abi.f32[F32.CVAR_MAXVEL] = f32(Number(this.slMaxVel.value));
      this.syncAll();
    });
    this.slGravity.addEventListener('input', () => {
      this.abi.f32[F32.CVAR_GRAVITY] = f32(Number(this.slGravity.value));
      this.syncAll();
    });
    this.slSens.addEventListener('input', () => {
      const sens = Number(this.slSens.value);
      this.valSens.textContent = sens.toFixed(2);
      this.callbacks.onSensitivityChange(sens);
    });
    this.slFov.addEventListener('input', () => {
      const fov = Number(this.slFov.value);
      this.valFov.textContent = `${fov}°`;
      this.callbacks.onBaseFovChange(fov);
    });

    this.tgAutoBhop.addEventListener('change', () => {
      this.abi.i32[I32.AUTOBHOP] = this.tgAutoBhop.checked ? 1 : 0;
    });
    this.tgScout260.addEventListener('change', () => {
      this.abi.i32[I32.LEGACY_SCOUT] = this.tgScout260.checked ? 1 : 0;
      this.callbacks.onScout260Change(this.tgScout260.checked);
    });
    this.tgStrafe.addEventListener('change', () => {
      this.callbacks.onStrafeHudChange(this.tgStrafe.checked);
    });
    this.tgDebug.addEventListener('change', () => {
      this.debugPill.classList.toggle('active', this.tgDebug.checked);
      this.callbacks.onDebugChange(this.tgDebug.checked);
    });
    this.tgMute.addEventListener('change', () => {
      this.callbacks.onMuteChange(this.tgMute.checked);
    });

    document.getElementById('btn-play')?.addEventListener('click', () => this.callbacks.onPlay());
    document
      .getElementById('btn-restart-menu')
      ?.addEventListener('click', () => this.callbacks.onRestart());
  }

  private mountMapSelector(): void {
    let container = document.getElementById('map-selector');
    if (!container) {
      const playBtn = document.getElementById('btn-play');
      const host = playBtn?.parentElement;
      if (!host) return;

      container = document.createElement('div');
      container.id = 'map-selector';
      container.style.cssText =
        'display:flex;flex-direction:column;gap:8px;margin-bottom:14px;padding:10px 12px;' +
        'border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.22);';
      host.insertBefore(container, playBtn);
    }

    container.innerHTML = '';

    const header = document.createElement('div');
    header.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;font-size:11px;' +
      'letter-spacing:0.08em;text-transform:uppercase;color:#94a3b8;font-weight:700;';
    header.innerHTML = '<span>SELECT MAP</span><span id="map-tier-badge" style="color:#38bdf8;"></span>';
    container.appendChild(header);

    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;';
    container.appendChild(btnRow);

    for (const mapDef of MAP_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.mapId = mapDef.id;
      btn.textContent = mapDef.shortName;
      btn.style.cssText =
        'padding:7px 8px;border-radius:7px;font-size:11px;font-weight:700;cursor:pointer;' +
        'border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.8);color:#cbd5e1;' +
        'transition:all 0.14s ease;';
      btn.addEventListener('click', () => {
        if (this.selectedMapId === mapDef.id) return;
        this.setSelectedMap(mapDef.id);
        this.callbacks.onMapSelect(mapDef.id);
      });
      btnRow.appendChild(btn);
      this.mapButtons.set(mapDef.id, btn);
    }

    this.mapDescEl = document.createElement('div');
    this.mapDescEl.style.cssText = 'font-size:11px;line-height:1.35;color:#94a3b8;';
    container.appendChild(this.mapDescEl);

    this.setSelectedMap(this.selectedMapId);
  }

  public setSelectedMap(mapId: MapId): void {
    this.selectedMapId = mapId;
    const def = getMapById(mapId);

    for (const [id, btn] of this.mapButtons.entries()) {
      const active = id === mapId;
      btn.classList.toggle('active', active);
      btn.style.background = active ? 'rgba(56, 189, 248, 0.22)' : 'rgba(30, 41, 59, 0.8)';
      btn.style.borderColor = active ? '#38bdf8' : 'rgba(148, 163, 184, 0.28)';
      btn.style.color = active ? '#f8fafc' : '#cbd5e1';
    }

    const badge = document.getElementById('map-tier-badge');
    if (badge) badge.textContent = `${def.difficulty} • ${def.stages} STAGES`;
    if (this.mapDescEl) this.mapDescEl.textContent = `${def.name} — ${def.description}`;
  }

  public setDebugChecked(checked: boolean): void {
    this.tgDebug.checked = checked;
    this.debugPill.classList.toggle('active', checked);
  }

  public syncAll(): void {
    const aa = Math.round(this.abi.f32[F32.CVAR_AIRACCEL]);
    const mv = Math.round(this.abi.f32[F32.CVAR_MAXVEL]);
    const gv = Math.round(this.abi.f32[F32.CVAR_GRAVITY]);

    this.slAirAccel.value = String(aa);
    this.valAirAccel.textContent = String(aa);

    this.slMaxVel.value = String(mv);
    this.valMaxVel.textContent = String(mv);

    this.slGravity.value = String(gv);
    this.valGravity.textContent = String(gv);

    this.ngCvars.textContent = `aa:${aa} mv:${mv}`;

    const isDef = aa === 100 && mv === 3500 && gv === 800;
    const isHc = aa === 150 && mv === 4500 && gv === 800;
    this.btnDefault.classList.toggle('active', isDef);
    this.btnHardcore.classList.toggle('active', isHc);
    this.presetInd.textContent = isDef ? 'DEFAULT' : isHc ? 'HARDCORE' : 'CUSTOM';
  }

  private applyPreset(name: 'default' | 'hardcore'): void {
    if (name === 'hardcore') {
      this.abi.f32[F32.CVAR_AIRACCEL] = f32(150.0);
      this.abi.f32[F32.CVAR_MAXVEL] = f32(4500.0);
      this.abi.f32[F32.CVAR_GRAVITY] = f32(800.0);
    } else {
      this.abi.f32[F32.CVAR_AIRACCEL] = f32(100.0);
      this.abi.f32[F32.CVAR_MAXVEL] = f32(3500.0);
      this.abi.f32[F32.CVAR_GRAVITY] = f32(800.0);
    }
    this.syncAll();
  }
} ;;

BotController.ts : // src/gameplay/BotController.ts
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
  /** Angular aim-error half-cone in radians (e.g. 0.015–0.055 rad) */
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
];

export class BotController {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly callbacks: BotControllerCallbacks;
  private nav: MapNavGraph = { waypoints: [] };
  private bots = new Map<number, BotRuntime>();

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    callbacks: BotControllerCallbacks = {},
  ) {
    this.abi = abi;
    this.physics = physics;
    this.callbacks = callbacks;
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
    this.bots.set(actorId, {
      actorId,
      profile: fullProfile,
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
    });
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
      if (this.abi.i32[ib + ActorI32.ALIVE] === 0) continue;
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
    // Emit running footstep sound cues every 25 ticks for any loud actor
    if (tick % 25 === 0) {
      this.emitFootstepCues(tick);
    }

    for (const bot of this.bots.values()) {
      const i = ACTOR_I32_BASE_INDEX + bot.actorId * ACTOR_I32_STRIDE;
      if (this.abi.i32[i + ActorI32.ACTIVE] === 0 || this.abi.i32[i + ActorI32.ALIVE] === 0) {
        continue;
      }
      const cmd = this.thinkBot(bot, tick);
      this.physics.setActorInput(bot.actorId, cmd);
    }
  }

  private emitFootstepCues(tick: number): void {
    for (let id = 0; id < MAX_ACTORS; id++) {
      const i = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (this.abi.i32[i + ActorI32.ACTIVE] === 0 || this.abi.i32[i + ActorI32.ALIVE] === 0) {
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
          { x: this.abi.f32[f + ActorF32.POS_X], y: this.abi.f32[f + ActorF32.POS_Y], z: this.abi.f32[f + ActorF32.POS_Z] },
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
          bot.aimErrYaw = (Math.random() * 2 - 1) * bot.profile.aimErrorConeRad;
          bot.aimErrPitch = (Math.random() * 2 - 1) * bot.profile.aimErrorConeRad * 0.6;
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
      if (i32Arr[ei + ActorI32.ALIVE] === 0) {
        bot.targetActorId = -1;
        bot.state = 'ROUTE_TO_OBJECTIVE';
      } else {
        // Aim at enemy chest/head with humanized error cone
        const aimZ =
          f32Arr[ef + ActorF32.POS_Z] + (bot.profile.aggression > 0.65 ? 24 : 12);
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
          // Counter-strafe to stop before firing
          if (spdXY > 38) {
            fmove = 0;
            smove = 0;
          } else {
            buttons |= IN_ATTACK;
            this.fireBotWeapon(bot, eyePos, curYaw, curPitch, tick);
          }
        } else {
          // Micro-strafe between bursts
          if (tick >= bot.strafeFlipTick) {
            bot.strafeSign *= -1;
            bot.strafeFlipTick = tick + 35 + Math.floor(Math.random() * 45);
          }
          smove = bot.strafeSign * 250;
          if (horiz > 650) fmove = 180;
        }

        // Low clip or low HP -> Retreat / Reload
        if (bot.clipAmmo <= 0) {
          bot.state = 'RETREAT_RELOAD';
          bot.reloadFinishTick = tick + 125;
          buttons |= IN_RELOAD;
        }
      }
    } else if (bot.state === 'RETREAT_RELOAD') {
      // Back away while reloading
      if (bot.lastSeenPos) {
        desiredYaw = Math.atan2(bot.lastSeenPos.y - pos.y, bot.lastSeenPos.x - pos.x);
      }
      fmove = -250;
      smove = bot.strafeSign * 140;
    } else if (bot.state === 'PLANT_OR_DEFUSE') {
      // Hold duck at bombsite for 3.0s (300 ticks)
      buttons |= IN_DUCK;
      bot.objectiveProgressTicks++;
      if (bot.objectiveProgressTicks >= 300) {
        bot.objectiveProgressTicks = 0;
        bot.state = 'ROUTE_TO_OBJECTIVE';
        this.callbacks.onObjectiveComplete?.(bot.actorId, team);
      }
    } else {
      // ROUTE_TO_OBJECTIVE
      const navResult = this.followNavPath(bot, pos, team, tick);
      desiredYaw = navResult.yaw;
      desiredPitch = navResult.pitch;
      fmove = navResult.fmove;
      smove = navResult.smove;
      buttons |= navResult.buttons;

      // Sound-triggered alertness: glance toward heard enemy footsteps/gunfire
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

    // Buy Scout ($2750) if affordable, otherwise keep USP .45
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
      if (i32Arr[oi + ActorI32.ACTIVE] === 0 || i32Arr[oi + ActorI32.ALIVE] === 0) continue;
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

      // 110° FOV cone (cos 55° ≈ 0.57), widened if sound-alerted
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
    const spread = (isScout ? 0.012 : 0.025) + bot.burstShotsFired * 0.008;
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

    bot.clipAmmo = Math.max(0, bot.clipAmmo - 1);
    bot.burstShotsFired++;
    if (isScout) {
      bot.nextFireTick = tick + 125; // 1.25 s bolt cycle
      bot.burstShotsFired = 0;
    } else if (bot.burstShotsFired >= 3) {
      bot.nextFireTick = tick + 42; // Burst recoil cooldown
      bot.burstShotsFired = 0;
    } else {
      bot.nextFireTick = tick + 18;
    }

    // Gunfire alerts nearby enemy bots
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
      return { yaw: this.abi.f32[ACTOR_F32_BASE_INDEX + bot.actorId * ACTOR_F32_STRIDE + ActorF32.YAW], pitch: 0, fmove: 0, smove: 0, buttons: 0 };
    }

    // Compute new A* path if empty or finished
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

    // Edge-flag actions (jump, duck, ladder, surf_ramp)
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
      // Release W on surf ramps and hold A/D into ramp side
      fmove = 0;
      smove = bot.strafeSign * 250;
    }

    // Basic stuck recovery every 50 ticks (0.5 s)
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
    // Fallback: patrol opposite team spawn or random waypoint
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
} ;; 


// BotAI.ts : // src/gameplay/BotAI.ts
import { FIXED_DT, FL_DUCKING, HULL_DUCK, HULL_STAND, IN_JUMP } from '../core/constants';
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
  GoldSrcPhysicsEngine,
  IN_ATTACK,
  Vec3,
} from '../physics/GoldSrcPhysicsEngine';

export interface BotKillEvent {
  killerId: number;
  victimId: number;
  weapon: string;
  headshot: boolean;
  hitPoint: Vec3;
}

interface BotBrain {
  fireCooldown: number;
  strafeSign: number;
  strafeTimer: number;
  wanderYaw: number;
  wanderTimer: number;
}

export class BotAI {
  private readonly brains: BotBrain[] = Array.from({ length: MAX_ACTORS }, () => ({
    fireCooldown: 0.5,
    strafeSign: 1,
    strafeTimer: 1.0,
    wanderYaw: 0,
    wanderTimer: 1.5,
  }));

  public reset(): void {
    for (let i = 0; i < MAX_ACTORS; i++) {
      this.brains[i] = {
        fireCooldown: 0.4 + Math.random() * 0.5,
        strafeSign: Math.random() < 0.5 ? -1 : 1,
        strafeTimer: 0.8 + Math.random() * 1.2,
        wanderYaw: Math.random() * Math.PI * 2,
        wanderTimer: 1.0 + Math.random() * 2.0,
      };
    }
  }

  /** Called every 100 Hz tick right BEFORE physics.simulateAllBotsAndPvp() */
  public tick(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    canFight: boolean,
  ): BotKillEvent[] {
    const kills: BotKillEvent[] = [];
    const f32Arr = abi.f32;
    const i32Arr = abi.i32;

    for (let id = 1; id < MAX_ACTORS; id++) {
      const idxI = ACTOR_I32_BASE_INDEX + id * ACTOR_I32_STRIDE;
      if (
        i32Arr[idxI + ActorI32.ACTIVE] !== 1 ||
        i32Arr[idxI + ActorI32.ALIVE] !== 1 ||
        i32Arr[idxI + ActorI32.IS_BOT] !== 1
      ) {
        continue;
      }

      const brain = this.brains[id];
      brain.fireCooldown = Math.max(0, brain.fireCooldown - FIXED_DT);
      brain.strafeTimer -= FIXED_DT;
      if (brain.strafeTimer <= 0) {
        brain.strafeSign *= -1;
        brain.strafeTimer = 0.65 + Math.random() * 1.1;
      }

      const idxF = ACTOR_F32_BASE_INDEX + id * ACTOR_F32_STRIDE;
      const myTeam = i32Arr[idxI + ActorI32.TEAM] as TeamId;
      const myPos: Vec3 = {
        x: f32Arr[idxF + ActorF32.POS_X],
        y: f32Arr[idxF + ActorF32.POS_Y],
        z: f32Arr[idxF + ActorF32.POS_Z],
      };
      const myEye: Vec3 = { x: myPos.x, y: myPos.y, z: myPos.z + f32Arr[idxF + ActorF32.VIEW_OFS_Z] };
      const curYaw = f32Arr[idxF + ActorF32.YAW];

      // Freeze-time: hold position
      if (!canFight) {
        physics.setActorInput(id, { fmove: 0, smove: 0, yaw: curYaw, pitch: 0, buttons: 0 });
        continue;
      }

      // Find nearest alive enemy
      let targetId = -1;
      let targetDist = Infinity;
      let targetEye: Vec3 | null = null;
      let hasLos = false;

      for (let other = 0; other < MAX_ACTORS; other++) {
        if (other === id) continue;
        const oI = ACTOR_I32_BASE_INDEX + other * ACTOR_I32_STRIDE;
        if (i32Arr[oI + ActorI32.ACTIVE] !== 1 || i32Arr[oI + ActorI32.ALIVE] !== 1) continue;
        const oTeam = i32Arr[oI + ActorI32.TEAM] as TeamId;
        if (oTeam === TeamId.SPEC || oTeam === myTeam) continue;

        const oF = ACTOR_F32_BASE_INDEX + other * ACTOR_F32_STRIDE;
        const duck = (i32Arr[oI + ActorI32.FLAGS] & FL_DUCKING) !== 0;
        const halfZ = duck ? HULL_DUCK.hz : HULL_STAND.hz;
        const eye: Vec3 = {
          x: f32Arr[oF + ActorF32.POS_X],
          y: f32Arr[oF + ActorF32.POS_Y],
          z: f32Arr[oF + ActorF32.POS_Z] + halfZ * 0.55,
        };
        const d = Math.hypot(eye.x - myEye.x, eye.y - myEye.y, eye.z - myEye.z);
        if (d < targetDist) {
          const dir = { x: (eye.x - myEye.x) / d, y: (eye.y - myEye.y) / d, z: (eye.z - myEye.z) / d };
          const worldRay = physics.traceRay(myEye, dir, d);
          const visible = !worldRay.hit || worldRay.distance >= d - 28;
          if (visible || !hasLos) {
            targetId = other;
            targetDist = d;
            targetEye = eye;
            hasLos = visible;
          }
        }
      }

      const cmd: ActorInputCmd = { fmove: 0, smove: 0, yaw: curYaw, pitch: 0, buttons: 0 };

      if (targetId !== -1 && targetEye) {
        const dx = targetEye.x - myEye.x;
        const dy = targetEye.y - myEye.y;
        const dz = targetEye.z - myEye.z;
        const horiz = Math.max(1, Math.hypot(dx, dy));
        const aimYaw = Math.atan2(dy, dx);
        const aimPitch = -Math.atan2(dz, horiz); // Source pitch (+down)

        cmd.yaw = aimYaw;
        cmd.pitch = aimPitch;
        cmd.fmove = targetDist > 340 ? 250 : targetDist < 170 ? -180 : 0;
        cmd.smove = hasLos ? brain.strafeSign * 210 : 0;

        if (hasLos && brain.fireCooldown <= 0 && targetDist < 2200) {
          cmd.buttons |= IN_ATTACK;
          brain.fireCooldown = 0.38 + Math.random() * 0.35;

          // Slight bot inaccuracy spread
          const spread = 0.032;
          const sx = (Math.random() - 0.5) * spread;
          const sy = (Math.random() - 0.5) * spread;
          const sz = (Math.random() - 0.5) * spread;
          const invD = 1 / Math.max(1, targetDist);
          const shotDir: Vec3 = {
            x: dx * invD + sx,
            y: dy * invD + sy,
            z: dz * invD + sz,
          };
          const shotHit = physics.traceRayWithActors(myEye, shotDir, 2400, id);
          if (shotHit.hit && shotHit.actorId !== undefined && shotHit.hitGroup !== undefined) {
            const slot = i32Arr[idxI + ActorI32.ACTIVE_SLOT];
            const isScout = slot === 1;
            const dmgRes = physics.applyActorDamage(
              shotHit.actorId,
              isScout ? 75 : 30,
              shotHit.hitGroup,
              isScout ? 0.85 : 0.5,
              shotHit.point,
              shotDir,
              isScout ? 2400 : 1100,
            );
            if (dmgRes.killed) {
              kills.push({
                killerId: id,
                victimId: shotHit.actorId,
                weapon: isScout ? 'SCOUT' : 'USP .45',
                headshot: shotHit.hitGroup === HitGroup.HEAD,
                hitPoint: shotHit.point,
              });
            }
          }
        }
      } else {
        // Patrol when no target exists
        brain.wanderTimer -= FIXED_DT;
        if (brain.wanderTimer <= 0) {
          brain.wanderYaw = curYaw + (Math.random() - 0.5) * 2.2;
          brain.wanderTimer = 1.4 + Math.random() * 2.0;
        }
        cmd.yaw = brain.wanderYaw;
        cmd.fmove = 220;
      }

      // Hop over small ledges if stuck while trying to move forward
      const speedXY = Math.hypot(f32Arr[idxF + ActorF32.VEL_X], f32Arr[idxF + ActorF32.VEL_Y]);
      if (Math.abs(cmd.fmove) > 100 && speedXY < 18 && Math.random() < 0.04) {
        cmd.buttons |= IN_JUMP;
      }

      physics.setActorInput(id, cmd);
    }

    return kills;
  }
}
