import * as THREE from 'three';
import { FurnitureId } from '../types/room';
import { createImacNarutoSantaPlayer } from './imacNarutoSanta';
import {
  createFabricWeaveTexture,
  createIMacScreenTexture,
  createNaturalPineTexture,
  createYamahaPanelTexture,
} from './textures';

const cm = (v: number) => v / 100;

export interface FurnitureMeshHandle {
  id: FurnitureId;
  root: THREE.Group;
  modelGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  outlineLine: THREE.LineLoop;
  outlineFill: THREE.Mesh;
  setHighlightState: (state: 'none' | 'hovered' | 'selected' | 'warning' | 'error') => void;
  dispose: () => void;
}

export interface SharedMaterialContext {
  maxAnisotropy: number;
  whiteFurnitureMat: THREE.MeshStandardMaterial;
  whiteMatteInteriorMat: THREE.MeshStandardMaterial;
  lightBlueDrawerMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  darkSteelMat: THREE.MeshStandardMaterial;
  aluminumMat: THREE.MeshStandardMaterial;
  darkFabricMat: THREE.MeshStandardMaterial;
  duvetFabricMat: THREE.MeshStandardMaterial;
  mattressMat: THREE.MeshStandardMaterial;
  pillowMat: THREE.MeshStandardMaterial;
  gamingChairMainMat: THREE.MeshStandardMaterial;
  gamingChairAccentMat: THREE.MeshStandardMaterial;
  imacScreenMat: THREE.MeshStandardMaterial;
  yamahaPanelMat: THREE.MeshStandardMaterial;
  bezelMat: THREE.MeshStandardMaterial;
  decorBlueMat: THREE.MeshStandardMaterial;
  decorSlateMat: THREE.MeshStandardMaterial;
  decorSkyMat: THREE.MeshStandardMaterial;
  pineWoodMat: THREE.MeshStandardMaterial;
  setImacVideoActive: (active: boolean) => void;
  updateImacVideo: (elapsedSec: number) => void;
  dispose: () => void;
}

export function createSharedMaterialContext(maxAnisotropy: number): SharedMaterialContext {
  const duvetTex = createFabricWeaveTexture('#64748B', maxAnisotropy, 5);
  const chauffeuseTex = createFabricWeaveTexture('#475569', maxAnisotropy, 6);
  const mattressTex = createFabricWeaveTexture('#F1F5F9', maxAnisotropy, 8);
  const imacTex = createIMacScreenTexture(maxAnisotropy);
  const imacVideoPlayer = createImacNarutoSantaPlayer(maxAnisotropy);
  const yamahaTex = createYamahaPanelTexture(maxAnisotropy);

  const whiteFurnitureMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.42,
    metalness: 0.03,
  });
  const whiteMatteInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    roughness: 0.65,
    metalness: 0.01,
  });
  // Light blue support blocks for the desk
  const lightBlueDrawerMat = new THREE.MeshStandardMaterial({
    color: 0x8ec5fc,
    roughness: 0.45,
    metalness: 0.03,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.92,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.72,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xdbe1e8,
    roughness: 0.28,
    metalness: 0.85,
  });
  const darkFabricMat = new THREE.MeshStandardMaterial({
    map: chauffeuseTex,
    roughness: 0.88,
    metalness: 0.0,
  });
  const duvetFabricMat = new THREE.MeshStandardMaterial({
    map: duvetTex,
    roughness: 0.86,
    metalness: 0.0,
  });
  const mattressMat = new THREE.MeshStandardMaterial({
    map: mattressTex,
    roughness: 0.82,
    metalness: 0.0,
  });
  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.0,
  });
  const gamingChairMainMat = new THREE.MeshStandardMaterial({
    color: 0x1e232d,
    roughness: 0.62,
    metalness: 0.08,
  });
  const gamingChairAccentMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.55,
    metalness: 0.12,
  });
  const imacScreenMat = new THREE.MeshStandardMaterial({
    map: imacTex,
    roughness: 0.12,
    metalness: 0.05,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: imacTex,
    emissiveIntensity: 0.22,
  });
  const yamahaPanelMat = new THREE.MeshStandardMaterial({
    map: yamahaTex,
    roughness: 0.42,
    metalness: 0.25,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.15,
    metalness: 0.1,
  });
  const decorBlueMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.7 });
  const decorSlateMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 });
  const decorSkyMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.7 });

  const pineTex = createNaturalPineTexture(maxAnisotropy);
  const pineWoodMat = new THREE.MeshStandardMaterial({
    map: pineTex,
    roughness: 0.56,
    metalness: 0.02,
  });

  let isVideoActive = false;
  const setImacVideoActive = (active: boolean) => {
    if (isVideoActive === active) return;
    isVideoActive = active;
    if (active) {
      imacScreenMat.map = imacVideoPlayer.texture;
      imacScreenMat.emissiveMap = imacVideoPlayer.texture;
      imacScreenMat.emissiveIntensity = 0.52;
    } else {
      imacScreenMat.map = imacTex;
      imacScreenMat.emissiveMap = imacTex;
      imacScreenMat.emissiveIntensity = 0.22;
    }
    imacScreenMat.needsUpdate = true;
  };

  const updateImacVideo = (elapsedSec: number) => {
    if (isVideoActive) {
      imacVideoPlayer.renderFrame(elapsedSec);
    }
  };

  return {
    maxAnisotropy,
    whiteFurnitureMat,
    whiteMatteInteriorMat,
    lightBlueDrawerMat,
    chromeMat,
    darkSteelMat,
    aluminumMat,
    darkFabricMat,
    duvetFabricMat,
    mattressMat,
    pillowMat,
    gamingChairMainMat,
    gamingChairAccentMat,
    imacScreenMat,
    yamahaPanelMat,
    bezelMat,
    decorBlueMat,
    decorSlateMat,
    decorSkyMat,
    pineWoodMat,
    setImacVideoActive,
    updateImacVideo,
    dispose: () => {
      imacVideoPlayer.dispose();
      [
        duvetTex,
        chauffeuseTex,
        mattressTex,
        imacTex,
        yamahaTex,
        pineTex,
        whiteFurnitureMat,
        whiteMatteInteriorMat,
        lightBlueDrawerMat,
        chromeMat,
        darkSteelMat,
        aluminumMat,
        darkFabricMat,
        duvetFabricMat,
        mattressMat,
        pillowMat,
        gamingChairMainMat,
        gamingChairAccentMat,
        imacScreenMat,
        yamahaPanelMat,
        bezelMat,
        decorBlueMat,
        decorSlateMat,
        decorSkyMat,
        pineWoodMat,
      ].forEach((r) => r.dispose());
    },
  };
}

