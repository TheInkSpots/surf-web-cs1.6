# surf-web-cs1.6
Demo: https://theinkspots.github.io/surf-web-cs1.6/

<img width="2491" height="1167" alt="image" src="https://github.com/user-attachments/assets/92dda728-00fe-45f7-a1fb-8b497154bfba" />

## 1. Project Overview
A browser-based Counter-Strike 1.6 Surf & Source VPhysics sandbox built with **TypeScript** and **Three.js**. It pairs a deterministic **100 Hz (`FIXED_DT = 0.01`) GoldSrc/Source `CGameMovement` multi-actor controller** with a **Rapier-inspired TGS Soft + NGS rigid-body solver**, communicating across a zero-allocation `WebAssembly.Memory` / typed-array ABI (`PhysicsMemoryAbi`).

### Core Capabilities
- **Multi-Actor GoldSrc Movement (`GoldSrcPhysicsEngine`):** Exact `f32`-quantized GoldSrc/Source movement math (`AirAccelerate`, `Accelerate`, `Friction`, `ClipVelocity`, multi-plane `PM_FlyMove` with crease cross-products, `StepMove`, crouch/uncrouch hull transitions, sub-tick midpoint yaw, and surf ramp-seam dead-stop recovery) generalized across an indexed actor pool (`MAX_ACTORS = 16`) via zero-duplication slot swapping (`copyPrimaryToActorSlot` / `copyActorSlotToPrimary`).
- **T vs. CT Combat, Configurable Bots & Match Loop (`TeamMatchManager`, `BotController`, `BotAI`):** Pre-match `BotMatchConfig` (with/without bots toggle for solo surf vs. bot combat, independent CT and T bot counts capped at `MAX_BOT_COUNT = 15`, and 0–100% shooting accuracy scaling aim cones and shot spread), team assignment (`T`, `CT`, `SPEC`), round timer/economy, solid PvP hull-vs-hull collisions with CS 1.6 teammate head-boosting (`mp_solid_teammates`), 4-zone segmented hitboxes (`Head 4.0x`, `Stomach 1.25x`, `Chest 1.0x`, `Legs 0.75x`) with Kevlar/helmet damage reduction, HE grenade radial actor blast damage/knockback, and PODBot/ZBot-style AI (waypoint A* graph, 5-state FSM, humanized reaction delay/aim cone, footstep/gunfire sound alertness).
- **Rigid-Body & Subsystem Pipeline:** Substepped TGS Soft velocity solver, unbiased relaxation, NGS position projection, circular Coulomb + torsional patch friction, selective CCD sweeps, sleeping islands, articulated breakable ragdolls/joints (with seamless actor death handoff), Verlet ropes, buoyancy/swimming, ladder climbing, Velocity-PID Gravity Gun, 4-wheel raycast vehicles, and deterministic tick-fused HE grenades.
- **Rendering & Nameplates (`WorldRenderer`, `TeammateNameplates`):** Three.js WebGL renderer translating Hammer Z-up coordinates to Three.js Y-up space, featuring BSP brush meshes, dynamic rigid-body/rope/vehicle/joint visual sync, articulated third-person T (Phoenix/Leet) & CT (SAS/GIGN) models with equipped weapon meshes, muzzle flashes, red emissive hit-flashes, semiclip proximity fade, green billboard display names above teammates' heads, viewmodel rig overlay, tracers/particles/decals, a spring-arm third-person vehicle chase camera, and deterministic zero-leak GPU resource disposal across map reloads.
- **Gameplay & UI (`WeaponSystem`, `HudController`, `CombatHudOverlay`, `MenuController`, `SurfAudioEngine`):** Scout / USP .45 / Knife (with 3× backstab) / HE Grenade weapon system, run timer with checkpoint splits and personal bests, strafe-sync telemetry HUD, T vs. CT round score/clock bar, live kill feed, hold-`[F3]` scoreboard overlay, pause/pre-match settings menu (map select, bot match config, cvars, sensitivity, FOV, debug), and finite-guarded procedural Web Audio synthesizer.

---

## 2. Directory & File Structure

