# CONTEXT.md — Browser CS 1.6 Surf & Source Physics Sandbox

## 1. Project Overview
A browser-based Counter-Strike 1.6 Surf & Source VPhysics sandbox built with **TypeScript** and **Three.js**. It pairs a deterministic **100 Hz (`FIXED_DT = 0.01`) GoldSrc/Source `CGameMovement` multi-actor controller** with a **Rapier-inspired TGS Soft + NGS rigid-body solver**, communicating across a zero-allocation `WebAssembly.Memory` / typed-array ABI (`PhysicsMemoryAbi`).

### Core Capabilities
- **Multi-Actor GoldSrc Movement (`GoldSrcPhysicsEngine`):** Exact `f32`-quantized GoldSrc/Source movement math (`AirAccelerate`, `Accelerate`, `Friction`, `ClipVelocity`, multi-plane `PM_FlyMove` with crease cross-products, `StepMove`, crouch/uncrouch hull transitions, sub-tick midpoint yaw, and surf ramp-seam dead-stop recovery) generalized across an indexed actor pool (`MAX_ACTORS = 16`) via zero-duplication slot swapping (`copyPrimaryToActorSlot` / `copyActorSlotToPrimary`), plus global round-start spawn protection (`setSpawnProtection`) guarding `applyActorDamage` and `damagePlayer`.
- **Round Loop, Game Modes, Bots & CS 1.6 Economy (`GameRulesEngine`, `TeamMatchManager`, `EconomySystem`, `BotController`):**
  - **4-Phase Round State Machine (`GameRulesEngine`):**
    1. **`Invulnerable_TIME` (`3–5s`, default `4.0s`):** Spawn-protection grace period where players can move, orient, and buy while invulnerable to all damage.
    2. **`LIVE_ROUND` (`1:45–2:00`, default `1:55`):** Standard combat and objective clock.
    3. **`BOMB_PLANTED` (`45s`):** Overrides the round clock with the C4 countdown until defusal or detonation.
    4. **`ROUND_END` (`5s`):** Displays centered win banner (`#round-banner`), awards CS 1.6 round cash payouts, and triggers `SurfApp.resetSubsystems()` plus actor respawn for the next round.
  - **Map Types & Bot Defaults (`MapType`):** Maps declare a default `mapType` (`'bomb' | 'surf' | 'zombie_escape' | 'medieval'`). Surf maps default to **no bots** (`defaultBotsEnabled: false`) unless the player enables bots in the menu; `'bomb'` maps (`de_dust2`) default to bots enabled and arm Terrorists with Slot 6 C4; `'medieval'` maps auto-enable TF2-style Medieval Mode.
  - **Bots & CS 1.6 Economy:** Pre-match `BotMatchConfig` (with/without bots toggle, independent CT/T counts capped at `MAX_BOT_COUNT = 15`, 0–100% shooting accuracy scaling aim cones and spread), CS 1.6 cash (`$800` start, `$300` standard / `$1500` Knife kill rewards, `$3250` elimination / `$3500` C4 objective win payouts, consecutive loss bonus scaling `$1400 → $1900 → $2400 → $2900 → $3400`), `BuyZoneTrigger` spawn/25s buy-time enforcement, solid PvP hull collisions with teammate head-boosting (`mp_solid_teammates`), 4-zone segmented hitboxes (`Head 4.0x`, `Stomach 1.25x`, `Chest 1.0x`, `Legs 0.75x`) with Kevlar/helmet mitigation, HE grenade radial blast damage/knockback, and PODBot/ZBot-style AI.