function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  disposables: THREE.BufferGeometry[],
  castShadow = true,
): THREE.Mesh {
  disposables.push(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// 1. IKEA BED (Variable width, depth, height & color, headboard at -Z, pillows, duvet)
function populateBedModel(
  group: THREE.Group,
  widthCm: number,
  depthCm: number,
  heightCm: number,
  frameColor: string,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
  matDisposables: THREE.Material[],
) {
  const W = cm(widthCm);
  const D = cm(depthCm);
  const frameThick = 0.032;
  const headH = Math.max(0.45, cm(heightCm));
  const scaleY = Math.max(0.68, Math.min(1.38, heightCm / 92));
  const sideH = 0.28 * scaleY;
  const baseElevation = 0.10 * scaleY;
  const footH = Math.min(headH - 0.08, 0.38 * scaleY);

  let frameMat: THREE.MeshStandardMaterial = mats.pineWoodMat;
  if (frameColor && frameColor.toUpperCase() !== '#E5C89B') {
    frameMat = new THREE.MeshStandardMaterial({
      color: frameColor,
      roughness: 0.48,
      metalness: 0.02,
    });
    matDisposables.push(frameMat);
  }

  // Headboard (-Z)
  addPart(
    group,
    new THREE.BoxGeometry(W, headH - 0.02, frameThick),
    frameMat,
    0,
    (headH - 0.02) / 2,
    -D / 2 + frameThick / 2,
    disposables,
  );
  // Subtle headboard top cap & decorative horizontal trim
  addPart(
    group,
    new THREE.BoxGeometry(W + 0.01, 0.024, frameThick + 0.015),
    frameMat,
    0,
    headH - 0.012,
    -D / 2 + frameThick / 2,
    disposables,
  );

  // Footboard (+Z)
  addPart(
    group,
    new THREE.BoxGeometry(W, footH, frameThick),
    frameMat,
    0,
    footH / 2,
    D / 2 - frameThick / 2,
    disposables,
  );

  // Left & Right side rails
  const innerD = D - frameThick * 2;
  addPart(
    group,
    new THREE.BoxGeometry(frameThick, sideH, innerD),
    frameMat,
    -W / 2 + frameThick / 2,
    baseElevation + sideH / 2,
    0,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(frameThick, sideH, innerD),
    frameMat,
    W / 2 - frameThick / 2,
    baseElevation + sideH / 2,
    0,
    disposables,
  );

  // Under-bed support plinth grounded flush at y = 0
  const plinthH = baseElevation + 0.02;
  addPart(
    group,
    new THREE.BoxGeometry(W - 0.08, plinthH, innerD - 0.06),
    frameMat,
    0,
    plinthH / 2,
    0,
    disposables,
  );

  // Mattress
  const matW = W - frameThick * 2 - 0.01;
  const matD = innerD - 0.01;
  const matH = 0.21;
  const matY = baseElevation + sideH * 0.52 + matH / 2;
  addPart(
    group,
    new THREE.BoxGeometry(matW, matH, matD),
    mats.mattressMat,
    0,
    matY,
    0,
    disposables,
  );

  // Folded Duvet covering lower 68% of mattress
  const duvetD = matD * 0.68;
  const duvetH = 0.045;
  const duvetZ = matD / 2 - duvetD / 2 + 0.005;
  addPart(
    group,
    new THREE.BoxGeometry(matW + 0.025, duvetH, duvetD),
    mats.duvetFabricMat,
    0,
    matY + matH / 2 + duvetH / 2 - 0.01,
    duvetZ,
    disposables,
  );
  // Duvet side drapes
  addPart(
    group,
    new THREE.BoxGeometry(0.025, 0.14, duvetD),
    mats.duvetFabricMat,
    -matW / 2 - 0.005,
    matY + 0.04,
    duvetZ,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(0.025, 0.14, duvetD),
    mats.duvetFabricMat,
    matW / 2 + 0.005,
    matY + 0.04,
    duvetZ,
    disposables,
  );
  // Top folded cuff
  addPart(
    group,
    new THREE.BoxGeometry(matW + 0.02, 0.03, 0.18),
    mats.pillowMat,
    0,
    matY + matH / 2 + 0.025,
    duvetZ - duvetD / 2 + 0.09,
    disposables,
  );

  // Pillows (1 for <=105 cm single beds, 2 for 110+ cm beds)
  const pillowCount = widthCm >= 110 ? 2 : 1;
  const pillowW = pillowCount === 2 ? Math.min(0.56, matW * 0.42) : Math.min(0.64, matW * 0.72);
  const pillowD = 0.36;
  const pillowH = 0.11;
  const pillowZ = -matD / 2 + pillowD / 2 + 0.05;
  const pillowY = matY + matH / 2 + pillowH / 2 - 0.01;

  if (pillowCount === 1) {
    const p = addPart(
      group,
      new THREE.BoxGeometry(pillowW, pillowH, pillowD),
      mats.pillowMat,
      0,
      pillowY,
      pillowZ,
      disposables,
    );
    p.rotation.x = 0.12;
  } else {
    const offset = matW * 0.24;
    [-offset, offset].forEach((px) => {
      const p = addPart(
        group,
        new THREE.BoxGeometry(pillowW, pillowH, pillowD),
        mats.pillowMat,
        px,
        pillowY,
        pillowZ,
        disposables,
      );
      p.rotation.x = 0.12;
    });
  }
}

// 2. DESK (154 x 62 x 74 cm) — White tabletop + Left (60cm) & Right (35cm) Light Blue drawer pedestals
function populateDeskModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const W = cm(154);
  const D = cm(62);
  const H = cm(74);
  const topT = 0.032;
  const pedH = H - topT;
  const pedD = 0.59;
  const pedZ = -D / 2 + pedD / 2 + 0.01;

  // White tabletop
  addPart(
    group,
    new THREE.BoxGeometry(W, topT, D),
    mats.whiteFurnitureMat,
    0,
    H - topT / 2,
    0,
    disposables,
  );

  // Helper for a 3-drawer light blue pedestal
  const buildPedestal = (pedW: number, centerX: number) => {
    // Main carcass
    addPart(
      group,
      new THREE.BoxGeometry(pedW, pedH, pedD - 0.02),
      mats.lightBlueDrawerMat,
      centerX,
      pedH / 2,
      pedZ - 0.01,
      disposables,
    );
    // 3 Drawer fronts on +Z side
    const drawerH = (pedH - 0.05) / 3;
    for (let i = 0; i < 3; i++) {
      const dy = 0.035 + drawerH / 2 + i * (drawerH + 0.008);
      addPart(
        group,
        new THREE.BoxGeometry(pedW - 0.016, drawerH - 0.006, 0.02),
        mats.lightBlueDrawerMat,
        centerX,
        dy,
        pedZ + pedD / 2 - 0.005,
        disposables,
      );
      // Brushed metal handle
      addPart(
        group,
        new THREE.BoxGeometry(Math.min(0.14, pedW * 0.36), 0.012, 0.018),
        mats.chromeMat,
        centerX,
        dy + 0.02,
        pedZ + pedD / 2 + 0.012,
        disposables,
        false,
      );
    }
  };

  // Left block: 60 cm wide
  const leftW = cm(60);
  buildPedestal(leftW, -W / 2 + leftW / 2 + 0.01);

  // Right block: 35 cm wide
  const rightW = cm(35);
  buildPedestal(rightW, W / 2 - rightW / 2 - 0.01);
}

// 3. iMAC 27" + Magic Keyboard & Mouse (sits at y=0 in local space, placed at desk height)
function populateIMacModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const screenW = cm(65);
  const screenH = cm(39);
  const chinH = cm(6.5);
  const standH = cm(13);

  // Aluminum foot plate
  addPart(
    group,
    new THREE.BoxGeometry(0.22, 0.008, 0.17),
    mats.aluminumMat,
    0,
    0.004,
    0.01,
    disposables,
  );
  // Slanted upright neck
  const neck = addPart(
    group,
    new THREE.BoxGeometry(0.12, standH + 0.06, 0.012),
    mats.aluminumMat,
    0,
    standH / 2 + 0.02,
    -0.04,
    disposables,
  );
  neck.rotation.x = -0.22;

  // Rear aluminum display housing
  const displayCenterY = standH + (screenH + chinH) / 2;
  addPart(
    group,
    new THREE.BoxGeometry(screenW, screenH + chinH, 0.018),
    mats.aluminumMat,
    0,
    displayCenterY,
    -0.02,
    disposables,
  );

  // Aluminum chin bar
  addPart(
    group,
    new THREE.BoxGeometry(screenW - 0.004, chinH, 0.005),
    mats.aluminumMat,
    0,
    standH + chinH / 2,
    -0.009,
    disposables,
    false,
  );

  // Black glass bezel
  addPart(
    group,
    new THREE.BoxGeometry(screenW - 0.004, screenH, 0.004),
    mats.bezelMat,
    0,
    standH + chinH + screenH / 2,
    -0.009,
    disposables,
    false,
  );

  // Active 27" Retina screen plane
  addPart(
    group,
    new THREE.PlaneGeometry(screenW - 0.036, screenH - 0.034),
    mats.imacScreenMat,
    0,
    standH + chinH + screenH / 2,
    -0.006,
    disposables,
    false,
  );

  // Apple Magic Keyboard + Magic Mouse in front of stand
  addPart(
    group,
    new THREE.BoxGeometry(0.28, 0.01, 0.115),
    mats.whiteFurnitureMat,
    -0.04,
    0.005,
    0.16,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(0.058, 0.018, 0.11),
    mats.whiteFurnitureMat,
    0.17,
    0.009,
    0.16,
    disposables,
  );
}

