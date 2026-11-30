// src/render/ViewmodelRig.ts
import * as THREE from 'three';
import { WeaponId } from '../gameplay/WeaponCatalog';

export type ViewmodelModelKey = WeaponId | 'gravgun';

export class ViewmodelRig {
  public readonly root = new THREE.Group();

  private readonly models = new Map<ViewmodelModelKey, THREE.Group>();
  private readonly flashes = new Map<ViewmodelModelKey, THREE.Mesh>();

  // Animated sub-parts
  private readonly uspSlide: THREE.Mesh;
  private readonly uspSuppressor: THREE.Mesh;
  private readonly m4Suppressor: THREE.Mesh;
  private readonly scoutBoltHandle: THREE.Group;
  private readonly awpBoltHandle: THREE.Group;
  private readonly gravCore: THREE.Mesh;
  private readonly gravProngs: THREE.Group;
  private readonly grenadeBodyGroup = new THREE.Group();
  private readonly grenadePinRing: THREE.Mesh;
  private readonly grenadeSpoon: THREE.Mesh;
  private readonly c4Led: THREE.Mesh;
  private readonly bowArrowGroup: THREE.Group;
  private readonly bannerCloth: THREE.Mesh;

  private activeModel: ViewmodelModelKey = 'scout';
  private activeSlot = 1;
  private scoped = false;
  private grenadeCount = 1;
  private c4Owned = false;
  private gravHolding = false;
  private bowCharge = 0; // 0..1
  private bannerActive = false;

  private bobPhase = 0;
  private deployTimer = 0;
  private recoilKick = 0;
  private recoilPitch = 0;
  private flashTimer = 0;
  private boltCycleTimer = 0;
  private slideBlowbackTimer = 0;
  private reloadTimer = 0;
  private reloadDuration = 1.1;

  private meleeAnimTimer = 0;
  private meleeAnimDuration = 0.24;
  private meleeHeavy = false;

  private grenadeAnimTimer = 0;
  private grenadeAnimDuration = 0.62;
  private grenadeUnderhand = false;

  private c4PlantProgress = 0; // 0..1