- **Authentic CS 1.6 Arsenal, Bomb Targets & TF2-Style Medieval Mode (`WeaponCatalog`, `WeaponSystem`, `BuyMenuController`, `ViewmodelRig`):**
  - Numeric VGUI Buy Menu (`[B]`: `1` Pistols, `2` Shotguns, `3` SMGs, `4` Rifles & Snipers, `5` Machine Guns, `6` Equipment — Kevlar `$650`, Kevlar+Helmet `$1000` / `$350` upgrade, CT Defuse Kit `$400`, HE Grenades `$300`, `7` Medieval Mode toggle).
  - Authentic CS 1.6 `maxspeed` caps (`250 u/s` Knife/Scout/Pistols/MP5/HE/C4, `240 u/s` FAMAS, `230 u/s` M4A1/M3, `221 u/s` AK-47, `220 u/s` M249, `210 u/s` AWP), deterministic recoil spray tables (`AK-47`, `M4A1`, `FAMAS`, `MP5`, `M249`), post-raycast recoil kick (preserving exact crosshair-aligned first shots on hitscan weapons and Longbow arrows), 1-tap helmet lethality on `AK-47` & `Deagle`, RMB silencer toggles (`M4A1`, `USP .45`), RMB 3-round burst-fire toggles (`Glock-18`, `FAMAS`), dual-stage sniper zoom with crisp scoped precision and heavy unscoped spread (`Scout`, `AWP`), single default HE Grenade unless purchased, and Slot 6 Terrorist `C4` bound to `BombTargetTrigger` `A` / `B` volumes (`3.2s` plant channel, audible pulsing C4 entity, `45s` countdown, `10s` / `5s` CT defuse with `HOLD E`).
  - TF2-style **Medieval Mode (`[F4]` or `'medieval'` maps)**: Bans all firearms, explosives, sentries, and C4, equipping the chargeable **Huntsman Longbow** (`[1]`), **Chargin' Heater Shield** (`[2]`, RMB charge sprint + bash), **Highland Claymore** (`[3]`, 3× backstab), and **Warlord Rally Banner** (`[5]`, 10s `+15%` speed & `+35%` mini-crit aura).
- **Rigid-Body & Subsystem Pipeline:** Substepped TGS Soft velocity solver, unbiased relaxation, NGS position projection, circular Coulomb + torsional patch friction, selective CCD sweeps, sleeping islands, articulated breakable ragdolls/joints (with seamless actor death handoff), Verlet ropes, buoyancy/swimming, ladder climbing, Velocity-PID Gravity Gun (with dedicated 3D viewmodel), 4-wheel raycast vehicles, and deterministic tick-fused HE grenades.
- **Rendering & Nameplates (`WorldRenderer`, `TeammateNameplates`, `ViewmodelRig`):** Three.js WebGL renderer translating Hammer Z-up coordinates to Three.js Y-up space, featuring BSP brush meshes, translucent Bombsite A/B trigger volumes, dynamic rigid-body/rope/vehicle/joint visual sync, articulated third-person T & CT models with equipped weapon meshes, muzzle flashes, red emissive hit-flashes, semiclip proximity fade, green billboard display names above teammates' heads, detailed first-person viewmodels for all 17 weapons/items, a spring-arm third-person vehicle chase camera, and deterministic zero-leak GPU resource disposal across map reloads.

---

## 2. Directory & File Structure