// 4. GAMING CHAIR ON WHEELS (66 x 66 x 124 cm)
function populateChairModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const wheelR = 0.025;
  const starR = 0.30;

  // 5-star caster legs + wheels
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = addPart(
      group,
      new THREE.BoxGeometry(0.04, 0.03, starR),
      mats.darkSteelMat,
      Math.sin(angle) * (starR / 2),
      wheelR * 2 + 0.015,
      Math.cos(angle) * (starR / 2),
      disposables,
    );
    arm.rotation.y = angle;

    // Wheel caster
    const wheel = addPart(
      group,
      new THREE.CylinderGeometry(wheelR, wheelR, 0.024, 14),
      mats.darkSteelMat,
      Math.sin(angle) * (starR - 0.02),
      wheelR,
      Math.cos(angle) * (starR - 0.02),
      disposables,
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.rotation.y = angle;
  }

  // Central gas lift cylinder
  addPart(
    group,
    new THREE.CylinderGeometry(0.028, 0.032, 0.36, 16),
    mats.darkSteelMat,
    0,
    0.25,
    0,
    disposables,
  );

  // Contoured seat cushion + side bolsters
  const seatY = 0.45;
  addPart(
    group,
    new THREE.BoxGeometry(0.46, 0.09, 0.48),
    mats.gamingChairMainMat,
    0,
    seatY,
    0.02,
    disposables,
  );
  // Side seat bolsters
  [-0.24, 0.24].forEach((bx) => {
    addPart(
      group,
      new THREE.BoxGeometry(0.06, 0.11, 0.46),
      mats.gamingChairAccentMat,
      bx,
      seatY + 0.02,
      0.02,
      disposables,
    );
  });

  // High ergonomic backrest (slightly reclined toward -Z)
  const backGroup = new THREE.Group();
  backGroup.position.set(0, seatY + 0.02, -0.20);
  backGroup.rotation.x = -0.11;
  group.add(backGroup);

  addPart(
    backGroup,
    new THREE.BoxGeometry(0.42, 0.76, 0.08),
    mats.gamingChairMainMat,
    0,
    0.38,
    0,
    disposables,
  );
  // Side shoulder wings
  [-0.23, 0.23].forEach((wx) => {
    const wing = addPart(
      backGroup,
      new THREE.BoxGeometry(0.07, 0.62, 0.10),
      mats.gamingChairAccentMat,
      wx,
      0.36,
      0.02,
      disposables,
    );
    wing.rotation.y = wx < 0 ? 0.25 : -0.25;
  });
  // Lumbar & headrest cushions
  addPart(
    backGroup,
    new THREE.BoxGeometry(0.28, 0.13, 0.06),
    mats.gamingChairAccentMat,
    0,
    0.16,
    0.06,
    disposables,
  );
  addPart(
    backGroup,
    new THREE.BoxGeometry(0.24, 0.12, 0.06),
    mats.gamingChairAccentMat,
    0,
    0.68,
    0.05,
    disposables,
  );

  // Armrests
  [-0.29, 0.29].forEach((ax) => {
    addPart(
      group,
      new THREE.BoxGeometry(0.035, 0.22, 0.045),
      mats.darkSteelMat,
      ax,
      seatY + 0.09,
      -0.02,
      disposables,
    );
    addPart(
      group,
      new THREE.BoxGeometry(0.07, 0.03, 0.26),
      mats.gamingChairMainMat,
      ax,
      seatY + 0.21,
      0.02,
      disposables,
    );
  });
}

