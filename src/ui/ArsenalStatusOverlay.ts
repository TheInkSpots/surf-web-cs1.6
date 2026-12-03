// src/ui/ArsenalStatusOverlay.ts
import { EconomySnapshot } from '../gameplay/EconomySystem';
import { GameRulesSnapshot } from '../gameplay/GameRulesEngine';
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
    rules?: GameRulesSnapshot,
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

    const protectBadge =
      rules && rules.phase === 'Invulnerable_TIME' && rules.spawnProtected
        ? `<span class="arsenal-protect-badge">INVULNERABLE ${rules.phaseTimerSec.toFixed(1)}s</span>`
        : '';

    const siteBadge =
      wpn.inBombSite && !wpn.c4Planted
        ? `<span class="arsenal-site-badge">BOMBSITE ${wpn.inBombSite}</span>`
        : '';

    const c4Alert = wpn.c4Planted
      ? `<span class="arsenal-c4-alert">C4${wpn.c4PlantedSite ? ` SITE ${wpn.c4PlantedSite}` : ''}: ${wpn.c4CountdownSec.toFixed(1)}s</span>`
      : '';

    this.econEl.innerHTML = `
      <span class="arsenal-cash">$${econ.cash}</span>
      <span class="arsenal-sep">•</span>
      <span class="arsenal-ap">AP ${econ.armor}${econ.hasHelmet ? '+H' : ''}${econ.hasDefuseKit ? ' • KIT' : ''}</span>
      <span class="arsenal-sep">•</span>
      ${buyBadge}
      <span class="arsenal-sep">•</span>
      <span class="arsenal-wpn">${modeTags.join(' • ')}</span>
      ${protectBadge}
      ${siteBadge}
      ${c4Alert}
    `;

    // Context progress bar (C4 Plant / C4 Defuse / Longbow Draw)
    if (wpn.c4PlantProgress > 0) {
      const siteSuffix = wpn.inBombSite ? ` AT SITE ${wpn.inBombSite}` : '';
      this.showBar(`PLANTING C4${siteSuffix}...`, wpn.c4PlantProgress, '#ef4444');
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
      .arsenal-protect-badge {
        margin-left: 4px;
        padding: 2px 7px;
        border-radius: 3px;
        background: rgba(14, 165, 233, 0.22);
        border: 1px solid rgba(56, 189, 248, 0.65);
        color: #7dd3fc;
        font-weight: 800;
      }
      .arsenal-site-badge {
        margin-left: 4px;
        padding: 2px 7px;
        border-radius: 3px;
        background: rgba(245, 158, 11, 0.24);
        border: 1px solid rgba(251, 191, 36, 0.65);
        color: #fde68a;
        font-weight: 800;
      }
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
