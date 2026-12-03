// src/ui/MenuController.ts
import { f32 } from '../core/constants';
import { F32, I32, MAX_ACTORS, PhysicsMemoryAbi } from '../core/memoryAbi';
import { DEFAULT_MAP_ID, getMapById, MAP_LIST, MapId } from '../maps/mapRegistry';
import { formatMapTypeLabel } from '../gameplay/GameRulesEngine';

export const MAX_BOT_COUNT = MAX_ACTORS - 1; // Slot 0 is reserved for the local player

export interface BotMatchConfig {
  /** Whether bots are spawned in the map */
  enabled: boolean;
  /** Number of Counter-Terrorist bots (0..15, ctCount + tCount <= 15) */
  ctCount: number;
  /** Number of Terrorist bots (0..15, ctCount + tCount <= 15) */
  tCount: number;
  /** Bot shooting accuracy percentage [0..100] */
  accuracyPct: number;
}

export const DEFAULT_BOT_MATCH_CONFIG: BotMatchConfig = {
  enabled: true,
  ctCount: 4,
  tCount: 4,
  accuracyPct: 10,
};

export interface MenuCallbacks {
  onPlay: () => void;
  onRestart: () => void;
  onMapSelect: (mapId: MapId) => void;
  onBotConfigChange: (config: BotMatchConfig) => void;
  onSensitivityChange: (sens: number) => void;
  onBaseFovChange: (fov: number) => void;
  onScout260Change: (enabled: boolean) => void;
  onStrafeHudChange: (visible: boolean) => void;
  onDebugChange: (enabled: boolean) => void;
  onMuteChange: (muted: boolean) => void;
}