  constructor() {
    // Shared authentic PBR materials
    const gunmetal = new THREE.MeshStandardMaterial({
      color: 0x2a3340,
      roughness: 0.36,
      metalness: 0.78,
    });
    const darkSteel = new THREE.MeshStandardMaterial({
      color: 0x1b212b,
      roughness: 0.42,
      metalness: 0.84,
    });
    const darkPolymer = new THREE.MeshStandardMaterial({
      color: 0x161b22,
      roughness: 0.8,
      metalness: 0.14,
    });
    const oliveStock = new THREE.MeshStandardMaterial({
      color: 0x3b4a36,
      roughness: 0.66,
      metalness: 0.12,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x6b3e21,
      roughness: 0.62,
      metalness: 0.08,
    });
    const chromeSteel = new THREE.MeshStandardMaterial({
      color: 0xdbe3ec,
      roughness: 0.2,
      metalness: 0.94,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a13c,
      roughness: 0.3,
      metalness: 0.85,
    });
    const grenadeOlive = new THREE.MeshStandardMaterial({
      color: 0x3f4f2f,
      roughness: 0.56,
      metalness: 0.34,
    });
    const orangeAccent = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.55,
      roughness: 0.32,
      metalness: 0.2,
    });
    const c4Tan = new THREE.MeshStandardMaterial({
      color: 0xb7a98c,
      roughness: 0.78,
      metalness: 0.05,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.5,
      roughness: 0.1,
      metalness: 0.85,
    });
    const gravGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.3,
    });
    const c4LedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const crimsonCloth = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const shieldBlue = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.5,
      metalness: 0.35,
    });
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });

    const registerModel = (
      key: ViewmodelModelKey,
      group: THREE.Group,
      pos: [number, number, number],
      rot: [number, number, number] = [0, 0, 0],
    ) => {
      group.position.set(pos[0], pos[1], pos[2]);
      group.rotation.set(rot[0], rot[1], rot[2]);
      group.visible = false;
      this.models.set(key, group);
      this.root.add(group);
    };

    const addFlash = (key: ViewmodelModelKey, parent: THREE.Group, pos: [number, number, number], r: number) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), flashMat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.visible = false;
      parent.add(m);
      this.flashes.set(key, m);
      return m;
    };

    // =========================================================================
    // 1. REVISED STEYR SCOUT .308 (Fluted barrel, rail, dual turrets, cheekpad)
    // =========================================================================
    const scout = new THREE.Group();
    const sStock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.078, 0.64), oliveStock);
    sStock.position.set(0, -0.022, 0.07);
    scout.add(sStock);

    const sCheek = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.028, 0.2), darkPolymer);
    sCheek.position.set(0, 0.022, 0.26);
    scout.add(sCheek);

    const sGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.11, 0.075), darkPolymer);
    sGrip.position.set(0, -0.075, 0.16);
    sGrip.rotation.x = 0.28;
    scout.add(sGrip);

    const sMag = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.058, 0.09), darkPolymer);
    sMag.position.set(0, -0.068, -0.01);
    scout.add(sMag);

    const sRecv = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.05, 0.36), gunmetal);
    sRecv.position.set(0, 0.032, -0.02);
    scout.add(sRecv);

    const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.42), darkSteel);
    sRail.position.set(0, 0.061, -0.14);
    scout.add(sRail);

    const sBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.018, 0.66, 14), darkSteel);
    sBarrel.rotation.x = Math.PI * 0.5;
    sBarrel.position.set(0, 0.036, -0.48);
    scout.add(sBarrel);

    const sMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.05, 12), gunmetal);
    sMuzzle.rotation.x = Math.PI * 0.5;
    sMuzzle.position.set(0, 0.036, -0.82);
    scout.add(sMuzzle);

    // Scope rings + tube + turrets + lens
    for (const zOff of [-0.14, 0.03]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.022, 12), darkSteel);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(0, 0.095, zOff);
      scout.add(ring);
    }
    const sScopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.34, 14), darkPolymer);
    sScopeTube.rotation.x = Math.PI * 0.5;
    sScopeTube.position.set(0, 0.095, -0.05);
    scout.add(sScopeTube);

    const sScopeBell = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.022, 0.085, 14), darkPolymer);
    sScopeBell.rotation.x = Math.PI * 0.5;
    sScopeBell.position.set(0, 0.095, -0.24);
    scout.add(sScopeBell);

    const sTurretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.024, 10), gunmetal);
    sTurretTop.position.set(0, 0.12, -0.06);
    scout.add(sTurretTop);

    const sLens = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.008, 14), lensMat);
    sLens.rotation.x = Math.PI * 0.5;
    sLens.position.set(0, 0.095, 0.122);
    scout.add(sLens);

    this.scoutBoltHandle = new THREE.Group();
    const sBoltStem = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.012, 0.014), chromeSteel);
    const sBoltKnob = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), darkPolymer);
    sBoltKnob.position.set(0.024, -0.006, 0);
    this.scoutBoltHandle.add(sBoltStem, sBoltKnob);
    this.scoutBoltHandle.position.set(0.04, 0.042, 0.075);
    scout.add(this.scoutBoltHandle);

    addFlash('scout', scout, [0, 0.036, -0.86], 0.078);
    registerModel('scout', scout, [0.24, -0.22, -0.42]);

    // =========================================================================
    // 2. REVISED USP .45 TACTICAL (Reciprocating slide, sights, trigger guard)
    // =========================================================================
    const usp = new THREE.Group();
    this.uspSlide = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.044, 0.255), gunmetal);
    this.uspSlide.position.set(0, 0.034, -0.055);
    usp.add(this.uspSlide);

    // Iron sights & ejection port on slide
    const uspRearSight = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.016), darkSteel);
    uspRearSight.position.set(0, 0.026, 0.11);
    this.uspSlide.add(uspRearSight);
    const uspFrontSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.013, 0.016), orangeAccent);
    uspFrontSight.position.set(0, 0.026, -0.115);
    this.uspSlide.add(uspFrontSight);
    const uspPort = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.02, 0.052), chromeSteel);
    uspPort.position.set(0.022, 0.006, -0.01);
    this.uspSlide.add(uspPort);

    const uspFrame = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.24), darkPolymer);
    uspFrame.position.set(0, -0.002, -0.045);
    usp.add(uspFrame);

    const uspGuard = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.034, 0.068), darkPolymer);
    uspGuard.position.set(0, -0.032, -0.025);
    usp.add(uspGuard);

    const uspGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.135, 0.066), darkPolymer);
    uspGrip.position.set(0, -0.072, 0.046);
    uspGrip.rotation.x = 0.22;
    usp.add(uspGrip);

    const uspMagBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.018, 0.07), darkSteel);
    uspMagBase.position.set(0, -0.142, 0.064);
    uspMagBase.rotation.x = 0.22;
    usp.add(uspMagBase);

    const uspBarrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.035, 10), chromeSteel);
    uspBarrelTip.rotation.x = Math.PI * 0.5;
    uspBarrelTip.position.set(0, 0.034, -0.195);
    usp.add(uspBarrelTip);

    this.uspSuppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.225, 14), darkSteel);
    this.uspSuppressor.rotation.x = Math.PI * 0.5;
    this.uspSuppressor.position.set(0, 0.034, -0.31);
    usp.add(this.uspSuppressor);

    addFlash('usp', usp, [0, 0.034, -0.44], 0.05);
    registerModel('usp', usp, [0.21, -0.19, -0.36]);

    // =========================================================================
    // 3. REVISED COMBAT KNIFE (Fuller, guard, ribbed grip, pommel, clip-point)
    // =========================================================================
    const knife = new THREE.Group();
    const kHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.155, 12), darkPolymer);
    kHandle.rotation.x = Math.PI * 0.38;
    kHandle.position.set(0, -0.042, 0.042);
    knife.add(kHandle);

    for (let i = 0; i < 4; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.003, 6, 12), gunmetal);
      rib.rotation.x = Math.PI * 0.38;
      rib.position.set(0, -0.068 + i * 0.019, 0.072 - i * 0.022);
      knife.add(rib);
    }

    const kPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.018, 0.022, 10), brassMat);
    kPommel.rotation.x = Math.PI * 0.38;
    kPommel.position.set(0, -0.088, 0.11);
    knife.add(kPommel);

    const kGuard = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.016, 0.024), brassMat);
    kGuard.position.set(0, 0.012, -0.014);
    knife.add(kGuard);

    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.038, 0.24), chromeSteel);
    kBlade.position.set(0, 0.038, -0.14);
    kBlade.rotation.x = -0.14;
    knife.add(kBlade);

    const kFuller = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.01, 0.16), darkSteel);
    kFuller.position.set(0, 0.044, -0.125);
    kFuller.rotation.x = -0.14;
    knife.add(kFuller);

    const kTip = new THREE.Mesh(new THREE.ConeGeometry(0.021, 0.075, 4), chromeSteel);
    kTip.rotation.x = -Math.PI * 0.5 - 0.14;
    kTip.rotation.z = Math.PI * 0.25;
    kTip.scale.set(0.28, 1, 1);
    kTip.position.set(0, 0.06, -0.295);
    knife.add(kTip);

    registerModel('knife', knife, [0.23, -0.2, -0.34], [0.14, 0.24, -0.18]);

    // =========================================================================
    // 4. NEW GRAVITY GUN (Slot 4: Zero-Point Energy Field Manipulator)
    // =========================================================================
    const grav = new THREE.Group();
    const gChassis = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.105, 0.38), gunmetal);
    gChassis.position.set(0, -0.01, -0.06);
    grav.add(gChassis);

    const gTopRail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.035, 0.28), orangeAccent);
    gTopRail.position.set(0, 0.056, -0.08);
    grav.add(gTopRail);

    const gCage = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.15, 14, 1, true), darkSteel);
    gCage.rotation.x = Math.PI * 0.5;
    gCage.position.set(0, 0.0, -0.31);
    grav.add(gCage);

    this.gravCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.044, 1), gravGlowMat);
    this.gravCore.position.set(0, 0.0, -0.32);
    grav.add(this.gravCore);

    this.gravProngs = new THREE.Group();
    this.gravProngs.position.set(0, 0.0, -0.36);
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const prongPivot = new THREE.Group();
      prongPivot.rotation.z = ang;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.024, 0.18), darkSteel);
      arm.position.set(0, 0.072, -0.07);
      arm.rotation.x = -0.24;
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.08), orangeAccent);
      claw.position.set(0, 0.064, -0.17);
      claw.rotation.x = 0.42;
      prongPivot.add(arm, claw);
      this.gravProngs.add(prongPivot);
    }
    grav.add(this.gravProngs);
    registerModel('gravgun', grav, [0.25, -0.23, -0.4]);

    // =========================================================================
    // 5. HE GRENADE (Slot 5 — Preserved high-detail benchmark)
    // =========================================================================
    const grenade = new THREE.Group();
    const grenadeHull = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), grenadeOlive);
    grenadeHull.scale.set(1.0, 1.24, 1.0);
    this.grenadeBodyGroup.add(grenadeHull);

    const grenadeBand = new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.0055, 8, 18), orangeAccent);
    grenadeBand.rotation.x = Math.PI * 0.5;
    grenadeBand.position.y = 0.008;
    this.grenadeBodyGroup.add(grenadeBand);

    const fuseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.021, 0.032, 10), gunmetal);
    fuseCollar.position.set(0, 0.074, 0);
    this.grenadeBodyGroup.add(fuseCollar);

    const fuseHead = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.02, 0.026), chromeSteel);
    fuseHead.position.set(0.004, 0.095, 0);
    this.grenadeBodyGroup.add(fuseHead);

    this.grenadeSpoon = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.095, 0.02), gunmetal);
    this.grenadeSpoon.position.set(0.044, 0.045, 0);
    this.grenadeSpoon.rotation.z = -0.22;
    this.grenadeBodyGroup.add(this.grenadeSpoon);

    this.grenadePinRing = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0026, 8, 16), chromeSteel);
    this.grenadePinRing.position.set(-0.028, 0.092, 0.008);
    this.grenadePinRing.rotation.y = 0.35;
    this.grenadeBodyGroup.add(this.grenadePinRing);

    grenade.add(this.grenadeBodyGroup);
    registerModel('hegrenade', grenade, [0.22, -0.19, -0.34], [0.12, -0.28, 0.14]);

    // =========================================================================
    // 6. C4 EXPLOSIVE (Slot 6 — Terrorists)
    // =========================================================================
    const c4 = new THREE.Group();
    const c4Block = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.058, 0.21), c4Tan);
    c4.add(c4Block);

    for (const zOff of [-0.055, 0.055]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.166, 0.064, 0.022), darkPolymer);
      strap.position.set(0, 0, zOff);
      c4.add(strap);
    }
    const c4Module = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.02, 0.115), darkSteel);
    c4Module.position.set(0, 0.035, 0.01);
    c4.add(c4Module);

    const c4Screen = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.006, 0.028), lensMat);
    c4Screen.position.set(0, 0.046, -0.026);
    c4.add(c4Screen);

    this.c4Led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), c4LedMat);
    this.c4Led.position.set(0.032, 0.048, -0.026);
    c4.add(this.c4Led);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.012), chromeSteel);
        btn.position.set(-0.022 + c * 0.022, 0.047, 0.004 + r * 0.018);
        c4.add(btn);
      }
    }
    const c4Wire = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.004, 6, 12, Math.PI), orangeAccent);
    c4Wire.position.set(-0.05, 0.032, -0.075);
    c4.add(c4Wire);

    registerModel('c4', c4, [0.16, -0.21, -0.34], [0.46, -0.22, 0.1]);

    // =========================================================================
    // 7. AK-47 (Wood stock/handguard, curved banana mag, gas tube, front sight)
    // =========================================================================
    const ak = new THREE.Group();
    const akRecv = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.32), darkSteel);
    akRecv.position.set(0, 0.015, 0.02);
    ak.add(akRecv);

    const akStock = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.088, 0.28), woodMat);
    akStock.position.set(0, -0.015, 0.3);
    akStock.rotation.x = -0.14;
    ak.add(akStock);

    const akGrip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.11, 0.058), woodMat);
    akGrip.position.set(0, -0.068, 0.12);
    akGrip.rotation.x = 0.3;
    ak.add(akGrip);

    const akHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.058, 0.24), woodMat);
    akHandguard.position.set(0, 0.016, -0.25);
    ak.add(akHandguard);

    const akGasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 10), gunmetal);
    akGasTube.rotation.x = Math.PI * 0.5;
    akGasTube.position.set(0, 0.052, -0.28);
    ak.add(akGasTube);

    const akBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.42, 12), darkSteel);
    akBarrel.rotation.x = Math.PI * 0.5;
    akBarrel.position.set(0, 0.026, -0.52);
    ak.add(akBarrel);

    const akFrontPost = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.048, 0.022), darkSteel);
    akFrontPost.position.set(0, 0.056, -0.68);
    ak.add(akFrontPost);

    // Iconic curved banana magazine
    const akMagTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.12, 0.072), darkSteel);
    akMagTop.position.set(0, -0.072, -0.085);
    akMagTop.rotation.x = -0.18;
    ak.add(akMagTop);
    const akMagBot = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.12, 0.068), darkSteel);
    akMagBot.position.set(0, -0.175, -0.128);
    akMagBot.rotation.x = -0.46;
    ak.add(akMagBot);

    addFlash('ak47', ak, [0, 0.028, -0.76], 0.082);
    registerModel('ak47', ak, [0.24, -0.22, -0.44]);

    // =========================================================================
    // 8. M4A1 CARBINE (Quad rail, carry handle, STANAG mag, detachable suppressor)
    // =========================================================================
    const m4 = new THREE.Group();
    const m4Recv = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.072, 0.28), darkSteel);
    m4Recv.position.set(0, 0.016, 0.02);
    m4.add(m4Recv);

    const m4CarryTop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.22), darkSteel);
    m4CarryTop.position.set(0, 0.082, 0.02);
    m4.add(m4CarryTop);
    for (const zOff of [-0.075, 0.11]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.036, 0.026), darkSteel);
      pillar.position.set(0, 0.064, zOff);
      m4.add(pillar);
    }

    const m4StockTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 10), gunmetal);
    m4StockTube.rotation.x = Math.PI * 0.5;
    m4StockTube.position.set(0, 0.02, 0.27);
    m4.add(m4StockTube);

    const m4Butt = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.115, 0.12), darkPolymer);
    m4Butt.position.set(0, -0.01, 0.34);
    m4.add(m4Butt);

    const m4Grip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.056), darkPolymer);
    m4Grip.position.set(0, -0.068, 0.1);
    m4Grip.rotation.x = 0.28;
    m4.add(m4Grip);

    const m4Mag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.16, 0.07), gunmetal);
    m4Mag.position.set(0, -0.095, -0.055);
    m4Mag.rotation.x = -0.14;
    m4.add(m4Mag);

    const m4Rail = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.27, 8), darkPolymer);
    m4Rail.rotation.x = Math.PI * 0.5;
    m4Rail.position.set(0, 0.024, -0.25);
    m4.add(m4Rail);

    const m4Barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.28, 12), darkSteel);
    m4Barrel.rotation.x = Math.PI * 0.5;
    m4Barrel.position.set(0, 0.024, -0.5);
    m4.add(m4Barrel);

    const m4SightA = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.055, 0.032), darkSteel);
    m4SightA.position.set(0, 0.058, -0.42);
    m4.add(m4SightA);

    this.m4Suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 14), darkPolymer);
    this.m4Suppressor.rotation.x = Math.PI * 0.5;
    this.m4Suppressor.position.set(0, 0.024, -0.74);
    m4.add(this.m4Suppressor);

    addFlash('m4a1', m4, [0, 0.024, -0.88], 0.065);
    registerModel('m4a1', m4, [0.24, -0.22, -0.44]);

    // =========================================================================
    // 9. AWP MAGNUM SNIPER (Thumbhole olive chassis, brake, large scope)
    // =========================================================================
    const awp = new THREE.Group();
    const awpChassis = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.092, 0.72), oliveStock);
    awpChassis.position.set(0, -0.024, 0.06);
    awp.add(awpChassis);

    const awpRecv = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.056, 0.38), darkSteel);
    awpRecv.position.set(0, 0.036, -0.02);
    awp.add(awpRecv);

    const awpMag = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.092, 0.11), darkPolymer);
    awpMag.position.set(0, -0.095, -0.04);
    awp.add(awpMag);

    const awpBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.76, 14), darkSteel);
    awpBarrel.rotation.x = Math.PI * 0.5;
    awpBarrel.position.set(0, 0.038, -0.56);
    awp.add(awpBarrel);

    const awpBrake = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.034, 0.08), gunmetal);
    awpBrake.position.set(0, 0.038, -0.96);
    awp.add(awpBrake);

    const awpScope = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 16), darkPolymer);
    awpScope.rotation.x = Math.PI * 0.5;
    awpScope.position.set(0, 0.106, -0.06);
    awp.add(awpScope);

    const awpBell = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.11, 16), darkPolymer);
    awpBell.rotation.x = Math.PI * 0.5;
    awpBell.position.set(0, 0.106, -0.29);
    awp.add(awpBell);

    const awpLens = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.008, 14), lensMat);
    awpLens.rotation.x = Math.PI * 0.5;
    awpLens.position.set(0, 0.106, 0.152);
    awp.add(awpLens);

    this.awpBoltHandle = new THREE.Group();
    const awpBoltBar = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.016), chromeSteel);
    const awpBoltBall = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), darkPolymer);
    awpBoltBall.position.set(0.028, -0.008, 0);
    this.awpBoltHandle.add(awpBoltBar, awpBoltBall);
    this.awpBoltHandle.position.set(0.046, 0.046, 0.08);
    awp.add(this.awpBoltHandle);

    addFlash('awp', awp, [0, 0.038, -1.02], 0.11);
    registerModel('awp', awp, [0.25, -0.23, -0.44]);

    // =========================================================================
    // 10. FAMAS (Bullpup carry-handle profile)
    // =========================================================================
    const famas = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.088, 0.56), darkPolymer);
    fBody.position.set(0, -0.008, 0.02);
    famas.add(fBody);
    const fHandle = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.022, 0.44), darkPolymer);
    fHandle.position.set(0, 0.082, -0.02);
    famas.add(fHandle);
    for (const zOff of [-0.21, 0.18]) {
      const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.048, 0.032), darkPolymer);
      fPost.position.set(0, 0.055, zOff);
      famas.add(fPost);
    }
    const fBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.28, 12), darkSteel);
    fBarrel.rotation.x = Math.PI * 0.5;
    fBarrel.position.set(0, 0.014, -0.39);
    famas.add(fBarrel);
    const fMag = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.14, 0.068), gunmetal);
    fMag.position.set(0, -0.1, 0.18);
    famas.add(fMag);
    addFlash('famas', famas, [0, 0.014, -0.56], 0.07);
    registerModel('famas', famas, [0.24, -0.22, -0.42]);

    // =========================================================================
    // 11. GLOCK-18 & DESERT EAGLE .50 AE
    // =========================================================================
    const glock = new THREE.Group();
    const glSlide = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.04, 0.23), darkSteel);
    glSlide.position.set(0, 0.03, -0.045);
    glock.add(glSlide);
    const glFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.028, 0.22), darkPolymer);
    glFrame.position.set(0, -0.002, -0.04);
    glock.add(glFrame);
    const glGrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.128, 0.064), darkPolymer);
    glGrip.position.set(0, -0.068, 0.045);
    glGrip.rotation.x = 0.26;
    glock.add(glGrip);
    addFlash('glock18', glock, [0, 0.03, -0.19], 0.045);
    registerModel('glock18', glock, [0.21, -0.19, -0.36]);

    const deagle = new THREE.Group();
    const dSlide = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.054, 0.31), chromeSteel);
    dSlide.position.set(0, 0.038, -0.075);
    deagle.add(dSlide);
    const dRib = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.018, 0.22), gunmetal);
    dRib.position.set(0, 0.07, -0.11);
    deagle.add(dRib);
    const dGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.145, 0.078), darkPolymer);
    dGrip.position.set(0, -0.066, 0.048);
    dGrip.rotation.x = 0.24;
    deagle.add(dGrip);
    addFlash('deagle', deagle, [0, 0.04, -0.26], 0.075);
    registerModel('deagle', deagle, [0.21, -0.19, -0.37]);

    // =========================================================================
    // 12. M3 SHOTGUN, MP5 NAVY, M249 SAW
    // =========================================================================
    const m3 = new THREE.Group();
    const m3Recv = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.072, 0.28), darkSteel);
    m3Recv.position.set(0, 0.01, 0.04);
    m3.add(m3Recv);
    const m3Stock = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.088, 0.3), darkPolymer);
    m3Stock.position.set(0, -0.02, 0.3);
    m3Stock.rotation.x = -0.12;
    m3.add(m3Stock);
    const m3Barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.62, 12), darkSteel);
    m3Barrel.rotation.x = Math.PI * 0.5;
    m3Barrel.position.set(0, 0.03, -0.38);
    m3.add(m3Barrel);
    const m3Tube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 12), gunmetal);
    m3Tube.rotation.x = Math.PI * 0.5;
    m3Tube.position.set(0, 0.0, -0.35);
    m3.add(m3Tube);
    const m3Pump = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 12), darkPolymer);
    m3Pump.rotation.x = Math.PI * 0.5;
    m3Pump.position.set(0, -0.002, -0.34);
    m3.add(m3Pump);
    addFlash('m3', m3, [0, 0.03, -0.72], 0.095);
    registerModel('m3', m3, [0.24, -0.22, -0.44]);

    const mp5 = new THREE.Group();
    const mpBody = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.068, 0.34), darkSteel);
    mpBody.position.set(0, 0.015, -0.02);
    mp5.add(mpBody);
    const mpHand = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 12), darkPolymer);
    mpHand.rotation.x = Math.PI * 0.5;
    mpHand.position.set(0, 0.012, -0.28);
    mp5.add(mpHand);
    const mpBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 10), gunmetal);
    mpBarrel.rotation.x = Math.PI * 0.5;
    mpBarrel.position.set(0, 0.02, -0.42);
    mp5.add(mpBarrel);
    const mpMag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.17, 0.044), darkSteel);
    mpMag.position.set(0, -0.095, -0.14);
    mpMag.rotation.x = -0.22;
    mp5.add(mpMag);
    addFlash('mp5', mp5, [0, 0.02, -0.52], 0.06);
    registerModel('mp5', mp5, [0.23, -0.21, -0.4]);

    const m249 = new THREE.Group();
    const lmgBody = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.105, 0.44), darkSteel);
    lmgBody.position.set(0, 0.01, -0.02);
    m249.add(lmgBody);
    const lmgBox = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.135, 0.14), oliveStock);
    lmgBox.position.set(-0.02, -0.105, -0.06);
    m249.add(lmgBox);
    const lmgBelt = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.065), brassMat);
    lmgBelt.position.set(-0.055, 0.01, -0.06);
    lmgBelt.rotation.z = 0.45;
    m249.add(lmgBelt);
    const lmgShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.36, 12), gunmetal);
    lmgShroud.rotation.x = Math.PI * 0.5;
    lmgShroud.position.set(0, 0.025, -0.4);
    m249.add(lmgShroud);
    const lmgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.24, 12), darkSteel);
    lmgBarrel.rotation.x = Math.PI * 0.5;
    lmgBarrel.position.set(0, 0.025, -0.66);
    m249.add(lmgBarrel);
    addFlash('m249', m249, [0, 0.025, -0.82], 0.095);
    registerModel('m249', m249, [0.26, -0.24, -0.44]);

    // =========================================================================
    // 13. MEDIEVAL MODE GEAR (Longbow, Heater Shield, Claymore, War Banner)
    // =========================================================================
    // Huntsman Longbow
    const bow = new THREE.Group();
    const bowArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.016, 8, 22, Math.PI * 0.85),
      woodMat,
    );
    bowArc.rotation.z = -Math.PI * 0.425;
    bowArc.rotation.y = Math.PI * 0.5;
    bowArc.position.set(0, 0, -0.05);
    bow.add(bowArc);

    const bowGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.11, 10), darkPolymer);
    bowGrip.position.set(0, 0, -0.37);
    bow.add(bowGrip);

    const bowString = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.62, 6), chromeSteel);
    bowString.position.set(0, 0, -0.13);
    bow.add(bowString);

    this.bowArrowGroup = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.54, 8), woodMat);
    shaft.rotation.x = Math.PI * 0.5;
    shaft.position.set(0.02, 0.01, -0.34);
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 4), chromeSteel);
    arrowHead.rotation.x = -Math.PI * 0.5;
    arrowHead.position.set(0.02, 0.01, -0.62);
    const fletching = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.075), crimsonCloth);
    fletching.position.set(0.02, 0.01, -0.1);
    this.bowArrowGroup.add(shaft, arrowHead, fletching);
    bow.add(this.bowArrowGroup);
    registerModel('longbow', bow, [0.22, -0.14, -0.26], [0, 0.14, 0.18]);

    // Chargin' Heater Shield
    const shield = new THREE.Group();
    const shPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.028), shieldBlue);
    shield.add(shPlate);
    const shRim = new THREE.Mesh(new THREE.BoxGeometry(0.345, 0.405, 0.02), chromeSteel);
    shRim.position.z = 0.003;
    shield.add(shRim);
    const shBoss = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), brassMat);
    shBoss.scale.set(1, 1, 0.55);
    shBoss.position.set(0, 0.02, -0.022);
    shield.add(shBoss);
    const shCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.036, 0.032), brassMat);
    shCrossH.position.set(0, 0.02, -0.004);
    const shCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.34, 0.032), brassMat);
    shCrossV.position.set(0, 0, -0.004);
    shield.add(shCrossH, shCrossV);
    registerModel('shield', shield, [-0.2, -0.18, -0.38], [0.08, 0.48, -0.06]);

    // Highland Claymore Broadsword
    const sword = new THREE.Group();
    const swHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.22, 10), woodMat);
    swHilt.position.set(0, -0.11, 0.02);
    sword.add(swHilt);
    const swPommel = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), brassMat);
    swPommel.position.set(0, -0.23, 0.02);
    sword.add(swPommel);
    const swGuard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.028), brassMat);
    swGuard.position.set(0, 0.01, 0.02);
    sword.add(swGuard);
    const swBlade = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.64, 0.012), chromeSteel);
    swBlade.position.set(0, 0.34, 0.02);
    sword.add(swBlade);
    const swFuller = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.48, 0.015), darkSteel);
    swFuller.position.set(0, 0.29, 0.02);
    sword.add(swFuller);
    const swTip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 4), chromeSteel);
    swTip.scale.set(1, 1, 0.3);
    swTip.position.set(0, 0.71, 0.02);
    sword.add(swTip);
    registerModel('broadsword', sword, [0.27, -0.26, -0.36], [-0.52, 0.28, 0.18]);

    // Warlord Rally Banner
    const banner = new THREE.Group();
    const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.72, 10), woodMat);
    bPole.position.set(0, 0.12, 0);
    banner.add(bPole);
    const bCross = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 8), brassMat);
    bCross.rotation.z = Math.PI * 0.5;
    bCross.position.set(0, 0.42, 0);
    banner.add(bCross);
    this.bannerCloth = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.34, 4, 4), crimsonCloth);
    this.bannerCloth.position.set(0, 0.24, 0.015);
    banner.add(this.bannerCloth);
    const bFinial = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.075, 6), brassMat);
    bFinial.position.set(0, 0.51, 0);
    banner.add(bFinial);
    registerModel('banner', banner, [0.26, -0.28, -0.38], [-0.15, -0.32, 0.08]);

    this.setActiveWeapon('scout', 1);
  }

  public setActiveSlot(slot: number): void {
    this.activeSlot = slot;
    if (slot === 4) {
      this.activeModel = 'gravgun';
    }
    this.syncVisibility();
  }

  public setActiveWeapon(model: ViewmodelModelKey, slot: number): void {
    this.activeModel = model;
    this.activeSlot = slot;
    this.syncVisibility();
  }

  public setUspSilenced(silenced: boolean): void {
    this.uspSuppressor.visible = silenced;
    const f = this.flashes.get('usp');
    if (f) f.position.z = silenced ? -0.44 : -0.22;
  }

  public setM4Silenced(silenced: boolean): void {
    this.m4Suppressor.visible = silenced;
    const f = this.flashes.get('m4a1');
    if (f) f.position.z = silenced ? -0.88 : -0.66;
  }

  public setScoped(scoped: boolean): void {
    this.scoped = scoped;
    this.syncVisibility();
  }

  public setGrenadeCount(count: number): void {
    this.grenadeCount = Math.max(0, Math.round(count));
    this.syncVisibility();
  }

  public setC4Owned(owned: boolean): void {
    this.c4Owned = owned;
    this.syncVisibility();
  }

  public setC4PlantProgress(progress: number): void {
    this.c4PlantProgress = Math.max(0, Math.min(1, progress));
  }

  public setGravityGunHolding(holding: boolean): void {
    this.gravHolding = holding;
  }

  public setBowCharge(charge: number): void {
    this.bowCharge = Math.max(0, Math.min(1, charge));
  }

  public setBannerActive(active: boolean): void {
    this.bannerActive = active;
  }

  private syncVisibility(): void {
    for (const [key, grp] of this.models.entries()) {
      if (key !== this.activeModel) {
        grp.visible = false;
        continue;
      }
      if (this.scoped && (key === 'scout' || key === 'awp')) {
        grp.visible = false;
      } else if (key === 'hegrenade') {
        grp.visible = this.grenadeCount > 0 || this.grenadeAnimTimer > 0;
      } else if (key === 'c4') {
        grp.visible = this.c4Owned;
      } else {
        grp.visible = true;
      }
    }
  }

  public triggerDeploy(): void {
    this.deployTimer = 0.24;
    this.reloadTimer = 0;
    this.grenadeAnimTimer = 0;
    this.resetGrenadeParts();
    this.syncVisibility();
  }

  public triggerFire(slotOrModel: number | ViewmodelModelKey, silenced = false): void {
    const model = typeof slotOrModel === 'string' ? slotOrModel : this.activeModel;
    const isHeavySniper = model === 'awp' || model === 'scout' || model === 'm3';
    this.recoilKick = isHeavySniper ? 0.13 : model === 'ak47' || model === 'deagle' ? 0.08 : 0.05;
    this.recoilPitch = isHeavySniper ? 0.24 : model === 'ak47' || model === 'deagle' ? 0.14 : 0.085;
    this.flashTimer = silenced ? 0.022 : 0.048;

    if (model === 'scout' || model === 'awp') {
      this.boltCycleTimer = 0.78;
    }
    if (model === 'usp') {
      this.slideBlowbackTimer = 0.12;
    }
  }

  public triggerKnifeAttack(heavy: boolean): void {
    this.meleeHeavy = heavy;
    this.meleeAnimDuration = heavy ? 0.36 : 0.22;
    this.meleeAnimTimer = this.meleeAnimDuration;
  }

  public triggerGrenadeThrow(underhand = false): void {
    this.grenadeUnderhand = underhand;
    this.grenadeAnimDuration = underhand ? 0.56 : 0.64;
    this.grenadeAnimTimer = this.grenadeAnimDuration;
    this.deployTimer = 0;
    this.syncVisibility();
  }

  public triggerReload(durationSec = 1.15): void {
    this.reloadDuration = durationSec;
    this.reloadTimer = durationSec;
  }

  private resetGrenadeParts(): void {
    this.grenadeBodyGroup.visible = true;
    this.grenadePinRing.visible = true;
    this.grenadePinRing.position.set(-0.028, 0.092, 0.008);
    this.grenadePinRing.rotation.set(0, 0.35, 0);
    this.grenadeSpoon.position.set(0.044, 0.045, 0);
    this.grenadeSpoon.rotation.set(0, 0, -0.22);
  }

  public update(
    dt: number,
    spdXY: number,
    grounded: boolean,
    strafeA: boolean,
    strafeD: boolean,
    swayX: number,
    swayY: number,
  ): void {
    const moveFactor = grounded ? Math.min(1, spdXY / 260) : 0.14;
    this.bobPhase += dt * (grounded ? 8.5 : 2.6);

    const bobX = Math.cos(this.bobPhase) * 0.011 * moveFactor;
    const bobY = Math.abs(Math.sin(this.bobPhase)) * -0.014 * moveFactor;
    const strafeRoll = (strafeA ? 0.055 : 0) + (strafeD ? -0.055 : 0);

    if (this.deployTimer > 0) this.deployTimer = Math.max(0, this.deployTimer - dt);
    this.recoilKick *= Math.pow(0.00025, dt);
    this.recoilPitch *= Math.pow(0.0004, dt);

    // Muzzle flash
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      const showFlash = this.flashTimer > 0 && !this.scoped;
      for (const [k, mesh] of this.flashes.entries()) {
        mesh.visible = showFlash && k === this.activeModel;
        if (mesh.visible) {
          mesh.scale.setScalar(0.75 + Math.random() * 0.55);
          mesh.rotation.z = Math.random() * Math.PI;
        }
      }
    } else {
      for (const mesh of this.flashes.values()) mesh.visible = false;
    }

    // USP reciprocating slide
    if (this.slideBlowbackTimer > 0) {
      this.slideBlowbackTimer = Math.max(0, this.slideBlowbackTimer - dt);
      const back = Math.sin((this.slideBlowbackTimer / 0.12) * Math.PI) * 0.036;
      this.uspSlide.position.z = -0.055 + back;
    } else {
      this.uspSlide.position.z = -0.055;
    }

    // Sniper bolt cycling (Scout + AWP)
    if (this.boltCycleTimer > 0) {
      this.boltCycleTimer = Math.max(0, this.boltCycleTimer - dt);
      const phase = 1 - this.boltCycleTimer / 0.78;
      const pull = phase > 0.3 && phase < 0.85 ? Math.sin(((phase - 0.3) / 0.55) * Math.PI) : 0;
      this.scoutBoltHandle.position.set(0.04 + pull * 0.018, 0.042 + pull * 0.025, 0.075 + pull * 0.085);
      this.awpBoltHandle.position.set(0.046 + pull * 0.02, 0.046 + pull * 0.026, 0.08 + pull * 0.095);
    } else {
      this.scoutBoltHandle.position.set(0.04, 0.042, 0.075);
      this.awpBoltHandle.position.set(0.046, 0.046, 0.08);
    }

    // Gravity Gun plasma core & rotating prongs
    if (this.activeModel === 'gravgun') {
      const spin = this.gravHolding ? 5.5 : 1.1;
      this.gravCore.rotation.y += dt * spin;
      this.gravCore.rotation.x += dt * (spin * 0.7);
      this.gravCore.scale.setScalar(this.gravHolding ? 1.18 + Math.sin(this.bobPhase * 3) * 0.12 : 0.95);
      this.gravProngs.rotation.z += dt * (this.gravHolding ? 2.4 : 0.35);
    }

    // C4 LED blink
    if (this.activeModel === 'c4') {
      const rate = this.c4PlantProgress > 0 ? 18 : 3.5;
      const pulse = Math.sin(this.bobPhase * rate) > 0;
      (this.c4Led.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse ? 2.4 : 0.2;
    }

    // Huntsman Longbow draw-back
    if (this.activeModel === 'longbow') {
      this.bowArrowGroup.position.z = this.bowCharge * 0.16;
    }

    // War Banner cloth sway
    if (this.activeModel === 'banner') {
      this.bannerCloth.rotation.y = Math.sin(this.bobPhase * (this.bannerActive ? 4 : 1.4)) * 0.18;
    }

    // Reload dip
    let reloadDipY = 0;
    let reloadRoll = 0;
    if (this.reloadTimer > 0) {
      this.reloadTimer = Math.max(0, this.reloadTimer - dt);
      const p = 1 - this.reloadTimer / Math.max(0.01, this.reloadDuration);
      const arc = Math.sin(p * Math.PI);
      reloadDipY = -0.15 * arc;
      reloadRoll = 0.52 * arc;
    }

    // Melee / Shield Bash swing kinematics
    let animOffX = 0;
    let animOffY = 0;
    let animOffZ = 0;
    let animRotX = 0;
    let animRotY = 0;
    let animRotZ = 0;

    if (
      this.meleeAnimTimer > 0 &&
      (this.activeModel === 'knife' ||
        this.activeModel === 'broadsword' ||
        this.activeModel === 'shield')
    ) {
      this.meleeAnimTimer = Math.max(0, this.meleeAnimTimer - dt);
      const p = 1 - this.meleeAnimTimer / Math.max(0.01, this.meleeAnimDuration);
      const swing = Math.sin(p * Math.PI);
      if (this.activeModel === 'shield') {
        animOffX = 0.14 * swing;
        animOffZ = -0.22 * swing;
        animRotY = -0.35 * swing;
      } else if (this.meleeHeavy) {
        animOffX = -0.14 * swing;
        animOffY = 0.04 * swing;
        animOffZ = -0.28 * swing;
        animRotX = -0.68 * swing;
        animRotY = 0.28 * swing;
      } else {
        animOffX = -0.26 * swing;
        animOffY = -0.05 * swing;
        animOffZ = -0.12 * swing;
        animRotY = 0.88 * swing;
        animRotZ = 0.65 * swing;
      }
    }

    // C4 plant keying animation
    if (this.activeModel === 'c4' && this.c4PlantProgress > 0) {
      animOffY = -0.06 - Math.sin(this.c4PlantProgress * Math.PI * 10) * 0.012;
      animRotX = -0.28;
    }

    // HE Grenade pin-pull -> throw -> re-draw
    if (this.grenadeAnimTimer > 0 && this.activeModel === 'hegrenade') {
      this.grenadeAnimTimer = Math.max(0, this.grenadeAnimTimer - dt);
      const p = 1 - this.grenadeAnimTimer / Math.max(0.01, this.grenadeAnimDuration);
      if (p < 0.28) {
        const ease = Math.sin((p / 0.28) * Math.PI * 0.5);
        this.grenadeBodyGroup.visible = true;
        this.grenadePinRing.visible = true;
        this.grenadePinRing.position.set(-0.028 - ease * 0.09, 0.092 + ease * 0.02, 0.008 + ease * 0.02);
        this.grenadeSpoon.rotation.set(0, 0, -0.22 - ease * 0.14);
        animOffY = (this.grenadeUnderhand ? -0.09 : 0.08) * ease;
        animOffZ = (this.grenadeUnderhand ? 0.07 : 0.11) * ease;
        animRotX = (this.grenadeUnderhand ? -0.35 : 0.52) * ease;
      } else if (p < 0.6) {
        const k = (p - 0.28) / 0.32;
        const whip = Math.sin(k * Math.PI * 0.5);
        this.grenadePinRing.visible = false;
        this.grenadeSpoon.rotation.set(0, 0, -0.58);
        this.grenadeBodyGroup.visible = k < 0.45;
        animOffZ = 0.08 - 0.32 * whip;
        animRotX = 0.45 - 1.1 * whip;
      } else {
        const k = (p - 0.6) / 0.4;
        this.resetGrenadeParts();
        this.grenadeBodyGroup.visible = this.grenadeCount > 0;
        const rise = 1 - k;
        animOffY = -0.24 * rise * rise;
        animRotX = -0.4 * rise;
      }
      if (this.grenadeAnimTimer === 0) {
        this.resetGrenadeParts();
        this.syncVisibility();
      }
    } else if (this.activeModel === 'hegrenade') {
      this.resetGrenadeParts();
    }

    const deployNorm = this.deployTimer / 0.24;
    const deployDrop = deployNorm * deployNorm * -0.24;

    this.root.position.set(
      bobX + swayX + animOffX,
      bobY + swayY + deployDrop + reloadDipY + animOffY,
      this.recoilKick + animOffZ,
    );
    this.root.rotation.set(
      this.recoilPitch - deployNorm * 0.45 + animRotX,
      swayX * 1.4 + animRotY,
      strafeRoll + reloadRoll + animRotZ,
    );
  }
}