```text
index.html                           # Canvas mount, HUD clusters, T vs. CT match bar, kill feed, [F3] scoreboard, settings menu
src/
├── main.ts                          # Entry point: mounts canvas and initializes SurfApp
├── app/SurfApp.ts                   # Main loop (100 Hz fixed step + variable render), map switching, BotMatchConfig & match/kill-feed orchestration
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
│   ├── BotController.ts             # PODBot/ZBot AI: MapNavGraph A* routing, 5-state FSM, accuracy-scaled aim cone/spread, sound alertness
│   ├── BotAI.ts                     # Lightweight fallback/arena bot AI driver with accuracy-scaled shot spread
│   ├── TeamMatchManager.ts          # T vs. CT team assignment, BotMatchConfig roster spawning, CS 1.6 economy, round win evaluation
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
    └── MenuController.ts            # Pause/pre-match settings overlay (map select, BotMatchConfig panel, sensitivity, FOV, airaccel/maxvel cvars, debug)
```

## 1. Project Overview
A browser-based Counter-Strike 1.6 Surf & Source VPhysics sandbox built with **TypeScript** and **Three.js**. It pairs a deterministic **100 Hz (`FIXED_DT = 0.01`) GoldSrc/Source `CGameMovement` multi-actor controller** with a **Rapier-inspired TGS Soft + NGS rigid-body solver**, communicating across a zero-allocation `WebAssembly.Memory` / typed-array ABI (`PhysicsMemoryAbi`).

### Core Capabilities
- **Multi-Actor GoldSrc Movement (`GoldSrcPhysicsEngine`):** Exact `f32`-quantized GoldSrc/Source movement math (`AirAccelerate`, `Accelerate`, `Friction`, `ClipVelocity`, multi-plane `PM_FlyMove` with crease cross-products, `StepMove`, crouch/uncrouch hull transitions, sub-tick midpoint yaw, and surf ramp-seam dead-stop recovery) generalized across an indexed actor pool (`MAX_ACTORS = 16`) via zero-duplication slot swapping (`copyPrimaryToActorSlot` / `copyActorSlotToPrimary`).
- **T vs. CT Combat, Configurable Bots & Match Loop (`TeamMatchManager`, `BotController`, `BotAI`):** Pre-match `BotMatchConfig` (with/without bots toggle for solo surf vs. bot combat, independent CT and T bot counts capped at `MAX_BOT_COUNT = 15`, and 0–100% shooting accuracy scaling aim cones and shot spread), team assignment (`T`, `CT`, `SPEC`), round timer/economy, solid PvP hull-vs-hull collisions with CS 1.6 teammate head-boosting (`mp_solid_teammates`), 4-zone segmented hitboxes (`Head 4.0x`, `Stomach 1.25x`, `Chest 1.0x`, `Legs 0.75x`) with Kevlar/helmet damage reduction, HE grenade radial actor blast damage/knockback, and PODBot/ZBot-style AI (waypoint A* graph, 5-state FSM, humanized reaction delay/aim cone, footstep/gunfire sound alertness).
- **Rigid-Body & Subsystem Pipeline:** Substepped TGS Soft velocity solver, unbiased relaxation, NGS position projection, circular Coulomb + torsional patch friction, selective CCD sweeps, sleeping islands, articulated breakable ragdolls/joints (with seamless actor death handoff), Verlet ropes, buoyancy/swimming, ladder climbing, Velocity-PID Gravity Gun, 4-wheel raycast vehicles, and deterministic tick-fused HE grenades.
- **Rendering & Nameplates (`WorldRenderer`, `TeammateNameplates`):** Three.js WebGL renderer translating Hammer Z-up coordinates to Three.js Y-up space, featuring BSP brush meshes, dynamic rigid-body/rope/vehicle/joint visual sync, articulated third-person T (Phoenix/Leet) & CT (SAS/GIGN) models with equipped weapon meshes, muzzle flashes, red emissive hit-flashes, semiclip proximity fade, green billboard display names above teammates' heads, viewmodel rig overlay, tracers/particles/decals, a spring-arm third-person vehicle chase camera, and deterministic zero-leak GPU resource disposal across map reloads.
- **Gameplay & UI (`WeaponSystem`, `HudController`, `CombatHudOverlay`, `MenuController`, `SurfAudioEngine`):** Scout / USP .45 / Knife (with 3× backstab) / HE Grenade weapon system, run timer with checkpoint splits and personal bests, strafe-sync telemetry HUD, T vs. CT round score/clock bar, live kill feed, hold-`[F3]` scoreboard overlay, pause/pre-match settings menu (map select, bot match config, cvars, sensitivity, FOV, debug), and finite-guarded procedural Web Audio synthesizer.


---

## 3. Critical Architectural Rules & Invariants (Read Before Editing)

### A. Coordinate System & Euler Angles