```text
index.html                           # Canvas mount, HUD clusters, T vs. CT match bar, kill feed, [F3] scoreboard, settings menu
src/
├── main.ts                          # Entry point: mounts canvas and initializes SurfApp
├── app/SurfApp.ts                   # Main loop (100 Hz fixed step + variable render), map switching, GameRulesEngine, VGUI Buy Menu, resetSubsystems(), C4/Medieval orchestration
├── core/
│   ├── constants.ts                 # FIXED_DT (0.01s), f32(), hull dims, SURF_NORMAL_Z, MoveState, bitflags
│   ├── coordinates.ts               # Hammer Z-up <-> Three.js Y-up conversion helpers (gsToThree) & angle vectors
│   └── memoryAbi.ts                 # PhysicsMemoryAbi (F32_BUFFER_LENGTH=320, I32_BYTE_OFFSET=2048, I32_BUFFER_LENGTH=320, MAX_ACTORS=16, TeamId, HitGroup)
├── physics/
│   ├── BrushBuilder.ts              # ConvexBrush & TriggerVolume builders, MapType, BombTargetTrigger (A/B) & BuyZoneTrigger helpers, Minkowski planes, surf ramps
│   └── GoldSrcPhysicsEngine.ts      # 100 Hz multi-actor CGameMovement, actor slot swap helpers, spawnProtectionActive guard, PvP hull boost, 4-zone hitboxes, HE blasts, TGS Soft/NGS VPhysics
├── maps/
│   ├── mapRegistry.ts               # Map registry (MapId union, mapType, defaultBotsEnabled, metadata, build() factory lookup)
│   ├── surfSandbox01.ts             # Base surf sandbox map (mapType: 'surf') & MapBuildResult / WorldSign interfaces
│   ├── surfSandbox02.ts             # Additional surf/skill course map (mapType: 'surf')
│   ├── surfSandbox03.ts             # Additional surf/skill course map (mapType: 'surf')
│   ├── surfSandbox04.ts             # Full subsystem proving ground (mapType: 'surf'; Props/Water, Ragdolls/Joints, 4WD Buggy, Ladders/52° Surf)
│   └── deDust2.ts                   # CS 1.6 de_dust2 bomb defusal arena (mapType: 'bomb'; CT North / T South spawns, BombTargetTrigger A & B, 16u stairs, 24-node NavGraph)
├── gameplay/
│   ├── GameRulesEngine.ts           # 4-phase Round State Machine (Invulnerable_TIME -> LIVE_ROUND -> BOMB_PLANTED -> ROUND_END), MapType labels & bot default helpers
│   ├── InputController.ts           # Pointer lock, WASD/jump/duck/use, scroll-wheel bhop, mouse yaw/pitch, weapon hotkeys (1/2/3/5/6), [B] buy menu & [F4] Medieval Mode
│   ├── WeaponCatalog.ts             # CS 1.6 & Medieval weapon stats, maxspeed caps, kill rewards, armor ratios, scoped/unscoped spread, deterministic recoil spray tables
│   ├── WeaponSystem.ts              # Primary/secondary/melee/HE/C4/Medieval gear controller, post-raycast recoil kick, BombTargetTrigger 3.2s C4 plant & 10s/5s defuse, actor hitbox traces
│   ├── EconomySystem.ts             # CS 1.6 cash ($800 start, $16k cap), BuyZoneTrigger & buy-time checks, Kevlar/Helmet/Defuse Kit purchases, consecutive loss bonus scaling
│   ├── BotController.ts             # PODBot/ZBot AI: MapNavGraph A* routing (bombsite_a/bombsite_b), 5-state FSM, accuracy-scaled aim cone/spread, sound alertness
│   ├── BotAI.ts                     # Lightweight fallback/arena bot AI driver with accuracy-scaled shot spread
│   ├── TeamMatchManager.ts          # T vs. CT team assignment, BotMatchConfig roster spawning, round win/C4/economy settlement
│   ├── RunTracker.ts                # Start/checkpoint/finish tick timer, segment deltas, gold splits, PB tracking
│   └── StrafeSyncTracker.ts         # Rolling air-strafe sync percentage calculator (yaw delta vs A/D input)
├── render/
│   ├── WorldRenderer.ts             # Public Three.js scene, Z-up -> Y-up mapping, brush/trigger/bomb_target/prop/rope/vehicle/actor rig sync, chase cam, zero-leak dispose()
│   ├── TeammateNameplates.ts        # Three.js billboard sprite manager rendering green (#4ade80) display names over living teammates
│   ├── textures.ts                  # Procedural CanvasTexture generators (dev grids, water, boosters, hazard planes)
│   └── ViewmodelRig.ts              # First-person PBR weapon viewmodels (Scout, USP, Knife, Gravity Gun, HE Grenade, C4, AK-47, M4A1, AWP, FAMAS, Glock, Deagle, M3, MP5, M249, Longbow, Shield, Claymore, Banner)
├── audio/
│   └── SurfAudioEngine.ts           # Procedural Web Audio API sound effects (weapon acoustics, silencers, bolt cycles, C4 beeps, war horn, cash register) with finite-value guards
├── styles/
│   └── sandbox.css                  # HUD, crosshair, scope overlay, match HUD phase badges, centered #round-banner, kill feed, scoreboard, and pause/settings menu styling
└── ui/
    ├── HudController.ts             # Speedometer, strafe sync, subsystem telemetry, T vs. CT match bar, #round-banner, kill feed, [F3] scoreboard, toasts
    ├── CombatHudOverlay.ts          # Crosshair, dynamic spread, hitmarkers (normal/blood/kill), HP & blood vitals
    ├── BuyMenuController.ts         # Numeric CS 1.6 VGUI Buy Menu ([B] -> [1..7]) & Medieval Armory overlay
    ├── ArsenalStatusOverlay.ts      # Bottom economy/armor/buy-zone/weapon/spawn-protection/bombsite status bar + C4 plant/defuse & Longbow draw progress bars
    └── MenuController.ts            # Pause/pre-match settings overlay (map select with MapType badge, BotMatchConfig panel, sensitivity, FOV, airaccel/maxvel cvars, debug)
```

