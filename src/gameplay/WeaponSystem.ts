// src/gameplay/WeaponSystem.ts
import { f32, FL_ONGROUND, HULL_STAND } from '../core/constants';
import { BombSiteId, BombTargetTrigger, MapType } from '../physics/BrushBuilder';
import {
  ACTOR_F32_BASE_INDEX,
  ACTOR_F32_STRIDE,
  ACTOR_I32_BASE_INDEX,
  ActorF32,
  ActorI32,
  F32,
  HitGroup,
  I32,
  PhysicsMemoryAbi,
  TeamId,
} from '../core/memoryAbi';
import {
  computeAngleVectors,
  createBoxRigidBody,
  createWeaponRigidBody,
  GoldSrcPhysicsEngine,
  SourceRigidBody,
  Vec3,
} from '../physics/GoldSrcPhysicsEngine';
import { SurfAudioEngine } from '../audio/SurfAudioEngine';
import { ViewmodelRig } from '../render/ViewmodelRig';
import { WorldRenderer } from '../render/WorldRenderer';
import { InputController } from './InputController';
import { getWeaponSpec, WeaponId, WeaponSpec } from './WeaponCatalog';

export type ArsenalSlot = 1 | 2 | 3 | 5 | 6;

const DEG2RAD = Math.PI / 180;
const C4_PLANT_DURATION_SEC = 3.2;
const C4_FUSE_DURATION_SEC = 45.0;
const C4_DEFUSE_NO_KIT_SEC = 10.0;
const C4_DEFUSE_WITH_KIT_SEC = 5.0;
const BOW_FULL_DRAW_SEC = 0.85;
const SHIELD_CHARGE_DURATION_SEC = 1.35;
const SHIELD_CHARGE_COOLDOWN_SEC = 5.5;
const BANNER_BUFF_DURATION_SEC = 10.0;
const BANNER_COOLDOWN_SEC = 14.0;

export interface GunSlotState {
  weaponId: WeaponId;
  owned: boolean;
  clip: number;
  clipMax: number;
  reserve: number;
  silenced?: boolean;
  burstMode?: boolean;
}

export interface GrenadeSlotState {
  owned: boolean;
  count: number;
  maxCount: number;
}

export interface WeaponHudSnapshot {
  activeSlot: ArsenalSlot;
  activeWeaponId: WeaponId;
  activeWeaponName: string;
  /** Mapped to active primary slot (Slot 1) for HUD backward compatibility */
  scout: GunSlotState;
  /** Mapped to active secondary slot (Slot 2) for HUD backward compatibility */
  usp: GunSlotState;
  knifeOwned: boolean;
  meleeWeaponId: WeaponId;
  grenade: GrenadeSlotState;
  reloading: boolean;
  reloadProgress: number;
  scopeZoom: 0 | 1 | 2;
  burstMode: boolean;
  silenced: boolean;
  nearbyPickupLabel: string | null;
  c4Owned: boolean;
  c4PlantProgress: number;
  c4Planted: boolean;
  c4CountdownSec: number;
  c4DefuseProgress: number;
  inBombSite: BombSiteId | null;
  c4PlantedSite: BombSiteId | null;
  medievalMode: boolean;
  bowCharge: number;
  shieldCharging: boolean;
  bannerRemainingSec: number;
}

export interface WeaponSystemCallbacks {
  onToast?: (msg: string, color: string) => void;
  onHitMarker?: (isBlood: boolean, isKill: boolean) => void;
  onActiveSlotChanged?: (slot: ArsenalSlot) => void;
  onPlayerFired?: (origin: Vec3, soundRadiusHu: number) => void;
  onActorKilled?: (victimId: number, hitGroup: HitGroup, weaponId: WeaponId) => void;
  onC4Planted?: (pos: Vec3, site: BombSiteId | null) => void;
  onC4Defused?: () => void;
  onC4Detonated?: (pos: Vec3) => void;
  hasDefuseKit?: () => boolean;
}

export interface ResetLoadoutOptions {
  team?: TeamId;
  matchActive?: boolean;
  preserveSurvived?: boolean;
  playerAlive?: boolean;
}

export class WeaponSystem {
  private readonly abi: PhysicsMemoryAbi;
  private readonly physics: GoldSrcPhysicsEngine;
  private readonly audio: SurfAudioEngine;
  private readonly viewmodel: ViewmodelRig;
  private readonly renderer: WorldRenderer;
  private readonly input: InputController;
  private readonly callbacks: WeaponSystemCallbacks;

  private activeSlot: ArsenalSlot = 1;
  private lastSlot: ArsenalSlot = 3;
  private scopeZoom: 0 | 1 | 2 = 0;
  private currentTeam: TeamId = TeamId.CT;
  private matchActive = true;
  private medievalMode = false;

  // Slot 1 (Primary firearm or Huntsman Longbow)
  private readonly primary: GunSlotState = {
    weaponId: 'scout',
    owned: true,
    clip: 10,
    clipMax: 10,
    reserve: 90,
    silenced: false,
    burstMode: false,
  };

  // Slot 2 (Secondary pistol or Chargin' Heater Shield)
  private readonly secondary: GunSlotState = {
    weaponId: 'usp',
    owned: true,
    clip: 12,
    clipMax: 12,
    reserve: 100,
    silenced: true,
    burstMode: false,
  };

  // Slot 3 (Knife or Highland Claymore)
  private meleeWeaponId: WeaponId = 'knife';

  // Slot 5 (HE Grenade — default 1 unless player buys more — or Warlord Rally Banner)
  private readonly grenade: GrenadeSlotState = {
    owned: true,
    count: 1,
    maxCount: 1,
  };

  // Slot 6 (C4 Explosive — Terrorists only)
  private c4Owned = false;
  private c4Planting = false;
  private c4PlantStartSec = 0;
  private c4PlantProgress = 0;
  private c4Planted = false;
  private c4WorldPos: Vec3 = { x: 0, y: 0, z: 0 };
  private c4DetonateAtSec = 0;
  private c4NextBeepAtSec = 0;
  private c4DefuseProgress = 0;
  private c4DefuseStartSec = 0;
  private c4Defusing = false;
  private c4PlantedSite: BombSiteId | null = null;
  private c4ActivePlantSite: BombTargetTrigger | null = null;
  private bombTargets: BombTargetTrigger[] = [];
  private mapType: MapType = 'surf';

  // Deterministic recoil spray & 3-round burst queues
  private sprayShotIndex = 0;
  private lastShotAtSec = 0;
  private burstShotsRemaining = 0;
  private nextBurstShotAtSec = 0;

  // Medieval Mode state (Longbow draw, Heater Shield charge, Warlord Banner aura)
  private bowDrawing = false;
  private bowDrawStartSec = 0;
  private bowCharge = 0;
  private shieldChargeEndSec = 0;
  private shieldNextChargeAtSec = 0;
  private shieldChargeSlammed = false;
  private bannerBuffEndSec = 0;
  private bannerNextReadyAtSec = 0;

  // Timing & world pickup tracking
  private nextPrimaryAt = 0;
  private nextSecondaryAt = 0;
  private reloadEndsAt = 0;
  private reloadDuration = 1.15;
  private reloadingSlot: 1 | 2 | 5 | null = null;
  private droppedCounter = 0;
  private grenadeCounter = 0;
  private nearbyWeapon: SourceRigidBody | null = null;
  private lastNowSec = 0;

  constructor(
    abi: PhysicsMemoryAbi,
    physics: GoldSrcPhysicsEngine,
    audio: SurfAudioEngine,
    viewmodel: ViewmodelRig,
    renderer: WorldRenderer,
    input: InputController,
    callbacks: WeaponSystemCallbacks = {},
  ) {
    this.abi = abi;
    this.physics = physics;
    this.audio = audio;
    this.viewmodel = viewmodel;
    this.renderer = renderer;
    this.input = input;
    this.callbacks = callbacks;

    this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
    this.viewmodel.setM4Silenced(false);
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.selectSlot(1, true);
  }

  public getActiveSlot(): ArsenalSlot {
    return this.activeSlot;
  }

  public getActiveWeaponId(): WeaponId {
    if (this.activeSlot === 1) return this.primary.weaponId;
    if (this.activeSlot === 2) return this.secondary.weaponId;
    if (this.activeSlot === 3) return this.meleeWeaponId;
    if (this.activeSlot === 5) return this.medievalMode ? 'banner' : 'hegrenade';
    return 'c4';
  }

  public isMedievalMode(): boolean {
    return this.medievalMode;
  }

  public isC4Planted(): boolean {
    return this.c4Planted;
  }

  public getC4PlantedSite(): BombSiteId | null {
    return this.c4PlantedSite;
  }

  public getC4CountdownSec(nowSec = this.lastNowSec): number {
    return this.c4Planted ? Math.max(0, this.c4DetonateAtSec - nowSec) : 0;
  }

  public configureBombTargets(targets: readonly BombTargetTrigger[], mapType: MapType): void {
    this.bombTargets = [...targets];
    this.mapType = mapType;
  }