* **Physics & Maps = Hammer Z-Up Right-Handed:**
* `+X` = East (default spawn yaw `0`), `+Y` = North (yaw = `+π/2`), `+Z` = Up.
* `computeAngleVectors(sourcePitch, yaw, roll)` follows Source convention where positive `sourcePitch` looks downward. When converting from `InputController.viewPitch` (where positive looks upward), always negate pitch: `computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0)`.


* **Three.js Renderer = Y-Up:**
* All Hammer-to-Three.js axis swaps stay encapsulated inside `WorldRenderer` and `TeammateNameplates` (`gsToThree(gx, gy, gz)` maps `(x, y, z) -> (x, z, -y)`). Never mix Three.js Y-up coordinates into `GoldSrcPhysicsEngine`, `BotController`, `SurfApp`, or map files.



### B. Deterministic `f32` Math & Multi-Actor Memory ABI

* All player and bot physics state lives in `PhysicsMemoryAbi` (`this.abi.f32` and `this.abi.i32`) indexed by `F32.*`, `I32.*`, and strided `ActorF32` / `ActorI32` slots (`MAX_ACTORS = 16`, 16 floats + 16 ints per actor).
* **ABI Buffer Sizing Invariant (`memoryAbi.ts`):** `f32` spans `F32_BUFFER_LENGTH = ACTOR_F32_BASE_INDEX + MAX_ACTORS * ACTOR_F32_STRIDE` (320 floats = 1280 bytes at offset 0), and `i32` starts at `I32_BYTE_OFFSET = 2048` with `I32_BUFFER_LENGTH = 320` ints (1280 bytes). Never shrink these views below 320 elements or overlap their byte ranges, or out-of-bounds reads will produce `undefined -> NaN` in camera transforms and Web Audio `AudioParam`s.
* Always check actor slot liveness with `!== 1` (`i32[idx + ActorI32.ACTIVE] !== 1 || i32[idx + ActorI32.ALIVE] !== 1`) rather than `=== 0` so uninitialized or out-of-bounds slots never evaluate as active.
* **Actor 0 Slot Swapping:** Actor `0` is always the local human player; slots `1..15` (`MAX_BOT_COUNT = MAX_ACTORS - 1`) hold bots or remote players. `stepSingleBotMovement(id)` uses `copyActorSlotToPrimary(id)` -> `stepCoreMovement(false)` (skipping `stepSecondaryPhysics()`) -> `copyPrimaryToActorSlot(id)` so bots run 100% identical GoldSrc physics without stepping rigid bodies multiple times per tick. `simulateAllBotsAndPvp()` saves and restores Actor `0`'s interpolation (`PREV_X/Y/Z`, `PREV_VIEW_OFS_Z`) and primary-only registers across the bot loop.
* Wrap velocity and position writes in `f32(...)` (`Math.fround`) inside `GoldSrcPhysicsEngine` to preserve single-precision determinism across snapshots (`capturePlayerSnapshot` / `restorePlayerSnapshot`).
* Keep hot-path sweeps allocation-free by reusing `traceScratch`, `bodyTraceScratch`, `auxTraceScratch`, and `StaticBrushBvh` scratch buffers.

### C. Pre-Match Bot Settings, Multi-Actor PvP, Hitboxes & Match HUD

* **Pre-Match & Pause Bot Configuration (`MenuController`, `BotMatchConfig`):**
* `MenuController` mounts `#bot-config-panel` directly above `#btn-play` before the user enters the map (and remains accessible via `[ESC]`), exposing:
1. `enabled` (`WITH BOTS` toggle): When `false` (solo mode), `TeamMatchManager.startNewRound()` leaves slots `1..15` inactive, `SurfApp.stepPhysicsTick()` skips `bots.stepTick()` and `physics.simulateAllBotsAndPvp()`, `matchActive` is `false` (hiding the T vs. CT round HUD), and `TeamMatchManager.evaluateRound()` suppresses elimination round restarts.
2. `ctCount` and `tCount`: Independent CT and T bot counts normalized so `ctCount + tCount <= MAX_BOT_COUNT` (`15`), prioritizing whichever slider was most recently adjusted.
3. `accuracyPct` (`0..100%`, tiers `EASY` / `NORMAL` / `HARD` / `EXPERT`): Passed to `BotController.setAccuracy()` (and `BotAI.setAccuracy()`), scaling both the angular aim-error cone (`aimErrYaw` / `aimErrPitch` re-rolled per shot for immediate live feedback), aim height offset, and per-shot firing spread (`baseSpread + burstSpread`).