// 5. WARDROBE 2 DOORS (80 x 58 x 108 cm) — Asymmetric 30cm + 50cm white doors
function populateWardrobeModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const W = cm(80);
  const D = cm(58);
  const H = cm(108);

  // Recessed base plinth
  addPart(
    group,
    new THREE.BoxGeometry(W - 0.02, 0.06, D - 0.04),
    mats.whiteMatteInteriorMat,
    0,
    0.03,
    -0.01,
    disposables,
  );
  // Main white carcass
  addPart(
    group,
    new THREE.BoxGeometry(W, H - 0.06, D - 0.02),
    mats.whiteFurnitureMat,
    0,
    0.06 + (H - 0.06) / 2,
    -0.01,
    disposables,
  );

  // Left door: 30 cm wide; Right door: 50 cm wide
  const doorH = H - 0.08;
  const doorY = 0.07 + doorH / 2;
  const leftW = cm(30) - 0.004;
  const rightW = cm(50) - 0.004;
  const leftX = -W / 2 + leftW / 2 + 0.002;
  const rightX = W / 2 - rightW / 2 - 0.002;

  addPart(
    group,
    new THREE.BoxGeometry(leftW, doorH, 0.02),
    mats.whiteFurnitureMat,
    leftX,
    doorY,
    D / 2 - 0.01,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(rightW, doorH, 0.02),
    mats.whiteFurnitureMat,
    rightX,
    doorY,
    D / 2 - 0.01,
    disposables,
  );

  // Handles near the 30/50 split seam
  const seamX = -W / 2 + cm(30);
  addPart(
    group,
    new THREE.BoxGeometry(0.012, 0.14, 0.022),
    mats.chromeMat,
    seamX - 0.028,
    doorY + 0.06,
    D / 2 + 0.01,
    disposables,
    false,
  );
  addPart(
    group,
    new THREE.BoxGeometry(0.012, 0.14, 0.022),
    mats.chromeMat,
    seamX + 0.028,
    doorY + 0.06,
    D / 2 + 0.01,
    disposables,
    false,
  );
}