  public getPlayerBombSite(): BombTargetTrigger | null {
    if (this.mapType !== 'bomb' || this.bombTargets.length === 0) return null;
    const vf = this.abi.f32;
    const hz = this.physics.getHullHalfZ();
    const pMinX = vf[F32.POS_X] - HULL_STAND.hx;
    const pMaxX = vf[F32.POS_X] + HULL_STAND.hx;
    const pMinY = vf[F32.POS_Y] - HULL_STAND.hy;
    const pMaxY = vf[F32.POS_Y] + HULL_STAND.hy;
    const pMinZ = vf[F32.POS_Z] - hz;
    const pMaxZ = vf[F32.POS_Z] + hz;

    for (let i = 0; i < this.bombTargets.length; i++) {
      const t = this.bombTargets[i];
      if (
        pMaxX >= t.minX &&
        pMinX <= t.maxX &&
        pMaxY >= t.minY &&
        pMinY <= t.maxY &&
        pMaxZ >= t.minZ &&
        pMinZ <= t.maxZ
      ) {
        return t;
      }
    }
    return null;
  }

  public getGrenadeCount(): number {
    return this.grenade.count;
  }

  /** Re-sync viewmodel visibility/model after exiting Gravity Gun or vehicle */
  public syncViewmodel(): void {
    const id = this.getActiveWeaponId();
    this.viewmodel.setActiveWeapon(id, this.activeSlot);
    if (id === 'usp') this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
    if (id === 'm4a1') this.viewmodel.setM4Silenced(Boolean(this.primary.silenced));
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.viewmodel.setC4Owned(this.c4Owned);
    this.viewmodel.setScoped(this.scopeZoom > 0);
  }

  /** Enforce authentic CS 1.6 maxspeed caps per equipped item + Medieval buffs */
  public getMoveSpeed(): number {
    const nowSec = this.lastNowSec;
    const id = this.getActiveWeaponId();
    const spec = getWeaponSpec(id);

    let speed = spec.maxSpeed;
    if (id === 'scout') {
      if (this.scopeZoom > 0) {
        speed = spec.altMaxSpeed ?? 220;
      } else {
        speed = this.abi.i32[I32.LEGACY_SCOUT] === 1 ? 260 : 250;
      }
    } else if (id === 'awp' && this.scopeZoom > 0) {
      speed = spec.altMaxSpeed ?? 150;
    } else if (id === 'famas' && this.primary.burstMode) {
      speed = spec.altMaxSpeed ?? 220;
    } else if (id === 'longbow' && this.bowDrawing) {
      speed = spec.altMaxSpeed ?? 160;
    } else if (id === 'shield' && nowSec < this.shieldChargeEndSec) {
      speed = spec.altMaxSpeed ?? 430;
    }

    // Warlord Rally Banner grants +15% movement speed aura
    if (nowSec < this.bannerBuffEndSec) {
      speed *= 1.15;
    }

    return f32(speed);
  }

  /** Toggle TF2-style Medieval Mode (bans firearms, explosives & C4; equips Bow, Shield, Claymore & Banner) */
  public setMedievalMode(enabled: boolean): void {
    if (this.medievalMode === enabled) return;
    this.medievalMode = enabled;
    this.clearPlantedC4();
    this.cancelReload();
    this.setScopeZoom(0);
    this.burstShotsRemaining = 0;
    this.bowDrawing = false;
    this.bowCharge = 0;
    this.shieldChargeEndSec = 0;
    this.bannerBuffEndSec = 0;
    this.viewmodel.setBowCharge(0);
    this.viewmodel.setBannerActive(false);

    if (enabled) {
      this.equipSpecToSlot('longbow', true);
      this.equipSpecToSlot('shield', true);
      this.meleeWeaponId = 'broadsword';
      this.grenade.owned = true;
      this.grenade.count = 1;
      this.grenade.maxCount = 1;
      this.c4Owned = false;
      this.viewmodel.setC4Owned(false);
      this.selectSlot(3, true);
      this.callbacks.onToast?.(
        'MEDIEVAL MODE ENABLED — FIREARMS & EXPLOSIVES BANNED! [1] BOW • [2] SHIELD • [3] CLAYMORE • [5] BANNER',
        'rgba(245, 158, 11, 0.92)',
      );
    } else {
      this.meleeWeaponId = 'knife';
      this.resetLoadout({
        team: this.currentTeam,
        matchActive: this.matchActive,
        preserveSurvived: false,
      });
      this.callbacks.onToast?.(
        'CS 1.6 ARSENAL RESTORED — PRESS [B] IN SPAWN BUY ZONE',
        'rgba(56, 189, 248, 0.88)',
      );
    }
  }

  public resetLoadout(opts: ResetLoadoutOptions = {}): void {
    if (opts.team !== undefined) this.currentTeam = opts.team;
    if (opts.matchActive !== undefined) this.matchActive = opts.matchActive;

    this.clearPlantedC4();
    this.cancelReload();
    this.setScopeZoom(0);
    this.sprayShotIndex = 0;
    this.burstShotsRemaining = 0;
    this.bowDrawing = false;
    this.bowCharge = 0;
    this.shieldChargeEndSec = 0;
    this.bannerBuffEndSec = 0;
    this.viewmodel.setBowCharge(0);
    this.viewmodel.setBannerActive(false);

    if (this.medievalMode) {
      this.equipSpecToSlot('longbow', true);
      this.equipSpecToSlot('shield', true);
      this.meleeWeaponId = 'broadsword';
      this.c4Owned = false;
      this.viewmodel.setC4Owned(false);
      this.selectSlot(3, true);
      return;
    }

    this.meleeWeaponId = 'knife';
    const keepGear = Boolean(opts.preserveSurvived && opts.playerAlive);

    if (!keepGear) {
      const defaultPistol: WeaponId = this.currentTeam === TeamId.T ? 'glock18' : 'usp';
      this.equipSpecToSlot(defaultPistol, false);

      if (!this.matchActive) {
        this.equipSpecToSlot('scout', false);
      } else {
        this.primary.owned = false;
        this.primary.clip = 0;
        this.primary.reserve = 0;
      }

      // Authentic default: 1 HE Grenade unless player buys more
      this.grenade.owned = true;
      this.grenade.count = 1;
      this.grenade.maxCount = 1;
    } else {
      if (this.primary.owned) {
        const ps = getWeaponSpec(this.primary.weaponId);
        this.primary.clip = ps.clipMax;
        this.primary.reserve = ps.reserveMax;
      }
      if (this.secondary.owned) {
        const ss = getWeaponSpec(this.secondary.weaponId);
        this.secondary.clip = ss.clipMax;
        this.secondary.reserve = ss.reserveMax;
      }
      if (this.grenade.count < 1) {
        this.grenade.count = 1;
        this.grenade.maxCount = Math.max(1, this.grenade.maxCount);
      }
    }

    // Slot 6 C4 for Terrorists (Bomb Defusal maps only)
    this.c4Owned = this.currentTeam === TeamId.T && this.mapType === 'bomb';
    this.viewmodel.setC4Owned(this.c4Owned);
    this.viewmodel.setC4PlantProgress(0);
    this.viewmodel.setGrenadeCount(this.grenade.count);

    const startSlot: ArsenalSlot = this.primary.owned ? 1 : 2;
    this.selectSlot(startSlot, true);
  }

  /** Grant a weapon from Buy Menu or Medieval Armory */
  public grantWeapon(weaponId: WeaponId, announce = true): boolean {
    const spec = getWeaponSpec(weaponId);

    if (this.medievalMode && !spec.isMedieval) {
      this.callbacks.onToast?.(
        'FIREARMS & EXPLOSIVES ARE BANNED IN MEDIEVAL MODE',
        'rgba(239,68,68,0.88)',
      );
      return false;
    }
    if (!this.medievalMode && spec.isMedieval && weaponId !== 'knife') {
      this.callbacks.onToast?.('ENABLE MEDIEVAL MODE [F4] FOR MEDIEVAL GEAR', 'rgba(245,158,11,0.85)');
      return false;
    }

    if (weaponId === 'hegrenade') {
      return this.addPurchasedGrenade();
    }
    if (weaponId === 'broadsword' || weaponId === 'knife') {
      this.meleeWeaponId = weaponId;
      this.selectSlot(3, true);
      if (announce) {
        this.callbacks.onToast?.(`EQUIPPED ${spec.name.toUpperCase()}`, 'rgba(52,211,153,0.88)');
      }
      return true;
    }
    if (weaponId === 'banner') {
      this.grenade.owned = true;
      this.grenade.count = 1;
      this.selectSlot(5, true);
      if (announce) {
        this.callbacks.onToast?.('EQUIPPED WARLORD RALLY BANNER [5]', 'rgba(245,158,11,0.88)');
      }
      return true;
    }

    if (!this.medievalMode && (spec.slot === 1 || spec.slot === 2)) {
      const targetGun = spec.slot === 1 ? this.primary : this.secondary;
      if (targetGun.owned && targetGun.weaponId !== weaponId) {
        const prevSlot = this.activeSlot;
        this.activeSlot = spec.slot;
        this.dropActiveWeapon(true);
        this.activeSlot = prevSlot;
      }
    }

    this.equipSpecToSlot(weaponId, true);
    this.selectSlot(spec.slot, true);
    this.audio.playWeaponPickup();

    if (announce) {
      this.callbacks.onToast?.(
        `EQUIPPED ${spec.name.toUpperCase()} (${spec.damage} DMG • ${spec.maxSpeed} u/s)`,
        'rgba(52, 211, 153, 0.9)',
      );
    }
    return true;
  }