* **Tick Order (`SurfApp.stepPhysicsTick`):** When bots are enabled (`hasBots`), `BotController.stepTick(tick)` writes bot `ActorInputCmd`s -> `GoldSrcPhysicsEngine.simulateTick()` steps Actor 0 (`stepCoreMovement(true)`) + VPhysics (`stepSecondaryPhysics`) -> `GoldSrcPhysicsEngine.simulateAllBotsAndPvp()` steps bots (`1..15`) and resolves PvP hulls -> `TeamMatchManager.evaluateRound(tick)` updates round scores/restarts.
* **PvP Collisions & Boosting (`mp_solid_teammates`):** Solid hull checks (`32×32×72` standing, `32×32×36` ducking, using `HULL_STAND.hx` / `HULL_STAND.hz` / `HULL_DUCK.hz`) allow vertical stacking where the upper actor receives `FL_ONGROUND` and inherits the lower actor's horizontal velocity via `BASE_VEL_X/Y`. When `mp_solid_teammates` is disabled (`[N]`), teammates pass through each other and fade opacity in `WorldRenderer.syncActors()`.
* **Segmented Hitboxes, Explosions & Ragdoll Handoff:**
* `traceRayWithActors()` tests 4 yaw-aligned OBBs per alive actor (`HEAD 4.0x`, `STOMACH 1.25x`, `CHEST 1.0x`, `LEGS 0.75x`).
* `applyActorDamage()` applies Kevlar/helmet reduction (legs ignore armor; head requires helmet) and, on lethal damage, marks `ActorI32.ALIVE = 0` and spawns a velocity-inheriting `createArticulatedRagdoll()` struck by the lethal bullet impulse while `WorldRenderer.syncActors()` hides the actor mesh.
* `applyExplosionImpulse(..., ownerActorId)` also applies BSP-occluded radial HE damage, knockback, and ragdoll death to bot actors (`1..MAX_ACTORS-1`), firing `onActorExplosionKill(killerId, victimId, sourceId)`.
* `damagePlayer()` and `restoreVitals()` keep Actor `0`'s `ActorI32.HP` and `ActorI32.ALIVE` synchronized with `PlayerVitalState`.


* **Bot AI & Maps (`BotController`, `deDust2.ts`):** Driven purely by `ActorInputCmd` (no teleporting or movement cheats). Uses `MapNavGraph` (`ExtendedMapBuildResult.navGraph`) with A* pathing and valid `NavFlag` values (`'ct_spawn'`, `'t_spawn'`, `'bombsite'`, `'jump'`, `'duck'`, `'ladder'`, `'surf_ramp'`, `'camp'`). Combat maps (`de_dust2`) provide separated `ctSpawns` and `tSpawns` arrays so opposing teams never spawn together.
* **Teammate Nameplates & Match UI:** `TeammateNameplates.sync()` renders green (`#4ade80`) billboard sprites above living teammates (`team === localTeam && id !== 0`). `SurfApp.recordKill()` and `buildMatchHudState()` feed `HudController`'s top-center T vs. CT score/timer bar, top-right kill feed (`[HS]` tags), and hold-`[F3]` scoreboard overlay.

### D. Subsystems & Dual-State Synchronization

* **Vehicle Driving:** `SurfApp.drivingVehicleId` and `GoldSrcPhysicsEngine.drivenVehicleId` must always be updated together via `enterVehicle()` / `exitVehicle()`. When `drivenVehicleId` is active, `GoldSrcPhysicsEngine.simulateTick()` skips standard player hull movement and pins `POS_X/Y/Z` to `chassis.pos + chassisUp * 36`.
* **Player Shadow Authority:** `resolvePlayerShadowCollisions(playerIsSurfing)` enforces one-way momentum when `playerIsSurfing === true` so rigid bodies never corrupt player speed on surf ramps, and ignores `'weapon'` and `'grenade'` bodies so thrown items never snag the thrower.
* **Gravity Gun PID:** Uses velocity-level PID (`stepGravityGunPid`) rather than hard position snapping so held props (and live grenades mid-flight) still collide with world brushes.
* **HE Grenade Fuse & Blast Pipeline:** `WeaponSystem.throwGrenade()` spawns a `kind: 'grenade'` VPhysics body via `GoldSrcPhysicsEngine.spawnGrenade()` (`ownerActorId: 0`) with a wall-clamped spawn origin, velocity inheritance, CCD sweeps, and a tick-anchored `GrenadeData.detonateTick` (`1.8 s = 180 ticks`). `stepGrenades()` runs inside `stepSecondaryPhysics()`, keeps live grenades awake, removes expired bodies before detonation, and delegates blast impulses/damage/VFX/audio directly to `applyExplosionImpulse()`.