---

## 3. Critical Architectural Rules & Invariants (Read Before Editing)

### A. Coordinate System & Euler Angles
- **Physics & Maps = Hammer Z-Up Right-Handed:** `+X` = East (yaw `0`), `+Y` = North (yaw `+π/2`), `+Z` = Up. `computeAngleVectors(sourcePitch, yaw, roll)` expects Source pitch (`+` looks down), so always negate `InputController.viewPitch`: `computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0)`.
- **Three.js Renderer = Y-Up:** Axis swaps (`gsToThree`) remain encapsulated inside `WorldRenderer` and `TeammateNameplates`.

### B. Deterministic f32 Math & Multi-Actor Memory ABI
- ABI views (`f32` length `320` at byte offset `0`, `i32` length `320` at `I32_BYTE_OFFSET = 2048`) must never shrink below `320` elements or overlap.
- Always test actor slot liveness with `!== 1` (`i32[idx + ActorI32.ACTIVE] !== 1 || i32[idx + ActorI32.ALIVE] !== 1`).
- `TeamMatchManager.startNewRound()` reads each actor's `ActorI32.CASH` prior to calling `physics.spawnActor()` and passes `cash` in loadout, because `initActorSlot()` initializes `CASH` to `800` when omitted.

### C. Round Loop, MapType, Arsenal, C4 & Medieval Mode Invariants
- **Round State Machine & Double-Award Guard:** `GameRulesEngine.stepTick()` owns the 4-phase round loop (`Invulnerable_TIME` → `LIVE_ROUND` → `BOMB_PLANTED` → `ROUND_END`). Because `TeamMatchManager.evaluateRound()` calls `forceRoundWin()` internally on team elimination, `GameRulesEngine` transitions via `enterRoundEnd()` directly with the returned `RoundScoreSnapshot` rather than calling `forceRoundWin()` twice.
- **MapType & Surf Bot Default:** Surf maps (`mapType === 'surf'`) default to `defaultBotsEnabled: false` when loaded via `SurfApp.loadMap()` (and in the initial constructor), keeping solo surfing unobstructed unless the player enables bots in `MenuController`.
- **Post-Raycast Recoil Ordering:** In `WeaponSystem.executeGunShot()` and `releaseBowArrow()`, `this.input.applyRecoilKick(...)` MUST execute **after** `this.fireHitscanRay(...)` so the current shot resolves along the player's pre-kick aim vector before the camera kicks upward.
- **Hotkey Separation:** Plain `B` toggles `BuyMenuController` (inside spawn `BuyZoneTrigger` during the 25s buy window); `Shift+B` respawns at the active surf stage checkpoint. `F4` toggles TF2-style Medieval Mode.
- **Gravity Gun Viewmodel Sync:** Enabling slot `4` sets `viewmodel.setActiveWeapon('gravgun', 4)`; disabling slot `4` or exiting a vehicle calls `weapons.syncViewmodel()` so active firearm/silencer/C4/grenade models restore cleanly.
- **BombTargetTrigger & Planted C4 Rules:** Terrorists receive Slot 6 `C4` only on `mapType === 'bomb'` maps (when not in Medieval Mode) and must stand inside a `BombTargetTrigger` (`A` / `B`) for the `3.2s` plant channel. While `weapons.isC4Planted()` is true, `GameRulesEngine` switches to `BOMB_PLANTED` (`45s` override) and `TeamMatchManager.evaluateRound()` suppresses CT elimination victory so CTs must hold `E` within `115u` of `planted_c4` (`5s` with Defuse Kit, `10s` without).

### D. Renderer Lifecycle (`WorldRenderer.dispose`)
- `SurfApp.loadMap()` disposes `nameplates` and `renderer` before constructing a fresh `WorldRenderer` on the shared `<canvas>`, detaching `viewmodel.root` from `vmScene` without disposing `ViewmodelRig` geometries/materials and never calling `forceContextLoss()`.
