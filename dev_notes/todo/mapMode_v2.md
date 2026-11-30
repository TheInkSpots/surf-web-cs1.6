### 2. Round Loop, Economy & Game Modes (`GameRulesEngine.ts`)
* **Round State Machine:**
1. **`Invulnerable_TIME` (3–5s):**  A spawn protection or round-start grace period that makes players briefly invulnerable while loading in, orienting, or moving out of spawn.
2. **`LIVE_ROUND` (`1:45`–`2:00`):** Standard combat and objective play.
3. **`BOMB_PLANTED` (`45s`):** Overrides round clock with C4 countdown.
4. **`ROUND_END` (`5s`):** Displays win banner, awards cash, and resets actors/props (`resetSubsystems()`) for the next round.


* **Objectives & Map Triggers (`BrushBuilder.ts`):**
*  `MapType`: Maps have its own default map type: Bomb mode or non-Bomb modes (Surfing, or zombie escape, or TF2 Medieval mode maps), if surf maps, default no bots, unless players enable bots.
* In Team Fortress 2 (TF2), Medieval Mode restricts players to melee weapons and select medieval-themed gear (like bows, shields, and banners) while banning firearms, explosives, and sentries.
* `BombTargetTrigger` (`A` / `B` sites): Equips C4 in Slot 6 for Terrorists, runs a `3.2s` plant channel, spawns an audible pulsing C4 entity, and allows CTs to hold `E` for `10s` (`5s` with Defuse Kit) to defuse.