function clampInt(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function getAccuracyTier(pct: number): { label: string; color: string } {
  if (pct <= 25) return { label: 'EASY', color: '#4ade80' };
  if (pct <= 55) return { label: 'NORMAL', color: '#38bdf8' };
  if (pct <= 80) return { label: 'HARD', color: '#f59e0b' };
  return { label: 'EXPERT', color: '#f87171' };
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

  private botConfig: BotMatchConfig;
  private tgBotsEnabled: HTMLInputElement | null = null;
  private slCtBots: HTMLInputElement | null = null;
  private slTBots: HTMLInputElement | null = null;
  private slBotAcc: HTMLInputElement | null = null;
  private valCtBots: HTMLElement | null = null;
  private valTBots: HTMLElement | null = null;
  private valBotAcc: HTMLElement | null = null;
  private botTotalBadge: HTMLElement | null = null;
  private botSlidersWrap: HTMLElement | null = null;

  constructor(
    abi: PhysicsMemoryAbi,
    callbacks: MenuCallbacks,
    initialMapId: MapId = DEFAULT_MAP_ID,
    initialBotConfig: Partial<BotMatchConfig> = {},
  ) {
    this.abi = abi;
    this.callbacks = callbacks;
    this.selectedMapId = initialMapId;
    this.botConfig = this.normalizeBotConfig({
      ...DEFAULT_BOT_MATCH_CONFIG,
      ...initialBotConfig,
    });

    this.mountMapSelector();
    this.mountBotConfigPanel();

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

  private normalizeBotConfig(raw: BotMatchConfig, prioritize?: 'ct' | 't'): BotMatchConfig {
    let ctCount = clampInt(raw.ctCount, 0, MAX_BOT_COUNT);
    let tCount = clampInt(raw.tCount, 0, MAX_BOT_COUNT);

    if (ctCount + tCount > MAX_BOT_COUNT) {
      if (prioritize === 'ct') {
        tCount = MAX_BOT_COUNT - ctCount;
      } else {
        ctCount = MAX_BOT_COUNT - tCount;
      }
    }

    return {
      enabled: Boolean(raw.enabled),
      ctCount,
      tCount,
      accuracyPct: clampInt(raw.accuracyPct, 0, 100),
    };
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
        'display:flex;flex-direction:column;gap:8px;margin-bottom:10px;padding:10px 12px;' +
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

  private mountBotConfigPanel(): void {
    let container = document.getElementById('bot-config-panel');
    if (!container) {
      const playBtn = document.getElementById('btn-play');
      const host = playBtn?.parentElement;
      if (!host) return;

      container = document.createElement('div');
      container.id = 'bot-config-panel';
      container.style.cssText =
        'display:flex;flex-direction:column;gap:8px;margin-bottom:14px;padding:10px 12px;' +
        'border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.22);';
      host.insertBefore(container, playBtn);
    }

    container.innerHTML = '';

    const header = document.createElement('div');
    header.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;gap:8px;' +
      'font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#94a3b8;font-weight:700;';

    const titleWrap = document.createElement('div');
    titleWrap.style.cssText = 'display:flex;align-items:center;gap:8px;';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = 'BOT MATCH';
    this.botTotalBadge = document.createElement('span');
    this.botTotalBadge.id = 'bot-total-badge';
    this.botTotalBadge.style.cssText = 'font-size:10px;color:#38bdf8;';
    titleWrap.append(titleSpan, this.botTotalBadge);

    const toggleLabel = document.createElement('label');
    toggleLabel.style.cssText =
      'display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:#e2e8f0;font-size:11px;';
    this.tgBotsEnabled = document.createElement('input');
    this.tgBotsEnabled.type = 'checkbox';
    this.tgBotsEnabled.id = 'tg-bots-enabled';
    this.tgBotsEnabled.style.cssText = 'cursor:pointer;accent-color:#38bdf8;';
    const toggleText = document.createElement('span');
    toggleText.textContent = 'WITH BOTS';
    toggleLabel.append(this.tgBotsEnabled, toggleText);

    header.append(titleWrap, toggleLabel);
    container.appendChild(header);

    this.botSlidersWrap = document.createElement('div');
    this.botSlidersWrap.style.cssText =
      'display:flex;flex-direction:column;gap:7px;transition:opacity 0.15s ease;';
    container.appendChild(this.botSlidersWrap);

    const makeSliderRow = (
      id: string,
      label: string,
      min: number,
      max: number,
      step: number,
      accent: string,
    ): { input: HTMLInputElement; valEl: HTMLElement } => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-direction:column;gap:3px;';

      const top = document.createElement('div');
      top.style.cssText =
        'display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;';
      const lbl = document.createElement('span');
      lbl.textContent = label;
      const valEl = document.createElement('span');
      valEl.id = `val-${id}`;
      valEl.style.cssText = `font-weight:700;font-variant-numeric:tabular-nums;color:${accent};`;
      top.append(lbl, valEl);

      const input = document.createElement('input');
      input.type = 'range';
      input.id = `sl-${id}`;
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.style.cssText = `width:100%;margin:0;cursor:pointer;accent-color:${accent};`;

      row.append(top, input);
      this.botSlidersWrap!.appendChild(row);
      return { input, valEl };
    };

    const ctRow = makeSliderRow('ct-bots', 'CT Bots', 0, MAX_BOT_COUNT, 1, '#38bdf8');
    this.slCtBots = ctRow.input;
    this.valCtBots = ctRow.valEl;

    const tRow = makeSliderRow('t-bots', 'T Bots', 0, MAX_BOT_COUNT, 1, '#f59e0b');
    this.slTBots = tRow.input;
    this.valTBots = tRow.valEl;

    const accRow = makeSliderRow('bot-accuracy', 'Bot Shooting Accuracy', 0, 100, 5, '#4ade80');
    this.slBotAcc = accRow.input;
    this.valBotAcc = accRow.valEl;

    this.tgBotsEnabled.addEventListener('change', () => {
      this.botConfig = this.normalizeBotConfig({
        ...this.botConfig,
        enabled: this.tgBotsEnabled!.checked,
      });
      this.syncBotConfigUi();
      this.callbacks.onBotConfigChange(this.getBotConfig());
    });

    const handleCtChange = () => {
      this.botConfig = this.normalizeBotConfig(
        { ...this.botConfig, ctCount: Number(this.slCtBots!.value) },
        'ct',
      );
      this.syncBotConfigUi();
      this.callbacks.onBotConfigChange(this.getBotConfig());
    };
    this.slCtBots.addEventListener('input', handleCtChange);
    this.slCtBots.addEventListener('change', handleCtChange);

    const handleTChange = () => {
      this.botConfig = this.normalizeBotConfig(
        { ...this.botConfig, tCount: Number(this.slTBots!.value) },
        't',
      );
      this.syncBotConfigUi();
      this.callbacks.onBotConfigChange(this.getBotConfig());
    };
    this.slTBots.addEventListener('input', handleTChange);
    this.slTBots.addEventListener('change', handleTChange);

    const handleAccChange = () => {
      this.botConfig = this.normalizeBotConfig({
        ...this.botConfig,
        accuracyPct: Number(this.slBotAcc!.value),
      });
      this.syncBotConfigUi();
      this.callbacks.onBotConfigChange(this.getBotConfig());
    };
    this.slBotAcc.addEventListener('input', handleAccChange);
    this.slBotAcc.addEventListener('change', handleAccChange);

    this.syncBotConfigUi();
  }

  private syncBotConfigUi(): void {
    const { enabled, ctCount, tCount, accuracyPct } = this.botConfig;
    const total = ctCount + tCount;
    const tier = getAccuracyTier(accuracyPct);

    if (this.tgBotsEnabled) this.tgBotsEnabled.checked = enabled;
    if (this.slCtBots) {
      this.slCtBots.value = String(ctCount);
      this.slCtBots.disabled = !enabled;
    }
    if (this.slTBots) {
      this.slTBots.value = String(tCount);
      this.slTBots.disabled = !enabled;
    }
    if (this.slBotAcc) {
      this.slBotAcc.value = String(accuracyPct);
      this.slBotAcc.disabled = !enabled;
      this.slBotAcc.style.accentColor = tier.color;
    }

    if (this.valCtBots) this.valCtBots.textContent = `${ctCount} CT`;
    if (this.valTBots) this.valTBots.textContent = `${tCount} T`;
    if (this.valBotAcc) {
      this.valBotAcc.textContent = `${accuracyPct}% • ${tier.label}`;
      this.valBotAcc.style.color = tier.color;
    }

    if (this.botTotalBadge) {
      this.botTotalBadge.textContent = enabled
        ? `${total}/${MAX_BOT_COUNT} SLOTS`
        : 'SOLO (NO BOTS)';
      this.botTotalBadge.style.color = enabled ? '#38bdf8' : '#64748b';
    }

    if (this.botSlidersWrap) {
      this.botSlidersWrap.style.opacity = enabled ? '1' : '0.42';
      this.botSlidersWrap.style.pointerEvents = enabled ? 'auto' : 'none';
    }
  }

  public getBotConfig(): BotMatchConfig {
    return { ...this.botConfig };
  }

  public setBotConfig(partial: Partial<BotMatchConfig>): void {
    this.botConfig = this.normalizeBotConfig({
      ...this.botConfig,
      ...partial,
    });
    this.syncBotConfigUi();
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
    if (badge) {
      badge.textContent = `${formatMapTypeLabel(def.mapType)} • ${def.difficulty} • ${def.stages} STAGES`;
    }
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

    this.syncBotConfigUi();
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
}