// 6. CHEST + SHELF UNIT (60 x 57 x 123 cm) — 4 drawers (15 cm each) + upper open shelves
function populateChestShelfModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const W = cm(60);
  const D = cm(57);
  const H = cm(123);
  const boardT = 0.022;

  // Lower 60 cm drawer cabinet base
  const lowerH = cm(60);
  addPart(
    group,
    new THREE.BoxGeometry(W, lowerH, D - 0.02),
    mats.whiteFurnitureMat,
    0,
    lowerH / 2,
    -0.01,
    disposables,
  );

  // 4 drawers of 15 cm each
  const drawerH = cm(15) - 0.006;
  for (let i = 0; i < 4; i++) {
    const dy = cm(7.5) + i * cm(15);
    addPart(
      group,
      new THREE.BoxGeometry(W - 0.016, drawerH, 0.02),
      mats.whiteFurnitureMat,
      0,
      dy,
      D / 2 - 0.01,
      disposables,
    );
    addPart(
      group,
      new THREE.BoxGeometry(0.16, 0.012, 0.018),
      mats.chromeMat,
      0,
      dy + 0.015,
      D / 2 + 0.008,
      disposables,
      false,
    );
  }

  // Upper open shelf section (60 cm -> 123 cm)
  const upperH = H - lowerH;
  // Left, Right, Back, Top
  addPart(
    group,
    new THREE.BoxGeometry(boardT, upperH, D),
    mats.whiteFurnitureMat,
    -W / 2 + boardT / 2,
    lowerH + upperH / 2,
    0,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(boardT, upperH, D),
    mats.whiteFurnitureMat,
    W / 2 - boardT / 2,
    lowerH + upperH / 2,
    0,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(W - boardT * 2, upperH, 0.016),
    mats.whiteMatteInteriorMat,
    0,
    lowerH + upperH / 2,
    -D / 2 + 0.008,
    disposables,
  );
  addPart(
    group,
    new THREE.BoxGeometry(W, boardT, D),
    mats.whiteFurnitureMat,
    0,
    H - boardT / 2,
    0,
    disposables,
  );
  // Middle shelf board
  addPart(
    group,
    new THREE.BoxGeometry(W - boardT * 2, boardT, D - 0.02),
    mats.whiteFurnitureMat,
    0,
    lowerH + upperH * 0.5,
    0,
    disposables,
  );

  // Small decorative storage box on shelf for depth cue
  addPart(
    group,
    new THREE.BoxGeometry(0.22, 0.18, 0.24),
    mats.decorSkyMat,
    -0.12,
    lowerH + 0.09,
    0.04,
    disposables,
  );
}

