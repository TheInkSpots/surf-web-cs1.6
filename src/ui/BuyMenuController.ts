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
            detail: 'Default 1 • Buy extra up to 5 • Radial fragmentation blast',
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
