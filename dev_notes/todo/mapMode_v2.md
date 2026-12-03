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


/

python3 - <<'PY'
from pathlib import Path

# 1. Patch src/render/WorldRenderer.ts
p = Path("src/render/WorldRenderer.ts")
src = p.read_text()

old_block = """      } else if (trig.type === 'end') {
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
      };"""

new_block = """      } else if (trig.type === 'end') {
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
      } else if (trig.type === 'bomb_target') {
        const siteField = new THREE.Mesh(
          boxGeo,
          new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.08,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        siteField.position.copy(posThree);
        this.scene.add(siteField);

        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(boxGeo),
          new THREE.LineBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.45 }),
        );
        wire.position.copy(posThree);
        this.scene.add(wire);
      }

      const dbgColors: Record<string, number> = {
        start: 0x10b981,
        checkpoint: 0xa855f7,
        end: 0x4ade80,
        push: 0x22d3ee,
        explosion: 0xf97316,
        teleport: 0xf43f5e,
        bomb_target: 0xef4444,
        buyzone: 0x38bdf8,
      };"""

assert old_block in src, "old_block not found in WorldRenderer.ts"
p.write_text(src.replace(old_block, new_block, 1))
print("Patched WorldRenderer.ts")

# 2. Patch src/ui/MenuController.ts
pm = Path("src/ui/MenuController.ts")
msrc = pm.read_text()

old_imp = "import { DEFAULT_MAP_ID, getMapById, MAP_LIST, MapId } from '../maps/mapRegistry';"
new_imp = (
    "import { DEFAULT_MAP_ID, getMapById, MAP_LIST, MapId } from '../maps/mapRegistry';\n"
    "import { formatMapTypeLabel } from '../gameplay/GameRulesEngine';"
)
assert old_imp in msrc, "old_imp not found in MenuController.ts"
msrc = msrc.replace(old_imp, new_imp, 1)

old_badge = "if (badge) badge.textContent = `${def.difficulty} • ${def.stages} STAGES`;"
new_badge = "if (badge) badge.textContent = `${formatMapTypeLabel(def.mapType)} • ${def.difficulty} • ${def.stages} STAGES`;"
assert old_badge in msrc, "old_badge not found in MenuController.ts"
msrc = msrc.replace(old_badge, new_badge, 1)

pm.write_text(msrc)
print("Patched MenuController.ts")
PY