// 7. NARROW BOOKCASE (41 x 39 x 147 cm) — 4 open shelves
function populateBookcaseModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const W = cm(41);
  const D = cm(39);
  const H = cm(147);
  const t = 0.022;

  // Sides + Back + Top + Bottom
  addPart(group, new THREE.BoxGeometry(t, H, D), mats.whiteFurnitureMat, -W / 2 + t / 2, H / 2, 0, disposables);
  addPart(group, new THREE.BoxGeometry(t, H, D), mats.whiteFurnitureMat, W / 2 - t / 2, H / 2, 0, disposables);
  addPart(
    group,
    new THREE.BoxGeometry(W - t * 2, H, 0.015),
    mats.whiteMatteInteriorMat,
    0,
    H / 2,
    -D / 2 + 0.008,
    disposables,
  );
  addPart(group, new THREE.BoxGeometry(W, t, D), mats.whiteFurnitureMat, 0, H - t / 2, 0, disposables);
  addPart(group, new THREE.BoxGeometry(W, 0.05, D), mats.whiteFurnitureMat, 0, 0.025, 0, disposables);

  // 3 Interior shelves (creating 4 compartments)
  const innerH = H - 0.05 - t;
  for (let i = 1; i <= 3; i++) {
    const sy = 0.05 + (innerH / 4) * i;
    addPart(
      group,
      new THREE.BoxGeometry(W - t * 2, t, D - 0.02),
      mats.whiteFurnitureMat,
      0,
      sy,
      0.004,
      disposables,
    );
  }

  // A couple of subtle books for realism
  const bookMats = [mats.decorBlueMat, mats.decorSlateMat, mats.decorSkyMat];
  bookMats.forEach((bMat, idx) => {
    addPart(
      group,
      new THREE.BoxGeometry(0.032, 0.24 - idx * 0.02, 0.18),
      bMat,
      -0.11 + idx * 0.036,
      0.05 + (innerH / 4) * 2 + t / 2 + (0.24 - idx * 0.02) / 2,
      0.02,
      disposables,
    );
  });
}

