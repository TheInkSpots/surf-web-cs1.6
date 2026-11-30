* **Authentic Weapons models:**
1. new weapons menu, weapons damage authentic as cs 1.6
2. the weapons model need to be more authentic (just like the Grenade) and the existing weapons (Scout, USP .45, Knife, Gravity Gun models need to revise)
3. C4 in Slot 6 for Terrorists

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


### 2. Round Loop, Economy & Game Modes (`GameRulesEngine.ts`)
* **Round State Machine:**
1. **`Invulnerable_TIME` (3–5s):**  A spawn protection or round-start grace period that makes players briefly invulnerable while loading in, orienting, or moving out of spawn.
2. **`LIVE_ROUND` (`1:45`–`2:00`):** Standard combat and objective play.
3. **`BOMB_PLANTED` (`45s`):** Overrides round clock with C4 countdown.
4. **`ROUND_END` (`5s`):** Displays win banner, awards cash, and resets actors/props (`resetSubsystems()`) for the next round.


* **Objectives & Map Triggers (`BrushBuilder.ts`):**
*  `MapType`: Maps have its own default map type: Bomb mode or non-Bomb modes (Surfing, or zombie escape maps), if surf maps, default no bots, unless players enable bots.
* `BombTargetTrigger` (`A` / `B` sites): Equips C4 in Slot 6 for Terrorists, runs a `3.2s` plant channel, spawns an audible pulsing C4 entity, and allows CTs to hold `E` for `10s` (`5s` with Defuse Kit) to defuse.