  /** Add a bought HE Grenade (default carry is 1; buying stacks up to 5) */
  public addPurchasedGrenade(): boolean {
    if (this.medievalMode) {
      this.callbacks.onToast?.('EXPLOSIVES ARE BANNED IN MEDIEVAL MODE', 'rgba(239,68,68,0.85)');
      return false;
    }
    if (this.grenade.count >= 5) {
      this.callbacks.onToast?.('HE GRENADE CARRY LIMIT REACHED (5)', 'rgba(245,158,11,0.85)');
      return false;
    }
    this.grenade.owned = true;
    this.grenade.count += 1;
    this.grenade.maxCount = Math.max(this.grenade.maxCount, this.grenade.count);
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.audio.playWeaponPickup();
    return true;
  }

  private equipSpecToSlot(weaponId: WeaponId, resetMode = true): void {
    const spec = getWeaponSpec(weaponId);
    if (spec.slot === 1) {
      this.primary.weaponId = weaponId;
      this.primary.owned = true;
      this.primary.clip = spec.clipMax;
      this.primary.clipMax = spec.clipMax;
      this.primary.reserve = spec.reserveMax;
      if (resetMode) {
        this.primary.silenced = weaponId === 'm4a1';
        this.primary.burstMode = false;
      }
      if (weaponId === 'm4a1') {
        this.viewmodel.setM4Silenced(Boolean(this.primary.silenced));
      }
    } else if (spec.slot === 2) {
      this.secondary.weaponId = weaponId;
      this.secondary.owned = true;
      this.secondary.clip = spec.clipMax;
      this.secondary.clipMax = spec.clipMax;
      this.secondary.reserve = spec.reserveMax;
      if (resetMode) {
        this.secondary.silenced = weaponId === 'usp';
        this.secondary.burstMode = false;
      }
      if (weaponId === 'usp') {
        this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
      }
    }
  }

  public selectSlot(slot: number, silent = false): boolean {
    if (slot !== 1 && slot !== 2 && slot !== 3 && slot !== 5 && slot !== 6) return false;

    if (slot === 1 && !this.primary.owned) {
      if (!silent) {
        this.callbacks.onToast?.('NO PRIMARY WEAPON — PRESS [B] TO BUY', 'rgba(148,163,184,0.75)');
      }
      return false;
    }
    if (slot === 2 && !this.secondary.owned) {
      if (!silent) {
        this.callbacks.onToast?.('NO SECONDARY WEAPON — PRESS [B] TO BUY', 'rgba(148,163,184,0.75)');
      }
      return false;
    }
    if (slot === 5 && !this.medievalMode && this.grenade.count <= 0) {
      if (!silent) {
        this.callbacks.onToast?.('NO HE GRENADES — BUY IN [B] -> [6] EQUIPMENT', 'rgba(249,115,22,0.8)');
      }
      return false;
    }
    if (slot === 6) {
      if (this.medievalMode || !this.c4Owned) {
        if (!silent) {
          this.callbacks.onToast?.(
            this.medievalMode ? 'C4 BANNED IN MEDIEVAL MODE' : 'NO C4 EXPLOSIVE (TERRORISTS ONLY)',
            'rgba(148,163,184,0.75)',
          );
        }
        return false;
      }
    }

    if (slot === this.activeSlot && !silent) return true;

    if (this.activeSlot !== slot) {
      this.lastSlot = this.activeSlot;
    }

    this.cancelReload();
    this.setScopeZoom(0);
    this.c4Planting = false;
    this.c4PlantProgress = 0;
    this.viewmodel.setC4PlantProgress(0);
    this.bowDrawing = false;
    this.bowCharge = 0;
    this.viewmodel.setBowCharge(0);
    this.burstShotsRemaining = 0;
    this.sprayShotIndex = 0;

    this.activeSlot = slot;
    this.abi.i32[I32.WEAPON] = slot;
    this.abi.i32[ACTOR_I32_BASE_INDEX + ActorI32.ACTIVE_SLOT] = slot;

    const activeId = this.getActiveWeaponId();
    this.viewmodel.setActiveWeapon(activeId, slot);
    if (activeId === 'usp') this.viewmodel.setUspSilenced(Boolean(this.secondary.silenced));
    if (activeId === 'm4a1') this.viewmodel.setM4Silenced(Boolean(this.primary.silenced));
    if (slot === 5 && !this.medievalMode) {
      this.viewmodel.setGrenadeCount(this.grenade.count);
      if (!silent) {
        this.callbacks.onToast?.(
          `HE GRENADE [5] (${this.grenade.count} LEFT)  •  [LMB] THROW  •  [RMB] LOB`,
          'rgba(249, 115, 22, 0.85)',
        );
      }
    } else if (slot === 6) {
      this.viewmodel.setC4Owned(this.c4Owned);
      if (!silent) {
        this.callbacks.onToast?.(
          'C4 EXPLOSIVE [6]  •  HOLD [LMB] AT BOMBSITE A OR B TO PLANT (3.2s)',
          'rgba(239, 68, 68, 0.9)',
        );
      }
    }

    this.viewmodel.triggerDeploy();
    if (!silent) {
      this.audio.playWeaponSwitch();
    }
    this.callbacks.onActiveSlotChanged?.(slot);
    return true;
  }

  public quickSwitch(): void {
    if (this.selectSlot(this.lastSlot)) return;
    if (this.activeSlot !== 3) {
      this.selectSlot(3);
    } else if (this.primary.owned) {
      this.selectSlot(1);
    } else if (this.secondary.owned) {
      this.selectSlot(2);
    }
  }

  public handlePrimaryPress(nowSec: number): void {
    if (this.physics.getVitals().dead) return;
    if (nowSec < this.nextPrimaryAt) return;

    const id = this.getActiveWeaponId();

    if (id === 'longbow') {
      this.startBowDraw(nowSec);
      return;
    }
    if (id === 'shield') {
      this.performShieldBash(nowSec);
      return;
    }
    if (id === 'banner') {
      this.activateWarBanner(nowSec);
      return;
    }
    if (id === 'c4') {
      this.tryStartC4Plant(nowSec);
      return;
    }
    if (id === 'hegrenade') {
      this.throwGrenade(nowSec, false);
      return;
    }
    if (this.activeSlot === 3) {
      this.performMeleeAttack(nowSec, false);
      return;
    }

    this.fireActiveGun(nowSec, true);
  }

  public handlePrimaryRelease(nowSec: number): void {
    if (this.bowDrawing) {
      this.releaseBowArrow(nowSec);
    }
    if (this.c4Planting) {
      this.c4Planting = false;
      this.c4PlantProgress = 0;
      this.viewmodel.setC4PlantProgress(0);
    }
  }

  public handleSecondaryPress(nowSec: number): void {
    if (this.physics.getVitals().dead) return;
    if (nowSec < this.nextSecondaryAt) return;

    const id = this.getActiveWeaponId();
    const spec = getWeaponSpec(id);

    if (spec.hasScope) {
      const nextZoom: 0 | 1 | 2 = this.scopeZoom === 0 ? 1 : this.scopeZoom === 1 ? 2 : 0;
      this.setScopeZoom(nextZoom);
      this.audio.playScopeZoom();
      this.nextSecondaryAt = nowSec + 0.22;
      return;
    }

    if (spec.hasSilencer) {
      this.cancelReload();
      const gun = this.activeSlot === 1 ? this.primary : this.secondary;
      gun.silenced = !gun.silenced;
      if (id === 'm4a1') this.viewmodel.setM4Silenced(gun.silenced);
      if (id === 'usp') this.viewmodel.setUspSilenced(gun.silenced);
      this.audio.playSilencerToggle(gun.silenced);
      const lockSec = id === 'm4a1' ? 0.55 : 0.45;
      this.nextSecondaryAt = nowSec + lockSec;
      this.nextPrimaryAt = Math.max(this.nextPrimaryAt, nowSec + lockSec);
      this.callbacks.onToast?.(
        `${spec.shortName} SILENCER ${gun.silenced ? 'ATTACHED' : 'REMOVED'}`,
        'rgba(148,163,184,0.85)',
      );
      return;
    }

    if (spec.hasBurst) {
      const gun = this.activeSlot === 1 ? this.primary : this.secondary;
      gun.burstMode = !gun.burstMode;
      this.burstShotsRemaining = 0;
      this.audio.playWeaponSwitch();
      this.nextSecondaryAt = nowSec + 0.25;
      this.callbacks.onToast?.(
        `${spec.shortName}: ${gun.burstMode ? '3-ROUND BURST MODE' : id === 'famas' ? 'FULL-AUTO MODE' : 'SEMI-AUTO MODE'}`,
        'rgba(251, 191, 36, 0.88)',
      );
      return;
    }

    if (id === 'longbow') {
      if (this.bowDrawing) {
        this.bowDrawing = false;
        this.bowCharge = 0;
        this.viewmodel.setBowCharge(0);
        this.audio.playWeaponSwitch();
        this.nextSecondaryAt = nowSec + 0.2;
      }
      return;
    }

    if (id === 'shield') {
      this.startShieldCharge(nowSec);
      return;
    }

    if (id === 'hegrenade') {
      this.throwGrenade(nowSec, true);
      return;
    }

    if (this.activeSlot === 3) {
      this.performMeleeAttack(nowSec, true);
    }
  }