// 8. YAMAHA PSR-E323 KEYBOARD ON X-STAND (95 x 38 x 72 cm)
function populatePianoModel(
  group: THREE.Group,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const W = cm(95);
  const D = cm(38);
  const H = cm(72);
  const kbH = 0.10;
  const standH = H - kbH;

  // X-Stand (2 crossed legs on left & right connected by horizontal bars)
  const legSpreadX = 0.34;
  const legLength = Math.hypot(standH, D * 0.85);
  const legAngle = Math.atan2(D * 0.85, standH);

  [-legSpreadX, legSpreadX].forEach((lx) => {
    const leg1 = addPart(
      group,
      new THREE.BoxGeometry(0.026, legLength, 0.026),
      mats.darkSteelMat,
      lx,
      standH / 2,
      0,
      disposables,
    );
    leg1.rotation.x = legAngle;

    const leg2 = addPart(
      group,
      new THREE.BoxGeometry(0.026, legLength, 0.026),
      mats.darkSteelMat,
      lx,
      standH / 2,
      0,
      disposables,
    );
    leg2.rotation.x = -legAngle;

    // Floor skids
    addPart(
      group,
      new THREE.BoxGeometry(0.032, 0.02, D * 0.92),
      mats.darkSteelMat,
      lx,
      0.01,
      0,
      disposables,
    );
    // Top support arm
    addPart(
      group,
      new THREE.BoxGeometry(0.03, 0.02, D * 0.82),
      mats.darkSteelMat,
      lx,
      standH - 0.01,
      0,
      disposables,
    );
  });

  // Central horizontal crossbar
  addPart(
    group,
    new THREE.CylinderGeometry(0.015, 0.015, legSpreadX * 2 + 0.04, 12),
    mats.darkSteelMat,
    0,
    standH / 2,
    0,
    disposables,
  ).rotation.z = Math.PI / 2;

  // Yamaha PSR-E323 keyboard chassis
  const kbBaseY = standH + kbH / 2;
  addPart(
    group,
    new THREE.BoxGeometry(W, kbH * 0.72, D),
    mats.darkSteelMat,
    0,
    kbBaseY - 0.01,
    0,
    disposables,
  );

  // Rear control panel with Yamaha texture
  addPart(
    group,
    new THREE.BoxGeometry(W - 0.01, 0.032, D * 0.48),
    mats.yamahaPanelMat,
    0,
    standH + kbH * 0.82,
    -D * 0.24,
    disposables,
  );

  // 61-key bed (white key block + individual black sharp/flat keys!)
  const keyBedW = W - 0.08;
  const keyBedD = D * 0.46;
  addPart(
    group,
    new THREE.BoxGeometry(keyBedW, 0.028, keyBedD),
    mats.pillowMat,
    0,
    standH + kbH * 0.68,
    D * 0.23,
    disposables,
  );

  // 3D black keys across 5 octaves (36 white keys, ~25 black keys)
  const pattern = [1, 1, 0, 1, 1, 1, 0];
  const totalWhite = 36;
  const keyStep = keyBedW / totalWhite;
  for (let i = 0; i < totalWhite - 1; i++) {
    if (pattern[i % 7] === 1) {
      const kx = -keyBedW / 2 + (i + 1) * keyStep;
      addPart(
        group,
        new THREE.BoxGeometry(keyStep * 0.56, 0.018, keyBedD * 0.6),
        mats.bezelMat,
        kx,
        standH + kbH * 0.84,
        D * 0.14,
        disposables,
        false,
      );
    }
  }

  // Angled music rest
  const rest = addPart(
    group,
    new THREE.BoxGeometry(0.42, 0.18, 0.008),
    mats.darkSteelMat,
    0,
    standH + kbH + 0.08,
    -D * 0.36,
    disposables,
  );
  rest.rotation.x = -0.32;
}

// 9. CHAUFFEUSE (Floor-level folding armchair: 72 x 80 x 56 cm folded, 72 x 185 x 24 cm unfolded)
function populateChauffeuseModel(
  group: THREE.Group,
  unfolded: boolean,
  mats: SharedMaterialContext,
  disposables: THREE.BufferGeometry[],
) {
  const W = cm(72);

  if (!unfolded) {
    const D = cm(80);
    // Lower floor foam mattress block (folded double cushion directly on floor)
    addPart(group, new THREE.BoxGeometry(W, 0.13, D), mats.darkFabricMat, 0, 0.065, 0, disposables);
    addPart(
      group,
      new THREE.BoxGeometry(W - 0.01, 0.12, D - 0.06),
      mats.darkFabricMat,
      0,
      0.19,
      0.02,
      disposables,
    );
    // Angled backrest foam cushion
    const back = addPart(
      group,
      new THREE.BoxGeometry(W, 0.40, 0.18),
      mats.darkFabricMat,
      0,
      0.38,
      -D / 2 + 0.11,
      disposables,
    );
    back.rotation.x = -0.18;
    // Small accent lumbar pillow
    addPart(
      group,
      new THREE.BoxGeometry(W * 0.68, 0.18, 0.10),
      mats.duvetFabricMat,
      0,
      0.33,
      -D / 2 + 0.24,
      disposables,
    ).rotation.x = -0.25;
  } else {
    // Unfolded 3-panel floor mattress (72 x 185 x 22 cm)
    const segLen = 0.61;
    [-segLen, 0, segLen].forEach((sz, idx) => {
      addPart(
        group,
        new THREE.BoxGeometry(W, idx === 0 ? 0.18 : 0.14, segLen - 0.01),
        mats.darkFabricMat,
        0,
        idx === 0 ? 0.09 : 0.07,
        sz,
        disposables,
      );
    });
    // Head cushion at -Z
    addPart(
      group,
      new THREE.BoxGeometry(W * 0.72, 0.10, 0.28),
      mats.duvetFabricMat,
      0,
      0.22,
      -segLen - 0.12,
      disposables,
    );
  }
}