### E. Renderer Lifecycle & Zero-Leak Map Switching (`WorldRenderer.dispose`)

* `SurfApp.loadMap()` calls `this.nameplates?.dispose()` and `this.renderer?.dispose()` before constructing a new `WorldRenderer` against the existing `<canvas>`.
* `WorldRenderer.dispose()` is idempotent (`this.disposed` guard) and must always:
1. Remove the `window` `'resize'` listener (`handleResize`).
2. Detach `vmRoot` from `vmScene` (`this.vmScene.remove(this.vmRoot)`) without disposing `vmRoot`'s geometries/materials, because `ViewmodelRig` persists across map loads.
3. Deduplicate and dispose every `BufferGeometry`, `Material`, `Sprite`, and attached `CanvasTexture` map (`map`, `emissiveMap`, `normalMap`, etc.) across both `this.scene` and `this.sharedMaterials` (covering brush styles, prop materials, third-person actor rig materials, `WorldSign` textures, and `makeHazardTexture()`).
4. Clear dynamic entity maps (`rigidBodyMeshes`, `ropeLines`, `vehicleVisuals`, `actorVisuals`), active FX arrays (`explosionEffects`, `tracerEffects`, `particleEffects`, `decals`), `this.scene`, `this.renderer.renderLists`, and call `this.renderer.dispose()`.
5. Never call `this.renderer.forceContextLoss()`, so the shared `<canvas>` element can immediately initialize a fresh `THREE.WebGLRenderer` for the next map.



### F. Hotkey & Input Conventions

* `1` / `2` / `3`: Weapon slots (Scout, USP .45, Knife); `4`: Toggle Gravity Gun (Physics Gun); `5`: Equip HE Grenade (press `5` again or LMB for overhand throw, RMB for underhand lob); `Q`: Quick-switch.
* `E`: Context-sensitive interact (`exitVehicle` -> `releaseHeldBody` -> `enterVehicle` -> `tryPickupLookedWeapon` -> `tryGrabRigidBody`).
* `M`: Swap player team between Counter-Terrorists (`TeamId.CT`) and Terrorists (`TeamId.T`) and respawn teams at their respective spawn zones.
* `N`: Toggle `mp_solid_teammates` (`1` = solid hull boosting, `0` = teammate semiclip).
* `F3` (Hold): Display T vs. CT live match scoreboard overlay.
* `C` (while driving): Toggle 3rd-person chase camera vs. cockpit camera.
* `B` / `C` / `V` (on foot): Stage checkpoint respawn / save practice checkpoint / load practice checkpoint.
* `T` / `F` / `X`: Spawn crate / detonate test blast / reset props & subsystems.
* `R`: Reload firearm or restock HE grenades on Slot 5 (or exit vehicle if driving; full reset if holding Knife or dead).

---

## 4. Coding Conventions for AI Assistants

* **TypeScript Strictness:** Maintain explicit interfaces for subsystem and combat configs (`SourceRigidBody`, `GrenadeData`, `SourceJoint`, `SourceRope`, `WaterVolume`, `SourceVehicle`, `LadderVolume`, `MapNavGraph`, `ActorInputCmd`, `BotProfile`, `BotMatchConfig`, `TeamSpawnConfig`, `MatchHudState`, `ScoreboardRow`, `KillFeedEntry`). Only use valid `NavFlag` literals when authoring map waypoints.
* **Complete File Outputs:** When modifying core files (`GoldSrcPhysicsEngine.ts`, `SurfApp.ts`, `WorldRenderer.ts`, `BotController.ts`, `TeamMatchManager.ts`, `MenuController.ts`, `HudController.ts`), preserve existing public APIs, telemetry hooks (`SubsystemTelemetry`, `PhysicsCallbacks`), and map factory signatures (`ExtendedMapBuildResult`).
* **Frame-Rate Independence:** Simulation and bot AI logic run strictly inside `SurfApp.stepPhysicsTick()` at 100 Hz (`FIXED_DT = 0.01`). Camera smoothing, viewmodel sway, third-person limb animation, nameplate positioning, and visual interpolation belong in `SurfApp.frame()` / `WorldRenderer.update()` using exponential smoothing `1 - Math.exp(-rate * frameDt)`.