  public tryReload(nowSec: number): boolean {
    if (this.physics.getVitals().dead) return false;
    if (this.activeSlot === 3 || this.activeSlot === 6 || this.reloadingSlot !== null) return false;

    if (this.activeSlot === 5) {
      if (this.medievalMode || this.matchActive) return false;
      if (this.grenade.count >= Math.max(1, this.grenade.maxCount)) return false;
      this.reloadingSlot = 5;
      this.reloadDuration = 0.85;
      this.reloadEndsAt = nowSec + this.reloadDuration;
      this.nextPrimaryAt = Math.max(this.nextPrimaryAt, this.reloadEndsAt);
      this.nextSecondaryAt = Math.max(this.nextSecondaryAt, this.reloadEndsAt);
      this.viewmodel.triggerReload(this.reloadDuration);
      this.audio.playReload();
      this.callbacks.onToast?.('RESTOCKING HE GRENADE (SANDBOX)...', 'rgba(251, 191, 36, 0.8)');
      return true;
    }

    const gun = this.activeSlot === 1 ? this.primary : this.secondary;
    if (!gun.owned || gun.clipMax <= 0 || gun.clip >= gun.clipMax || gun.reserve <= 0) return false;

    const spec = getWeaponSpec(gun.weaponId);
    this.setScopeZoom(0);
    this.burstShotsRemaining = 0;
    this.reloadingSlot = this.activeSlot;
    this.reloadDuration = spec.reloadSec;
    this.reloadEndsAt = nowSec + this.reloadDuration;
    this.nextPrimaryAt = Math.max(this.nextPrimaryAt, this.reloadEndsAt);
    this.viewmodel.triggerReload(this.reloadDuration);
    this.audio.playReload();
    return true;
  }

  /** Drop active firearm (Slot 1 or 2) into the world as a VPhysics rigid body */
  public dropActiveWeapon(silent = false): void {
    if (this.physics.getVitals().dead) return;
    if (this.medievalMode) {
      if (!silent) this.callbacks.onToast?.('CANNOT DROP MEDIEVAL GEAR', 'rgba(148,163,184,0.75)');
      return;
    }
    if (this.activeSlot !== 1 && this.activeSlot !== 2) {
      if (!silent) {
        this.callbacks.onToast?.(
          'ONLY PRIMARY & SECONDARY FIREARMS CAN BE DROPPED',
          'rgba(148,163,184,0.75)',
        );
      }
      return;
    }

    const slot = this.activeSlot;
    const gun = slot === 1 ? this.primary : this.secondary;
    if (!gun.owned) return;

    this.cancelReload();
    this.setScopeZoom(0);
    this.burstShotsRemaining = 0;

    const vf = this.abi.f32;
    const eye = this.physics.getPlayerEyePosition();
    const { forward, right } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const spawnPos: Vec3 = {
      x: f32(eye.x + forward.x * 34 + right.x * 6),
      y: f32(eye.y + forward.y * 34 + right.y * 6),
      z: f32(eye.z + forward.z * 34 - 6),
    };

    const throwSpeed = 310;
    const vel: Vec3 = {
      x: f32(vf[F32.VEL_X] + forward.x * throwSpeed),
      y: f32(vf[F32.VEL_Y] + forward.y * throwSpeed),
      z: f32(vf[F32.VEL_Z] + forward.z * throwSpeed + 75),
    };
    const angVel: Vec3 = {
      x: f32((Math.random() - 0.5) * 4.5),
      y: f32((Math.random() - 0.5) * 4.5),
      z: f32(5.2),
    };

    const tick = this.abi.i32[I32.TICK];
    const droppedId = gun.weaponId;
    const spec = getWeaponSpec(droppedId);
    const body = createWeaponRigidBody(
      `dropped_wpn_${droppedId}_${++this.droppedCounter}`,
      spawnPos,
      Object.assign(
        {
          slot,
          clipAmmo: gun.clip,
          reserveAmmo: gun.reserve,
          silenced: spec.hasSilencer ? Boolean(gun.silenced) : undefined,
          pickupCooldownTick: tick + 85,
        },
        { weaponId: droppedId },
      ),
      vel,
      angVel,
    );

    this.physics.addRigidBody(body);
    gun.owned = false;
    gun.clip = 0;
    gun.reserve = 0;

    if (!silent) {
      this.audio.playWeaponDrop();
      this.callbacks.onToast?.(
        `DROPPED ${spec.name.toUpperCase()}  (Press E to Pick Up)`,
        'rgba(56,189,248,0.82)',
      );
      if (slot === 1 && this.secondary.owned) {
        this.selectSlot(2, true);
      } else if (slot === 2 && this.primary.owned) {
        this.selectSlot(1, true);
      } else {
        this.selectSlot(3, true);
      }
    }
  }

  public tryPickupLookedWeapon(): boolean {
    if (this.physics.getVitals().dead || this.medievalMode) return false;
    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const candidate = this.physics.findNearbyWeapon(135, eye, forward, 0.72, false);
    if (!candidate || !candidate.weaponData) return false;

    return this.equipGroundWeapon(candidate, true);
  }

  /** Per-frame update: reload, full-auto, 3-round burst, C4 plant/defuse/timer, Medieval bow/shield/banner */
  public update(nowSec: number): void {
    this.lastNowSec = nowSec;

    if (this.c4Planted) {
      this.updatePlantedC4(nowSec);
    }

    if (this.physics.getVitals().dead) {
      this.nearbyWeapon = null;
      this.bowDrawing = false;
      this.c4Planting = false;
      this.c4Defusing = false;
      return;
    }

    if (this.reloadingSlot !== null && nowSec >= this.reloadEndsAt) {
      if (this.reloadingSlot === 5) {
        this.grenade.count = Math.max(1, this.grenade.maxCount);
        this.viewmodel.setGrenadeCount(this.grenade.count);
      } else {
        const gun = this.reloadingSlot === 1 ? this.primary : this.secondary;
        if (gun.owned) {
          const needed = gun.clipMax - gun.clip;
          const load = Math.min(needed, gun.reserve);
          gun.clip += load;
          gun.reserve -= load;
        }
      }
      this.reloadingSlot = null;
    }

    if (this.burstShotsRemaining > 0 && nowSec >= this.nextBurstShotAtSec) {
      this.burstShotsRemaining -= 1;
      const gun = this.activeSlot === 1 ? this.primary : this.secondary;
      if (gun.owned && gun.clip > 0) {
        this.executeGunShot(nowSec, gun, getWeaponSpec(gun.weaponId), true);
        if (this.burstShotsRemaining > 0) {
          this.nextBurstShotAtSec = nowSec + 0.055;
        }
      } else {
        this.burstShotsRemaining = 0;
      }
    }

    const activeId = this.getActiveWeaponId();
    if (this.input.keys.attack1) {
      if (activeId === 'c4' && this.c4Planting) {
        this.updateC4Planting(nowSec);
      } else if (activeId === 'longbow' && this.bowDrawing) {
        this.bowCharge = Math.min(1, (nowSec - this.bowDrawStartSec) / BOW_FULL_DRAW_SEC);
        this.viewmodel.setBowCharge(this.bowCharge);
      } else if (this.activeSlot === 3 && nowSec >= this.nextPrimaryAt) {
        this.performMeleeAttack(nowSec, false);
      } else if ((this.activeSlot === 1 || this.activeSlot === 2) && nowSec >= this.nextPrimaryAt) {
        const gun = this.activeSlot === 1 ? this.primary : this.secondary;
        const spec = getWeaponSpec(gun.weaponId);
        if (spec.automatic && !gun.burstMode) {
          this.fireActiveGun(nowSec, false);
        }
      }
    } else if (this.activeSlot === 3 && this.input.keys.attack2 && nowSec >= this.nextSecondaryAt) {
      this.performMeleeAttack(nowSec, true);
    }

    if (nowSec < this.shieldChargeEndSec && activeId === 'shield') {
      this.updateShieldCharge(nowSec);
    }

    this.viewmodel.setBannerActive(nowSec < this.bannerBuffEndSec);

    if (!this.medievalMode) {
      const feetPickup = this.physics.findNearbyWeapon(54, undefined, undefined, -1, true);
      if (feetPickup && feetPickup.weaponData) {
        const slot = feetPickup.weaponData.slot;
        const gun = slot === 1 ? this.primary : this.secondary;
        if (!gun.owned) {
          this.equipGroundWeapon(feetPickup, false);
        }
      }

      const eye = this.physics.getPlayerEyePosition();
      const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
      this.nearbyWeapon = this.physics.findNearbyWeapon(135, eye, forward, 0.72, false);
    } else {
      this.nearbyWeapon = null;
    }
  }