export function createFurnitureMesh(
  id: FurnitureId,
  widthCm: number,
  depthCm: number,
  heightCm: number,
  colorHex: string,
  unfolded: boolean,
  mats: SharedMaterialContext,
): FurnitureMeshHandle {
  const root = new THREE.Group();
  const modelGroup = new THREE.Group();
  root.add(modelGroup);

  const disposables: THREE.BufferGeometry[] = [];
  const matDisposables: THREE.Material[] = [];

  switch (id) {
    case 'bed':
      populateBedModel(modelGroup, widthCm, depthCm, heightCm, colorHex, mats, disposables, matDisposables);
      break;
    case 'desk':
      populateDeskModel(modelGroup, mats, disposables);
      break;
    case 'imac':
      populateIMacModel(modelGroup, mats, disposables);
      break;
    case 'chair':
      populateChairModel(modelGroup, mats, disposables);
      break;
    case 'wardrobe':
      populateWardrobeModel(modelGroup, mats, disposables);
      break;
    case 'chest_shelf':
      populateChestShelfModel(modelGroup, mats, disposables);
      break;
    case 'bookcase':
      populateBookcaseModel(modelGroup, mats, disposables);
      break;
    case 'piano':
      populatePianoModel(modelGroup, mats, disposables);
      break;
    case 'chauffeuse':
      populateChauffeuseModel(modelGroup, unfolded, mats, disposables);
      break;
  }

  // Compute bounding box of model for exact hit proxy & floor footprint outline
  const effW = cm(widthCm);
  const effD = cm(id === 'chauffeuse' && unfolded ? 185 : depthCm);
  const bbox = new THREE.Box3().setFromObject(modelGroup);
  const proxyH = Math.max(0.45, bbox.max.y - bbox.min.y);

  // Invisible hit proxy for reliable raycasting
  const proxyGeo = new THREE.BoxGeometry(Math.max(effW, 0.35), proxyH, Math.max(effD, 0.35));
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
  hitProxy.position.y = proxyH / 2;
  hitProxy.userData.furnitureId = id;
  hitProxy.layers.set(1);
  root.add(hitProxy);
  disposables.push(proxyGeo);
  matDisposables.push(proxyMat);

  // Floor footprint outline & soft fill (for selection/hover/collision feedback)
  const pad = 0.02;
  const hw = effW / 2 + pad;
  const hd = effD / 2 + pad;
  const outlinePts = [
    new THREE.Vector3(-hw, 0.007, -hd),
    new THREE.Vector3(hw, 0.007, -hd),
    new THREE.Vector3(hw, 0.007, hd),
    new THREE.Vector3(-hw, 0.007, hd),
  ];
  const outlineGeo = new THREE.BufferGeometry().setFromPoints(outlinePts);
  const outlineMat = new THREE.LineBasicMaterial({
    color: 0x2563eb,
    transparent: true,
    opacity: 0.0,
  });
  const outlineLine = new THREE.LineLoop(outlineGeo, outlineMat);
  if (id !== 'imac') {
    root.add(outlineLine);
  }
  disposables.push(outlineGeo);
  matDisposables.push(outlineMat);

  const fillGeo = new THREE.PlaneGeometry(hw * 2, hd * 2);
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0x2563eb,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const outlineFill = new THREE.Mesh(fillGeo, fillMat);
  outlineFill.rotation.x = -Math.PI / 2;
  outlineFill.position.y = 0.006;
  if (id !== 'imac') {
    root.add(outlineFill);
  }
  disposables.push(fillGeo);
  matDisposables.push(fillMat);

  const setHighlightState = (state: 'none' | 'hovered' | 'selected' | 'warning' | 'error') => {
    switch (state) {
      case 'none':
        outlineMat.opacity = 0;
        fillMat.opacity = 0;
        break;
      case 'hovered':
        outlineMat.color.setHex(0x3b82f6);
        outlineMat.opacity = 0.65;
        fillMat.color.setHex(0x3b82f6);
        fillMat.opacity = 0.08;
        break;
      case 'selected':
        outlineMat.color.setHex(0x2563eb);
        outlineMat.opacity = 0.95;
        fillMat.color.setHex(0x2563eb);
        fillMat.opacity = 0.14;
        break;
      case 'warning':
        outlineMat.color.setHex(0xd97706);
        outlineMat.opacity = 0.95;
        fillMat.color.setHex(0xf59e0b);
        fillMat.opacity = 0.18;
        break;
      case 'error':
        outlineMat.color.setHex(0xdc2626);
        outlineMat.opacity = 0.98;
        fillMat.color.setHex(0xef4444);
        fillMat.opacity = 0.22;
        break;
    }
  };

  const dispose = () => {
    disposables.forEach((g) => g.dispose());
    matDisposables.forEach((m) => m.dispose());
  };

  return {
    id,
    root,
    modelGroup,
    hitProxy,
    outlineLine,
    outlineFill,
    setHighlightState,
    dispose,
  };
}
