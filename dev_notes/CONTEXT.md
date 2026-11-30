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