  public getHudSnapshot(nowSec: number): WeaponHudSnapshot {
    const reloading = this.reloadingSlot !== null;
    const reloadProgress = reloading
      ? Math.max(0, Math.min(1, 1 - (this.reloadEndsAt - nowSec) / Math.max(0.01, this.reloadDuration)))
      : 0;

    const activeId = this.getActiveWeaponId();
    const activeSpec = getWeaponSpec(activeId);
    const activeGun =
      this.activeSlot === 1 ? this.primary : this.activeSlot === 2 ? this.secondary : null;

    let nearbyPickupLabel: string | null = null;
    if (this.nearbyWeapon?.weaponData) {
      const wd = this.nearbyWeapon.weaponData;
      const wId = (wd as { weaponId?: WeaponId }).weaponId ?? (wd.slot === 1 ? 'scout' : 'usp');
      const spec = getWeaponSpec(wId);
      const owned = wd.slot === 1 ? this.primary.owned : this.secondary.owned;
      nearbyPickupLabel = `[E] ${owned ? 'Swap' : 'Pick up'} ${spec.name} (${wd.clipAmmo}/${wd.reserveAmmo})`;
    }

    return {
      activeSlot: this.activeSlot,
      activeWeaponId: activeId,
      activeWeaponName: activeSpec.shortName,
      scout: { ...this.primary },
      usp: { ...this.secondary },
      knifeOwned: true,
      meleeWeaponId: this.meleeWeaponId,
      grenade: { ...this.grenade },
      reloading,
      reloadProgress,
      scopeZoom: this.scopeZoom,
      burstMode: Boolean(activeGun?.burstMode),
      silenced: Boolean(activeGun?.silenced),
      nearbyPickupLabel,
      c4Owned: this.c4Owned,
      c4PlantProgress: this.c4PlantProgress,
      c4Planted: this.c4Planted,
      c4CountdownSec: this.c4Planted ? Math.max(0, this.c4DetonateAtSec - nowSec) : 0,
      c4DefuseProgress: this.c4DefuseProgress,
      inBombSite: this.getPlayerBombSite()?.site ?? null,
      c4PlantedSite: this.c4PlantedSite,
      medievalMode: this.medievalMode,
      bowCharge: this.bowCharge,
      shieldCharging: nowSec < this.shieldChargeEndSec,
      bannerRemainingSec: Math.max(0, this.bannerBuffEndSec - nowSec),
    };
  }

  // ---------------------------------------------------------------------------
  // Firearms, Deterministic Recoil Tables & 3-Round Burst
  // ---------------------------------------------------------------------------

  private fireActiveGun(nowSec: number, isFreshPress: boolean): void {
    if (this.reloadingSlot !== null) return;
    const gun = this.activeSlot === 1 ? this.primary : this.secondary;
    if (!gun.owned) return;

    const spec = getWeaponSpec(gun.weaponId);

    if (gun.clip <= 0) {
      this.audio.playDryFire();
      this.nextPrimaryAt = nowSec + 0.25;
      this.tryReload(nowSec);
      return;
    }

    if (spec.hasBurst && gun.burstMode) {
      if (!isFreshPress) return;
      const rounds = Math.min(3, gun.clip);
      this.executeGunShot(nowSec, gun, spec, true);
      this.burstShotsRemaining = Math.max(0, rounds - 1);
      this.nextBurstShotAtSec = nowSec + 0.055;
      this.nextPrimaryAt = nowSec + (gun.weaponId === 'famas' ? 0.42 : 0.48);
      return;
    }

    this.executeGunShot(nowSec, gun, spec, false);
    this.nextPrimaryAt = nowSec + spec.fireIntervalSec;
    if (spec.hasScope) {
      this.nextSecondaryAt = Math.max(this.nextSecondaryAt, nowSec + 0.35);
      if (this.scopeZoom > 0) {
        this.setScopeZoom(0);
      }
    }
  }

  private executeGunShot(nowSec: number, gun: GunSlotState, spec: WeaponSpec, inBurst: boolean): void {
    gun.clip = Math.max(0, gun.clip - 1);

    const elapsed = nowSec - this.lastShotAtSec;
    if (elapsed > 0.36) {
      this.sprayShotIndex = 0;
    } else if (elapsed > spec.fireIntervalSec * 1.4) {
      const decay = Math.floor((elapsed - spec.fireIntervalSec) / 0.085);
      this.sprayShotIndex = Math.max(0, this.sprayShotIndex - decay);
    }
    this.lastShotAtSec = nowSec;

    const silenced = Boolean(spec.hasSilencer && gun.silenced);
    const vf = this.abi.f32;
    const grounded = (this.abi.i32[I32.FLAGS] & FL_ONGROUND) !== 0;
    const spdXY = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);

    let spreadRad =
      spec.hasScope && this.scopeZoom === 0
        ? (spec.unscopedSpreadRad ?? 0.055)
        : spec.baseSpreadRad;
    spreadRad += spdXY * spec.moveSpreadScale;
    if (!grounded) spreadRad += spec.airSpreadRad;
    if (inBurst) spreadRad += gun.weaponId === 'famas' ? 0.004 : 0.011;

    let pitchKickRad = 0.018;
    let yawKickRad = (Math.random() - 0.5) * 0.007;

    if (spec.sprayTable && spec.sprayTable.length > 0) {
      const idx = Math.min(this.sprayShotIndex, spec.sprayTable.length - 1);
      const step = spec.sprayTable[idx];
      const silenceScale = silenced ? 0.9 : 1.0;
      pitchKickRad = step.pitchDeg * DEG2RAD * silenceScale;
      yawKickRad = step.yawDeg * DEG2RAD * silenceScale;
      spreadRad += step.spreadRad * silenceScale;
    } else if (gun.weaponId === 'awp') {
      pitchKickRad = 0.028;
      yawKickRad = (Math.random() - 0.5) * 0.008;
    } else if (gun.weaponId === 'scout') {
      pitchKickRad = 0.016;
      yawKickRad = (Math.random() - 0.5) * 0.005;
    } else if (gun.weaponId === 'deagle') {
      pitchKickRad = 0.042;
      yawKickRad = (Math.random() - 0.5) * 0.012;
      spreadRad += Math.min(0.035, this.sprayShotIndex * 0.009);
    } else if (gun.weaponId === 'm3') {
      pitchKickRad = 0.052;
      yawKickRad = (Math.random() - 0.5) * 0.015;
    } else if (silenced) {
      pitchKickRad = 0.012;
    }

    this.sprayShotIndex += 1;

    this.playGunAudio(gun.weaponId, silenced);
    this.viewmodel.triggerFire(gun.weaponId, silenced);

    const dmg = silenced && spec.silencedDamage !== undefined ? spec.silencedDamage : spec.damage;
    const soundRadius =
      silenced && spec.silencedSoundRadius !== undefined
        ? spec.silencedSoundRadius
        : spec.soundRadius;
    const tracerColor = silenced ? 0xbae6fd : spec.tracerColor;
    const pellets = spec.pellets ?? 1;

    for (let p = 0; p < pellets; p++) {
      this.fireHitscanRay(
        spec.range,
        spreadRad,
        dmg,
        spec.armorRatio,
        spec.impulse,
        tracerColor,
        p === 0 ? soundRadius : 0,
        gun.weaponId,
      );
    }