```

###1. Core Gameplay & Match Rules
The game is a browser-based, first-person multiplayer movement shooter replicating Counter-Strike 1.6 Surf mechanics. Matches operate on a dedicated, room-based server model with two configurable team structures controlled by the Room Master:

Two-Team Competitive Surf (CT vs. T): Players split into Counter-Terrorists and Terrorists. Both teams surf parallel or shared courses toward a map finish zone. Reaching the end teleports the winner to a vantage/armory room ("Jail" or "Finish Arena") to eliminate opposing players who fail to finish before the round timer expires.

Single-Team / Time-Trial Mode (Room Master Toggle): All players join a single unified roster with PvP damage disabled. Gameplay focuses purely on stage completion, personal bests, and live server leaderboard records.

Player Collision (semiclip): Solid player-vs-player collision is disabled by default during surfing so players never block each other on ramps or spawns; nearby teammates/opponents dynamically fade in opacity based on proximity to preserve clear sightlines.

Weapon Movement Speeds: Equipping specific classic weapons alters base max ground speed (250 u/s with Knife, USP, Glock, or Scout; 260 u/s with Scout zoomed-out legacy profile if enabled by room preset), while airborne surf velocity remains governed by sv_maxvelocity.

###2. Deterministic GoldSrc Physics Specification
To achieve authentic CS 1.6 surf feel, movement runs at a fixed 100 Hz (10 ms timestep) simulation rate using exact GoldSrc player bounding hulls ($32 \times 32 \times 72$ units standing; $32 \times 32 \times 36$ units ducking) and swept AABB collision traces.

Server Physics CVars (Default & Room Presets)
Parameter	Default Value	Hardcore Preset	Role in Simulation
sv_airaccelerate	100	150	Multiplier controlling air-strafe acceleration responsiveness
sv_maxvelocity	3500	4500	Hard speed cap per axis / total velocity clamp
sv_gravity	800	800	Downward gravitational acceleration ($u/s^2$)
sv_accelerate	10	10	Ground movement acceleration
sv_friction	4	4	Ground deceleration (bypassed on surf ramps)
sv_stopspeed	100	100	Minimum threshold for ground friction deceleration
edgefriction	2	2	Ground edge friction multiplier (inactive while airborne)
Surf Mechanics & Edge-Case Behavior
Air-Strafe Wishspeed Cap: In GoldSrc's air-acceleration formula, the player's desired horizontal speed is clamped to a maximum cap of $30.0\text{ u/s}$ before projecting current velocity onto the wish direction:

$$v_{\text{add}} = \min(\text{wishspeed}, 30.0) - (\vec{v} \cdot \hat{w})$$
Because acceleration scales off the perpendicular difference between look/strafe direction ($\hat{w}$) and current velocity ($\vec{v}$), turning smoothly while holding A or D adds velocity every tick without hitting the $30\text{ u/s}$ projection ceiling.

Ramp Sliding & Slope Detection: Any surface whose plane normal has a vertical component $n_z < 0.7$ (angles steeper than $\approx 45.5^\circ$, typically $30^\circ\text{–}60^\circ$ surf wedges) is classified as non-walkable. The player remains in the airborne state (FL_ONGROUND unset), preventing ground friction from triggering while ClipVelocity projects momentum smoothly along the ramp plane.

Ramp Entry & Angle Matching: Entering a ramp while holding A (for a ramp on the left) or D (for a ramp on the right) presses the player's velocity vector into the angled plane. Smoothly matching mouse yaw rotation to the ramp's curvature maintains a near-$90^\circ$ angle between $\vec{v}$ and $\hat{w}$, maximizing per-tick speed gain.

Airtime Chaining & Triggers: Leaving a ramp transitions seamlessly into standard air-strafing until the next ramp intercept. Touching flat ground ($n_z \ge 0.7$) either applies instant ground friction or triggers a trigger_teleport fail-state back to the current stage start.

Boosters (trigger_push): Volume triggers configured with directional vectors and impulse magnitudes apply either additive velocity (preserving existing momentum) or velocity overrides (launching players across large gaps).

Edge Boosts ("Perfs"): Flicking toward the top lip of a ramp right at apex separation redirects horizontal ramp speed upward without clipping the top flat surface, converting stored horizontal speed into vertical lift.

###3. Dual-Format Map Pipeline
The map loader supports both a modern 3D creator workflow and native legacy CS 1.6 map assets so community mappers can use Blender, TrenchBroom, or classic .bsp files.

Primary Modern Format: glTF 2.0 (.glb) + Entity Naming Convention
Creators build maps in Blender (or any 3D DCC tool) and export a single binary .glb file. The importer parses mesh node prefixes and custom properties automatically:

col_ramp_* / col_solid_*: Static collision geometry decomposed into convex hulls and indexed into a Bounding Volume Hierarchy (BVH) for fast swept-box collision.

trig_start / trig_end: Run timer start and finish volumes.

trig_tp_<id> & dest_tp_<id>: Fail-zone teleporters and linked destination nodes (preserving or resetting velocity based on node metadata).

trig_push_<id>: Directional booster pads with custom properties for direction (vec3) and speed (float).

spawn_ct / spawn_t: Team spawn transforms.

Zombie Escape Extensibility: The same .glb schema supports func_breakable (shootable barricades with HP metadata) and func_door (timed hold-point gates) so Zombie Escape maps can be imported without changing the underlying map format.

Legacy CS 1.6 Format: GoldSrc .bsp (v30) & .wad
Geometry & Hulls: Parses GoldSrc BSP lumps directly—specifically Hull 1 (standing player) and Hull 2 (crouching player) pre-compiled clipnodes—giving 1:1 collision parity with original CS 1.6 surf maps (surf_ski_2, surf_green, etc.).

Textures & Lighting: Extracts embedded textures or resolves external .wad archives, applying original pre-baked lightmap lumps (LUMP_LIGHTING) for authentic visual tone and ultra-fast rendering.

Entity Lump Parsing: Maps classic GoldSrc entities (info_player_start, info_player_deathmatch, trigger_teleport, info_teleport_destination, trigger_push, func_illusionary, func_wall) directly into the engine's runtime entity system.

###4. Technical Architecture & WebAssembly (Wasm) Stack
To guarantee zero physics drift between client prediction and server authority, the simulation core is written once in Rust and compiled to WebAssembly.

Shared Wasm Simulation Core
Single Source of Truth: Both the browser client and the authoritative game server load the exact same .wasm physics binary.

Zero-Copy Shared Memory: Input commands, player state structs (position, velocity, view angles, duck state, ground flags), and BSP/BVH collision trees live in linear Wasm memory, read directly via typed views without JSON serialization overhead.

Deterministic Fixed Timestep: Runs strictly at 100 ticks/sec (dt = 0.01s). Given identical input packets and tick numbers, client and server produce bit-identical coordinates.

Client-Side Architecture (TypeScript + WebGL2 / WebGPU)
Rendering Engine: Lightweight custom renderer built on Three.js (WebGL2 / WebGPU backend) with custom shaders supporting GoldSrc lightmaps, skyboxes, world-space grid overlays (optional mapper debug mode), and dynamic FOV scaling at high velocities.

Input & Camera Pipeline: Uses the Pointer Lock API with raw unaccelerated mouse deltas (movementX/movementY). Mouse look updates at the monitor's native refresh rate (144Hz–240Hz+) for silky-smooth angle matching, while movement commands are sampled and quantized into 100Hz tick packets.

Client-Side Prediction & Reconciliation: The client runs the Wasm physics step immediately on local input, stores a ring buffer of recent predicted states, and reconciles against authoritative server snapshots—replaying unacknowledged inputs only if a misprediction occurs (e.g., an external trigger_push or teleporter).

Remote Entity Interpolation: Other players are rendered with a configurable 20–30 ms interpolation buffer, smoothly interpolating between authoritative server snapshots so nearby surfers glide without jitter.

Spatial Audio (Web Audio API): Velocity-reactive wind rush audio (pitch and gain scaled from 500 u/s to 3500 u/s), classic CS 1.6 landing thuds, teleporter whooshes, and weapon audio.

Backend & Multiplayer Networking
Authoritative Tick Server: Node.js / Bun host running the shared Wasm physics module at 100 Hz per active room instance.

Transport Layer: WebTransport (unreliable UDP-like datagrams for 100Hz movement/snapshot packets + reliable streams for chat, map load, and scoreboard events) with automatic fallback to WebSockets (binary ArrayBuffer frames) on browsers/networks blocking QUIC.

Bandwidth Optimization: Binary bit-packed delta snapshots transmitting only active player transforms within visibility/proximity bounds, keeping bandwidth under ~15–25 KB/s per client even in 32-player surf lobbies.

Map & Asset Delivery: Custom .glb and .bsp maps uploaded by room hosts are validated, hashed, and cached on object storage/CDN so joining players download the map binary once via HTTP range requests before entering the room.

###5. HUD & Surf Telemetry Specification
Speedometer: Center-lower digital readout displaying live horizontal speed (u/s), total 3D speed, and session peak velocity with color shifts at speed milestones (1000, 2000, 3000+ u/s).

Strafe Sync & Angle Helper (Toggleable): Live percentage indicator showing how efficiently mouse yaw movements align with active A/D strafe inputs.

Run Timer & Splits: Stage timer, total map timer, delta comparison against personal best (-0.42s), and top-3 server record overlay.

Classic net_graph Overlay: Compact corner telemetry showing current ping (ms), server tickrate (100 Hz), packet loss (0%), and interpolation delay (lerp).

###6. Phased Implementation Roadmap
Phase 1 — Offline Wasm Movement Sandbox: Build the Rust/C++ Wasm physics core (PM_AirAccelerate, PM_ClipVelocity, hulls) paired with a browser test map containing standard $30^\circ\text{–}60^\circ$ ramps, boosters, and HUD speedometer to dial in exact CS 1.6 movement feel.

Phase 2 — Dual Map Importer (.glb + .bsp): Implement the BVH collision builder for .glb scenes and the GoldSrc v30 .bsp / .wad parser with trigger volume detection.

Phase 3 — Authoritative Multiplayer & Prediction: Stand up the 100Hz tick server, WebTransport/WebSocket binary protocol, client-side prediction/reconciliation, and semiclip interpolation.

Phase 4 — Room Lobbies, Teams & Leaderboards: Add Room Master controls (1-team vs. 2-team mode, CVar presets, custom map upload) and persistent map/stage time records.

Would you like to begin Phase 1 by implementing the Wasm GoldSrc physics core and local testbed first, or start with the .glb / .bsp map parser and renderer?

###Recommended AI-Modular Repo Structure
To keep LLM context windows small and prevent regressions as features grow, isolate the codebase into four strict boundaries:


/surf-game
├── /packages/physics-wasm     # Rust (or C++20) deterministic 100Hz GoldSrc movement + BVH/BSP collision
├── /packages/shared-protocol  # Binary packet encoders/decoders (inputs, snapshots, room CVars)
├── /apps/client               # Vite + TypeScript + Three.js renderer, Pointer Lock, audio, HTML/CSS HUD
└── /apps/server               # Node.js / Bun 100Hz authoritative tick server loading physics-wasm




1. How Phase 2 Rust/C++ Wasm Binds to PhysicsMemoryAbi
PhysicsMemoryAbi is already designed around a shared WebAssembly.Memory buffer rather than standard JavaScript objects. Connecting a Rust or C++ physics core requires four architectural pieces:

Importing Linear Memory (--import-memory): By default, a compiled Wasm module allocates and exports its own internal memory block. To share PhysicsMemoryAbi, you pass the linker flag --import-memory (in both Rust's wasm32-unknown-unknown target and C++ clang --target=wasm32) and --no-entry so the module compiles as a pure library. When JavaScript calls WebAssembly.instantiate, you pass abi.memory inside the env import object—mapping Wasm's linear address space directly onto the exact same 128 KB ArrayBuffer backing abi.f32 and abi.i32.

Zero-Copy Struct Mapping at Fixed Offsets: Because abi.f32 starts at byte offset 0 (0x0000) and abi.i32 starts at byte offset 1024 (0x0400), your Rust (#[repr(C)]) or C++ (struct with 4-byte alignment) code simply casts raw pointers to those exact base addresses. When TypeScript writes CMD_FMOVE, CMD_YAW, or CVAR_AIRACCEL before a tick, Wasm's simulate_tick() reads them straight from memory on the very next instruction with zero serialization, zero FFI copying, and zero garbage collection.

Static Map Arena in Upper Memory: Player state and CVars only consume the first ~1.3 KB of the 128 KB buffer (expandable to more 64 KB pages if needed for large .bsp maps). Bytes 4096 (0x1000) onward serve as a static geometry arena. When a map loads, TypeScript writes the flattened convex brush planes and trigger AABBs into that upper region once and calls an exported load_map(brush_count, trigger_count) function so Wasm caches the pointers.

Event Bitmasks Instead of Re-entrant Callbacks: Calling back from Wasm into JavaScript audio or HUD functions mid-tick adds FFI overhead and complicates deterministic replay or multiplayer rollback later. Instead, reserve one Int32 slot (such as I32.EVENTS) as a bitmask for jump, land, boost, teleport, start, and finish triggers, alongside a float slot for landing impact velocity. After simulate_tick() returns, SurfApp reads and clears that bitmask to trigger SurfAudioEngine and HudController.

Drop-in Engine Swap: GoldSrcPhysicsEngine in TypeScript becomes a thin wrapper around the WebAssembly.Instance exports (simulate_tick, teleport_to_spawn, load_map), while WorldRenderer, InputController, HudController, and SurfAudioEngine remain completely untouched.