    // Apply recoil view punch AFTER hitscan rays are traced from the aimed direction
    this.input.applyRecoilKick(pitchKickRad, yawKickRad);
  }

  private playGunAudio(id: WeaponId, silenced: boolean): void {
    switch (id) {
      case 'scout':
        this.audio.playScoutShot();
        break;
      case 'awp':
        this.audio.playAwpShot();
        break;
      case 'usp':
        this.audio.playUspShot(silenced);
        break;
      case 'glock18':
      case 'deagle':
        this.audio.playPistolShot(id);
        break;
      case 'm3':
        this.audio.playShotgunShot();
        break;
      case 'mp5':
        this.audio.playSmgShot();
        break;
      case 'ak47':
      case 'm4a1':
      case 'famas':
      case 'm249':
        this.audio.playRifleShot(id, silenced);
        break;
      default:
        this.audio.playUspShot(silenced);
        break;
    }
  }

  private fireHitscanRay(
    range: number,
    spreadRad: number,
    damage: number,
    armorRatio: number,
    impulseMag: number,
    tracerColor: number,
    soundRadiusHu: number,
    weaponId: WeaponId,
  ): void {
    const eye = this.physics.getPlayerEyePosition();
    const { forward, right, up } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const sx = (Math.random() - 0.5) * 2 * spreadRad;
    const sy = (Math.random() - 0.5) * 2 * spreadRad;
    const rx = forward.x + right.x * sx + up.x * sy;
    const ry = forward.y + right.y * sx + up.y * sy;
    const rz = forward.z + right.z * sx + up.z * sy;
    const invLen = 1 / Math.max(1e-6, Math.hypot(rx, ry, rz));
    const dir: Vec3 = {
      x: f32(rx * invLen),
      y: f32(ry * invLen),
      z: f32(rz * invLen),
    };

    if (soundRadiusHu > 0) {
      this.callbacks.onPlayerFired?.(eye, soundRadiusHu);
    }

    const hit = this.physics.traceRayWithActors(eye, dir, range, 0);

    const muzzleStart: Vec3 = {
      x: f32(eye.x + forward.x * 20 + right.x * 6 - up.x * 4),
      y: f32(eye.y + forward.y * 20 + right.y * 6 - up.y * 4),
      z: f32(eye.z + forward.z * 20 + right.z * 6 - up.z * 4),
    };
    const tracerEnd: Vec3 = hit.hit
      ? hit.point
      : {
          x: f32(eye.x + dir.x * range),
          y: f32(eye.y + dir.y * range),
          z: f32(eye.z + dir.z * range),
        };
    this.renderer.spawnBulletTracer(muzzleStart, tracerEnd, tracerColor);

    if (!hit.hit) return;

    const bannerMult = this.lastNowSec < this.bannerBuffEndSec ? 1.35 : 1.0;
    const finalDamage = damage * bannerMult;

    if (hit.actorId !== undefined && hit.hitGroup !== undefined) {
      const dmgRes = this.physics.applyActorDamage(
        hit.actorId,
        finalDamage,
        hit.hitGroup,
        armorRatio,
        hit.point,
        dir,
        impulseMag,
      );
      this.renderer.spawnImpactEffect(hit.point, hit.normal, 'blood');
      this.audio.playImpact(hit.point, 'blood', impulseMag);
      this.callbacks.onHitMarker?.(true, dmgRes.killed);
      if (dmgRes.killed) {
        this.callbacks.onActorKilled?.(hit.actorId, hit.hitGroup, weaponId);
      }
      return;
    }

    if (hit.kind === 'rigidBody' && hit.body) {
      const res = this.physics.applyPointImpulse(hit.body, hit.point, dir, impulseMag, finalDamage);
      const mat = res.bled ? 'blood' : hit.body.kind === 'weapon' ? 'weapon' : 'prop';
      this.renderer.spawnImpactEffect(hit.point, hit.normal, mat);
      this.audio.playImpact(hit.point, mat, impulseMag, hit.body.vel);
      this.callbacks.onHitMarker?.(res.bled, res.destroyed);
      return;
    }

    this.renderer.spawnImpactEffect(hit.point, hit.normal, 'world');
    this.audio.playImpact(hit.point, 'world', impulseMag * 0.45);
  }

  // ---------------------------------------------------------------------------
  // Melee (Knife & Highland Claymore with 3x Backstab)
  // ---------------------------------------------------------------------------

  private performMeleeAttack(nowSec: number, heavy: boolean): void {
    const id = this.meleeWeaponId;
    const spec = getWeaponSpec(id);
    const isClaymore = id === 'broadsword';

    const cooldown = isClaymore ? (heavy ? 0.88 : 0.62) : heavy ? 0.72 : 0.36;
    this.nextPrimaryAt = nowSec + cooldown;
    this.nextSecondaryAt = nowSec + cooldown;

    this.viewmodel.triggerKnifeAttack(heavy);
    this.audio.playKnifeSwing(heavy || isClaymore);

    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const reach = isClaymore ? spec.range : heavy ? 68 : 74;
    const baseDamage = isClaymore ? (heavy ? 95 : 65) : heavy ? 65 : 25;
    const bannerMult = nowSec < this.bannerBuffEndSec ? 1.35 : 1.0;
    const impulse = isClaymore ? (heavy ? 26000 : 19500) : heavy ? 17500 : 8800;

    const actorHit = this.physics.traceRayWithActors(eye, forward, reach, 0);
    if (actorHit.hit && actorHit.actorId !== undefined && actorHit.hitGroup !== undefined) {
      const victimYaw =
        this.abi.f32[ACTOR_F32_BASE_INDEX + actorHit.actorId * ACTOR_F32_STRIDE + ActorF32.YAW];
      const vFwdX = Math.cos(victimYaw);
      const vFwdY = Math.sin(victimYaw);
      const aLen = Math.hypot(forward.x, forward.y) || 1;
      const backstabDot = (forward.x / aLen) * vFwdX + (forward.y / aLen) * vFwdY;
      const backstabMult = backstabDot > 0.45 ? 3.0 : 1.0;

      const dmgRes = this.physics.applyActorDamage(
        actorHit.actorId,
        baseDamage * backstabMult * bannerMult,
        actorHit.hitGroup,
        spec.armorRatio,
        actorHit.point,
        forward,
        impulse,
      );
      this.renderer.spawnImpactEffect(actorHit.point, actorHit.normal, 'blood');
      this.audio.playImpact(actorHit.point, 'blood', impulse);
      this.callbacks.onHitMarker?.(true, dmgRes.killed);
      if (backstabMult > 1 && !dmgRes.killed) {
        this.callbacks.onToast?.('BACKSTAB! (3x DAMAGE)', 'rgba(239, 68, 68, 0.9)');
      }
      if (dmgRes.killed) {
        this.callbacks.onActorKilled?.(actorHit.actorId, actorHit.hitGroup, id);
      }
      return;
    }

    const hit = this.physics.traceMelee(eye, forward, reach);
    if (!hit.hit) return;

    if (hit.kind === 'rigidBody' && hit.body) {
      const res = this.physics.applyPointImpulse(
        hit.body,
        hit.point,
        forward,
        impulse,
        baseDamage * bannerMult,
      );
      const mat = res.bled ? 'blood' : hit.body.kind === 'weapon' ? 'weapon' : 'prop';
      this.renderer.spawnImpactEffect(hit.point, hit.normal, mat);
      this.audio.playImpact(hit.point, mat, impulse, hit.body.vel);
      this.callbacks.onHitMarker?.(res.bled, res.destroyed);
    } else {
      this.renderer.spawnImpactEffect(hit.point, hit.normal, 'world');
      this.audio.playImpact(hit.point, 'world', impulse * 0.5);
    }
  }

  // ---------------------------------------------------------------------------
  // HE Grenade (Default 1 unless bought)
  // ---------------------------------------------------------------------------

  private throwGrenade(nowSec: number, underhand: boolean): void {
    if (this.reloadingSlot !== null || this.medievalMode) return;
    if (this.grenade.count <= 0) {
      this.audio.playDryFire();
      this.nextPrimaryAt = nowSec + 0.25;
      this.nextSecondaryAt = nowSec + 0.25;
      if (!this.matchActive) {
        this.tryReload(nowSec);
      } else {
        this.callbacks.onToast?.(
          'OUT OF HE GRENADES — BUY IN [B] -> [6]',
          'rgba(249, 115, 22, 0.85)',
        );
      }
      return;
    }

    this.grenade.count -= 1;
    this.viewmodel.setGrenadeCount(this.grenade.count);
    this.viewmodel.triggerGrenadeThrow(underhand);
    const cooldown = 0.72;
    this.nextPrimaryAt = nowSec + cooldown;
    this.nextSecondaryAt = nowSec + cooldown;

    const vf = this.abi.f32;
    const eye = this.physics.getPlayerEyePosition();
    const { forward, right, up } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);

    const desiredDist = 30;
    const wallCheck = this.physics.traceRay(eye, forward, desiredDist);
    const safeDist = wallCheck.hit ? Math.max(8, wallCheck.distance - 8) : desiredDist;

    const spawnPos: Vec3 = {
      x: f32(eye.x + forward.x * safeDist + right.x * 5),
      y: f32(eye.y + forward.y * safeDist + right.y * 5),
      z: f32(eye.z + forward.z * safeDist - up.z * 4),
    };

    const throwSpeed = underhand ? 360 : 760;
    const upBoost = underhand ? 110 : 155;
    const velInherit = underhand ? 0.35 : 0.55;

    const vel: Vec3 = {
      x: f32(vf[F32.VEL_X] * velInherit + forward.x * throwSpeed),
      y: f32(vf[F32.VEL_Y] * velInherit + forward.y * throwSpeed),
      z: f32(vf[F32.VEL_Z] * velInherit + forward.z * throwSpeed + upBoost),
    };

    const spinRate = underhand ? 5.0 : 9.5;
    const angVel: Vec3 = {
      x: f32(right.x * spinRate + (Math.random() - 0.5) * 2.5),
      y: f32(right.y * spinRate + (Math.random() - 0.5) * 2.5),
      z: f32((Math.random() - 0.5) * 5.0),
    };

    const fuseSec = 1.8;
    this.physics.spawnGrenade(`he_grenade_${++this.grenadeCounter}`, spawnPos, vel, fuseSec, {
      angVel,
      maxDamage: 85000,
      radius: 560,
      pushScale: 1.25,
      applyPlayerHpDamage: true,
    });

    this.audio.playKnifeSwing(!underhand);
    this.input.applyRecoilKick(underhand ? 0.008 : 0.016, 0);

    const modeLabel = underhand ? 'LOBBED' : 'THROWN';
    const remNote =
      this.grenade.count > 0
        ? `${this.grenade.count} LEFT`
        : this.matchActive
          ? 'EMPTY — BUY MORE VIA [B] -> [6]'
          : 'EMPTY — PRESS R TO RESTOCK';
    this.callbacks.onToast?.(
      `HE GRENADE ${modeLabel} (${fuseSec.toFixed(1)}s FUSE)  •  ${remNote}`,
      'rgba(249, 115, 22, 0.85)',
    );
  }

  // ---------------------------------------------------------------------------
  // Slot 6: Terrorist C4 Explosive (Planting, Countdown & CT Defusal)
  // ---------------------------------------------------------------------------

  private tryStartC4Plant(nowSec: number): void {
    if (!this.c4Owned || this.c4Planted || this.medievalMode) return;
    if (this.mapType !== 'bomb') {
      this.callbacks.onToast?.(
        'C4 PLANTING IS ONLY AVAILABLE IN BOMB DEFUSAL MAPS',
        'rgba(245,158,11,0.85)',
      );
      return;
    }

    const site = this.getPlayerBombSite();
    if (this.bombTargets.length > 0 && !site) {
      this.callbacks.onToast?.(
        'YOU MUST BE INSIDE BOMBSITE A OR B TO PLANT C4',
        'rgba(239,68,68,0.88)',
      );
      return;
    }

    const grounded = (this.abi.i32[I32.FLAGS] & FL_ONGROUND) !== 0;
    const vf = this.abi.f32;
    const spd = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    if (!grounded || spd > 140) {
      this.callbacks.onToast?.('STAND STILL ON GROUND TO PLANT C4', 'rgba(239,68,68,0.85)');
      return;
    }
    this.c4Planting = true;
    this.c4ActivePlantSite = site;
    this.c4PlantStartSec = nowSec;
    this.c4PlantProgress = 0;
    this.audio.playC4Beep(false);
  }

  private updateC4Planting(nowSec: number): void {
    const grounded = (this.abi.i32[I32.FLAGS] & FL_ONGROUND) !== 0;
    const vf = this.abi.f32;
    const spd = Math.hypot(vf[F32.VEL_X], vf[F32.VEL_Y]);
    const site = this.getPlayerBombSite();

    if (this.bombTargets.length > 0 && !site) {
      this.c4Planting = false;
      this.c4ActivePlantSite = null;
      this.c4PlantProgress = 0;
      this.viewmodel.setC4PlantProgress(0);
      this.callbacks.onToast?.('LEFT BOMBSITE — C4 PLANT INTERRUPTED', 'rgba(245,158,11,0.85)');
      return;
    }

    if (!grounded || spd > 155) {
      this.c4Planting = false;
      this.c4ActivePlantSite = null;
      this.c4PlantProgress = 0;
      this.viewmodel.setC4PlantProgress(0);
      this.callbacks.onToast?.('C4 PLANT INTERRUPTED', 'rgba(245,158,11,0.85)');
      return;
    }

    const plantDuration = this.c4ActivePlantSite?.plantTimeSec ?? C4_PLANT_DURATION_SEC;
    const prevStep = Math.floor(this.c4PlantProgress * 6);
    this.c4PlantProgress = Math.min(1, (nowSec - this.c4PlantStartSec) / Math.max(0.5, plantDuration));
    this.viewmodel.setC4PlantProgress(this.c4PlantProgress);
    const curStep = Math.floor(this.c4PlantProgress * 6);
    if (curStep > prevStep && curStep < 6) {
      this.audio.playC4Beep(false);
    }

    if (this.c4PlantProgress >= 1) {
      const plantedSite = (site ?? this.c4ActivePlantSite)?.site ?? null;
      this.c4Planting = false;
      this.c4ActivePlantSite = null;
      this.c4PlantProgress = 0;
      this.c4Owned = false;
      this.viewmodel.setC4Owned(false);
      this.viewmodel.setC4PlantProgress(0);

      const footZ = vf[F32.POS_Z] - this.physics.getHullHalfZ() + 4;
      this.c4WorldPos = { x: f32(vf[F32.POS_X]), y: f32(vf[F32.POS_Y]), z: f32(footZ) };
      this.c4Planted = true;
      this.c4PlantedSite = plantedSite;
      this.c4DetonateAtSec = nowSec + C4_FUSE_DURATION_SEC;
      this.c4NextBeepAtSec = nowSec + 1.0;

      const c4Body = createBoxRigidBody('planted_c4', this.c4WorldPos, { x: 8, y: 6, z: 3 }, 500, {
        kind: 'prop',
        restitution: 0.05,
        surfaceFriction: 4.0,
      });
      this.physics.addRigidBody(c4Body);

      this.audio.playC4Beep(true);
      this.callbacks.onC4Planted?.({ ...this.c4WorldPos }, plantedSite);
      const siteTag = plantedSite ? ` AT SITE ${plantedSite}` : '';
      this.callbacks.onToast?.(
        `THE BOMB HAS BEEN PLANTED${siteTag}! (${C4_FUSE_DURATION_SEC}s TIMER)`,
        'rgba(239, 68, 68, 0.95)',
      );

      if (this.primary.owned) this.selectSlot(1, true);
      else if (this.secondary.owned) this.selectSlot(2, true);
      else this.selectSlot(3, true);
    }
  }

  private updatePlantedC4(nowSec: number): void {
    const remaining = this.c4DetonateAtSec - nowSec;

    if (remaining <= 0) {
      const blastPos = { ...this.c4WorldPos };
      this.clearPlantedC4();
      this.physics.applyExplosionImpulse(blastPos, 150000, 1100, 1.4, 'c4_detonation', true, 0);
      this.callbacks.onC4Detonated?.(blastPos);
      return;
    }

    if (nowSec >= this.c4NextBeepAtSec) {
      const interval = Math.max(0.14, Math.min(1.0, remaining / 32));
      this.c4NextBeepAtSec = nowSec + interval;
      this.audio.playC4Beep(remaining < 8);
    }

    if (this.currentTeam === TeamId.CT && !this.physics.getVitals().dead) {
      const vf = this.abi.f32;
      const dist = Math.hypot(
        vf[F32.POS_X] - this.c4WorldPos.x,
        vf[F32.POS_Y] - this.c4WorldPos.y,
        vf[F32.POS_Z] - this.c4WorldPos.z,
      );
      if (this.input.keys.use && dist <= 115) {
        const hasKit = Boolean(this.callbacks.hasDefuseKit?.());
        const defuseDur = hasKit ? C4_DEFUSE_WITH_KIT_SEC : C4_DEFUSE_NO_KIT_SEC;
        if (!this.c4Defusing) {
          this.c4Defusing = true;
          this.c4DefuseStartSec = nowSec;
          this.audio.playWeaponSwitch();
          this.callbacks.onToast?.(
            `DEFUSING C4 (${defuseDur}s${hasKit ? ' — KIT' : ''}) — HOLD [E]`,
            'rgba(56, 189, 248, 0.92)',
          );
        }
        this.c4DefuseProgress = Math.min(1, (nowSec - this.c4DefuseStartSec) / defuseDur);
        if (this.c4DefuseProgress >= 1) {
          this.clearPlantedC4();
          this.audio.playFinishChime();
          this.callbacks.onC4Defused?.();
        }
      } else {
        this.c4Defusing = false;
        this.c4DefuseProgress = 0;
      }
    }
  }

  public clearPlantedC4(): void {
    this.c4Planted = false;
    this.c4PlantedSite = null;
    this.c4Planting = false;
    this.c4ActivePlantSite = null;
    this.c4PlantProgress = 0;
    this.c4Defusing = false;
    this.c4DefuseProgress = 0;
    this.physics.removeRigidBody('planted_c4');
  }

  // ---------------------------------------------------------------------------
  // TF2-Style Medieval Gear: Huntsman Longbow, Heater Shield, Warlord Banner
  // ---------------------------------------------------------------------------

  private startBowDraw(nowSec: number): void {
    if (this.reloadingSlot !== null) return;
    if (this.primary.clip <= 0) {
      if (this.primary.reserve > 0) {
        this.tryReload(nowSec);
      } else {
        this.audio.playDryFire();
        this.callbacks.onToast?.('OUT OF ARROWS — SWITCH TO CLAYMORE [3]', 'rgba(245,158,11,0.85)');
      }
      return;
    }
    this.bowDrawing = true;
    this.bowDrawStartSec = nowSec;
    this.bowCharge = 0.08;
    this.viewmodel.setBowCharge(this.bowCharge);
    this.audio.playWeaponSwitch();
  }

  private releaseBowArrow(nowSec: number): void {
    this.bowDrawing = false;
    const charge = Math.max(0.25, this.bowCharge);
    this.bowCharge = 0;
    this.viewmodel.setBowCharge(0);

    if (this.primary.clip <= 0) return;
    this.primary.clip -= 1;
    const spec = getWeaponSpec('longbow');

    const damage = Math.round(45 + charge * (spec.damage - 45));
    const spread = 0.002 + (1 - charge) * 0.014;
    const impulse = Math.round(spec.impulse * (0.55 + charge * 0.6));

    this.audio.playBowRelease(charge);
    this.viewmodel.triggerFire('longbow', false);

    this.fireHitscanRay(
      spec.range,
      spread,
      damage,
      spec.armorRatio,
      impulse,
      spec.tracerColor,
      spec.soundRadius,
      'longbow',
    );

    // Apply recoil kick AFTER tracing the arrow ray
    this.input.applyRecoilKick(0.014 * charge, 0);

    this.nextPrimaryAt = nowSec + 0.55;
    if (this.primary.clip <= 0 && this.primary.reserve > 0) {
      this.tryReload(nowSec);
    }
  }

  private performShieldBash(nowSec: number): void {
    const spec = getWeaponSpec('shield');
    this.nextPrimaryAt = nowSec + spec.fireIntervalSec;
    this.viewmodel.triggerKnifeAttack(true);
    this.audio.playShieldCharge();

    const eye = this.physics.getPlayerEyePosition();
    const { forward } = computeAngleVectors(-this.input.viewPitch, this.input.viewYaw, 0);
    const bannerMult = nowSec < this.bannerBuffEndSec ? 1.35 : 1.0;

    const actorHit = this.physics.traceRayWithActors(eye, forward, spec.range, 0);
    if (actorHit.hit && actorHit.actorId !== undefined && actorHit.hitGroup !== undefined) {
      const dmgRes = this.physics.applyActorDamage(
        actorHit.actorId,
        spec.damage * bannerMult,
        actorHit.hitGroup,
        spec.armorRatio,
        actorHit.point,
        forward,
        spec.impulse,
      );
      this.renderer.spawnImpactEffect(actorHit.point, actorHit.normal, 'blood');
      this.audio.playImpact(actorHit.point, 'blood', spec.impulse);
      this.callbacks.onHitMarker?.(true, dmgRes.killed);
      if (dmgRes.killed) {
        this.callbacks.onActorKilled?.(actorHit.actorId, actorHit.hitGroup, 'shield');
      }
      return;
    }

    const hit = this.physics.traceMelee(eye, forward, spec.range);
    if (hit.hit && hit.kind === 'rigidBody' && hit.body) {
      const res = this.physics.applyPointImpulse(
        hit.body,
        hit.point,
        forward,
        spec.impulse,
        spec.damage,
      );
      this.renderer.spawnImpactEffect(hit.point, hit.normal, res.bled ? 'blood' : 'prop');
      this.audio.playImpact(hit.point, res.bled ? 'blood' : 'prop', spec.impulse, hit.body.vel);
      this.callbacks.onHitMarker?.(res.bled, res.destroyed);
    }
  }

  private startShieldCharge(nowSec: number): void {
    if (nowSec < this.shieldNextChargeAtSec) {
      const wait = (this.shieldNextChargeAtSec - nowSec).toFixed(1);
      this.callbacks.onToast?.(`SHIELD CHARGE RECHARGING (${wait}s)`, 'rgba(148,163,184,0.8)');
      return;
    }
    this.shieldChargeEndSec = nowSec + SHIELD_CHARGE_DURATION_SEC;
    this.shieldNextChargeAtSec = nowSec + SHIELD_CHARGE_COOLDOWN_SEC;
    this.shieldChargeSlammed = false;
    this.audio.playShieldCharge();
    this.viewmodel.triggerKnifeAttack(true);
    this.callbacks.onToast?.("CHARGIN' HEATER SHIELD!", 'rgba(56, 189, 248, 0.92)');
  }

  private updateShieldCharge(nowSec: number): void {
    const vf = this.abi.f32;
    const yaw = this.input.viewYaw;
    const fx = Math.cos(yaw);
    const fy = Math.sin(yaw);
    const chargeSpeed = 430;
    vf[F32.VEL_X] = f32(vf[F32.VEL_X] * 0.72 + fx * chargeSpeed * 0.28);
    vf[F32.VEL_Y] = f32(vf[F32.VEL_Y] * 0.72 + fy * chargeSpeed * 0.28);

    if (!this.shieldChargeSlammed) {
      const eye = this.physics.getPlayerEyePosition();
      const hit = this.physics.traceRayWithActors(eye, { x: fx, y: fy, z: 0 }, 56, 0);
      if (hit.hit && hit.actorId !== undefined && hit.hitGroup !== undefined) {
        this.shieldChargeSlammed = true;
        this.shieldChargeEndSec = nowSec;
        const dmgRes = this.physics.applyActorDamage(
          hit.actorId,
          85,
          hit.hitGroup,
          0.95,
          hit.point,
          { x: fx, y: fy, z: 0.25 },
          36000,
        );
        this.renderer.spawnImpactEffect(hit.point, hit.normal, 'blood');
        this.audio.playImpact(hit.point, 'blood', 36000);
        this.callbacks.onHitMarker?.(true, dmgRes.killed);
        this.callbacks.onToast?.('SHIELD CHARGE IMPACT! (85 DMG)', 'rgba(56,189,248,0.95)');
        if (dmgRes.killed) {
          this.callbacks.onActorKilled?.(hit.actorId, hit.hitGroup, 'shield');
        }
      }
    }
  }

  private activateWarBanner(nowSec: number): void {
    if (nowSec < this.bannerNextReadyAtSec) {
      const wait = (this.bannerNextReadyAtSec - nowSec).toFixed(1);
      this.callbacks.onToast?.(`WAR BANNER COOLDOWN (${wait}s)`, 'rgba(148,163,184,0.8)');
      return;
    }
    this.bannerBuffEndSec = nowSec + BANNER_BUFF_DURATION_SEC;
    this.bannerNextReadyAtSec = nowSec + BANNER_COOLDOWN_SEC;
    this.viewmodel.setBannerActive(true);
    this.viewmodel.triggerDeploy();
    this.audio.playWarHorn();
    this.callbacks.onToast?.(
      'WARLORD RALLY BANNER! (+15% SPEED • +35% MINI-CRIT DAMAGE FOR 10s)',
      'rgba(245, 158, 11, 0.95)',
    );
  }

  // ---------------------------------------------------------------------------
  // Ground Pickup & Scope Helpers
  // ---------------------------------------------------------------------------

  private equipGroundWeapon(body: SourceRigidBody, allowSwap: boolean): boolean {
    const wd = body.weaponData;
    if (!wd) return false;
    const targetSlot = wd.slot;
    const wId =
      (wd as { weaponId?: WeaponId }).weaponId ?? (targetSlot === 1 ? 'scout' : 'usp');
    const spec = getWeaponSpec(wId);
    const gun = targetSlot === 1 ? this.primary : this.secondary;

    if (gun.owned) {
      if (!allowSwap) return false;
      const prevActive = this.activeSlot;
      this.activeSlot = targetSlot;
      this.dropActiveWeapon(true);
      this.activeSlot = prevActive;
    }

    const removed = this.physics.removeRigidBody(body.id);
    if (!removed) return false;

    gun.weaponId = wId;
    gun.owned = true;
    gun.clip = wd.clipAmmo;
    gun.clipMax = spec.clipMax;
    gun.reserve = wd.reserveAmmo;
    gun.silenced = spec.hasSilencer ? (wd.silenced ?? true) : false;
    gun.burstMode = false;

    if (wId === 'usp') this.viewmodel.setUspSilenced(Boolean(gun.silenced));
    if (wId === 'm4a1') this.viewmodel.setM4Silenced(Boolean(gun.silenced));

    this.audio.playWeaponPickup();
    this.selectSlot(targetSlot, true);
    this.callbacks.onToast?.(
      `EQUIPPED ${spec.name.toUpperCase()} (${gun.clip}/${gun.reserve})`,
      'rgba(52,211,153,0.85)',
    );
    return true;
  }

  private setScopeZoom(level: 0 | 1 | 2): void {
    this.scopeZoom = level;
    this.renderer.setScopeZoom(level);
    this.viewmodel.setScoped(level > 0);
    this.input.sensitivityScale = level === 2 ? 0.25 : level === 1 ? 0.48 : 1.0;
  }

  private cancelReload(): void {
    this.reloadingSlot = null;
    this.reloadEndsAt = 0;
  }
}
