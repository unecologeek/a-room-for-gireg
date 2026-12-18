import * as THREE from 'three';
import { ROOM_SPEC } from '../data/roomCatalog';
import { createFloorGridTexture, createTeakPlankTexture } from './textures';

export interface RoomShellHandle {
  group: THREE.Group;
  northWall: THREE.Group;
  southWall: THREE.Group;
  westWall: THREE.Group;
  eastWall: THREE.Group;
  gridMesh: THREE.Mesh;
  doorSwingMesh: THREE.Group;
  doorHitMesh: THREE.Mesh;
  windowHitMesh: THREE.Mesh;
  setOpenings: (doorRatio: number, windowRatio: number) => void;
  updateWallCutaway: (cameraPos: THREE.Vector3, cutawayEnabled: boolean) => void;
  setGridVisible: (visible: boolean) => void;
  dispose: () => void;
}

const cm = (v: number) => v / 100;

export function buildRoomShell(maxAnisotropy: number, isSoftwareGl: boolean): RoomShellHandle {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const W = cm(ROOM_SPEC.widthCm); // 3.36 m
  const D = cm(ROOM_SPEC.depthCm); // 2.95 m
  const H = cm(ROOM_SPEC.wallHeightCm); // 2.45 m
  const T = cm(ROOM_SPEC.wallThicknessCm); // 0.12 m

  const halfW = W / 2;
  const halfD = D / 2;

  // Materials
  const floorTex = createTeakPlankTexture(maxAnisotropy);
  disposables.push(floorTex);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.44,
    metalness: 0.05,
  });
  disposables.push(floorMat);

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf6f6f3,
    roughness: 0.88,
    metalness: 0.0,
  });
  const wallCutCapMat = new THREE.MeshStandardMaterial({
    color: 0xdbe0e8,
    roughness: 0.8,
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.02,
  });
  const woodFrameMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
    metalness: 0.05,
  });
  const doorLeafMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.02,
  });
  const metalHandleMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.25,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    roughness: 0.05,
    metalness: 0.0,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.35 : 0.85,
    ior: 1.5,
  });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.85,
  });
  disposables.push(wallMat, wallCutCapMat, plinthMat, woodFrameMat, doorLeafMat, metalHandleMat, glassMat, slabMat);

  // Outer architectural base slab under the floor
  const slabGeo = new THREE.BoxGeometry(W + T * 2 + 0.08, 0.08, D + T * 2 + 0.08);
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.position.set(0, -0.042, 0);
  slab.receiveShadow = true;
  group.add(slab);
  disposables.push(slabGeo);

  // Oak parquet floor
  const floorGeo = new THREE.PlaneGeometry(W, D);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  group.add(floor);
  disposables.push(floorGeo);

  // 50cm / 10cm floor measurement grid overlay
  const gridTex = createFloorGridTexture(maxAnisotropy);
  gridTex.repeat.set(W / 0.5, D / 0.5);
  const gridMat = new THREE.MeshBasicMaterial({
    map: gridTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const gridGeo = new THREE.PlaneGeometry(W, D);
  const gridMesh = new THREE.Mesh(gridGeo, gridMat);
  gridMesh.rotation.x = -Math.PI / 2;
  gridMesh.position.y = 0.002;
  group.add(gridMesh);
  disposables.push(gridTex, gridMat, gridGeo);

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    castShadow = true,
  ) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // --- NORTH WALL (336 cm wide, solid, at z = -halfD - T/2) ---
  const northWall = new THREE.Group();
  addBox(northWall, W + T * 2, H, T, 0, H / 2, -halfD - T / 2, wallMat);
  addBox(northWall, W, 0.08, 0.015, 0, 0.04, -halfD + 0.0075, plinthMat, false);
  group.add(northWall);

  // --- SOUTH WALL (336 cm wide, solid, at z = +halfD + T/2) ---
  const southWall = new THREE.Group();
  addBox(southWall, W + T * 2, H, T, 0, H / 2, halfD + T / 2, wallMat);
  addBox(southWall, W, 0.08, 0.015, 0, 0.04, halfD - 0.0075, plinthMat, false);
  group.add(southWall);

  // --- WEST WALL (Door 80 cm at top-left, hinged at North-West corner, opens INWARD +X) ---
  const westWall = new THREE.Group();
  const doorW = cm(ROOM_SPEC.doorWidthCm); // 0.80 m
  const doorH = 2.04;
  const westSolidLen = D - doorW; // 2.15 m
  const westSolidCenterZ = -halfD + doorW + westSolidLen / 2;

  addBox(westWall, T, H, westSolidLen, -halfW - T / 2, H / 2, westSolidCenterZ, wallMat);
  addBox(westWall, 0.015, 0.08, westSolidLen, -halfW + 0.0075, 0.04, westSolidCenterZ, plinthMat, false);
  addBox(westWall, T, H - doorH, doorW, -halfW - T / 2, doorH + (H - doorH) / 2, -halfD + doorW / 2, wallMat);

  // Door frame jambs & lintel
  addBox(westWall, T + 0.02, doorH, 0.035, -halfW - T / 2, doorH / 2, -halfD + 0.0175, woodFrameMat);
  addBox(westWall, T + 0.02, doorH, 0.035, -halfW - T / 2, doorH / 2, -halfD + doorW - 0.0175, woodFrameMat);
  addBox(westWall, T + 0.02, 0.035, doorW, -halfW - T / 2, doorH - 0.0175, -halfD + doorW / 2, woodFrameMat);

  // Hinged at the North-West interior corner (-halfW, 0, -halfD + 0.035).
  // In Three.js right-handed coords, +Y rotation swings +Z leaf into +X (INWARD into the room).
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-halfW + 0.005, 0, -halfD + 0.035);
  const leafLen = doorW - 0.07;
  const doorLeaf = addBox(
    doorPivot,
    0.04,
    doorH - 0.04,
    leafLen,
    -0.02,
    (doorH - 0.04) / 2,
    leafLen / 2,
    doorLeafMat,
  );
  // Subtle door panel relief & handle
  addBox(doorPivot, 0.09, 0.02, 0.11, -0.02, 1.0, leafLen - 0.08, metalHandleMat, false);
  // Interactive hit proxy on door leaf
  const doorHitGeo = new THREE.BoxGeometry(0.12, doorH, leafLen);
  const hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const doorHitMesh = new THREE.Mesh(doorHitGeo, hitProxyMat);
  doorHitMesh.position.set(-0.02, doorH / 2, leafLen / 2);
  doorHitMesh.userData.openingType = 'door';
  doorHitMesh.layers.set(1);
  doorPivot.add(doorHitMesh);
  disposables.push(doorHitGeo, hitProxyMat);

  westWall.add(doorPivot);
  group.add(westWall);

  // Door Swing Arc on Floor (80 cm radius quarter circle at top-left corner)
  const doorSwingMesh = new THREE.Group();
  const arcFillGeo = new THREE.RingGeometry(0.02, doorW, 36, 1, 0, Math.PI / 2);
  const arcFillMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const arcFill = new THREE.Mesh(arcFillGeo, arcFillMat);
  arcFill.rotation.x = Math.PI / 2;
  arcFill.position.set(-halfW, 0.004, -halfD);
  doorSwingMesh.add(arcFill);

  const arcLinePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * (Math.PI / 2);
    arcLinePts.push(new THREE.Vector3(-halfW + Math.cos(a) * doorW, 0.005, -halfD + Math.sin(a) * doorW));
  }
  arcLinePts.push(new THREE.Vector3(-halfW, 0.005, -halfD));
  const arcLineGeo = new THREE.BufferGeometry().setFromPoints(arcLinePts);
  const arcLineMat = new THREE.LineDashedMaterial({
    color: 0x2563eb,
    dashSize: 0.06,
    gapSize: 0.04,
    transparent: true,
    opacity: 0.65,
  });
  const arcLine = new THREE.Line(arcLineGeo, arcLineMat);
  arcLine.computeLineDistances();
  doorSwingMesh.add(arcLine);
  group.add(doorSwingMesh);
  disposables.push(arcFillGeo, arcFillMat, arcLineGeo, arcLineMat);

  // --- EAST WALL (35 cm solid North, 160 cm double French window opening INWARD -X, 100 cm solid South) ---
  const eastWall = new THREE.Group();
  const winNorth = cm(ROOM_SPEC.windowOffsetNorthCm); // 0.35 m
  const winW = cm(ROOM_SPEC.windowWidthCm); // 1.60 m
  const winSouth = D - winNorth - winW; // 1.00 m
  const sillH = cm(ROOM_SPEC.windowSillHeightCm); // 0.90 m
  const winH = cm(ROOM_SPEC.windowHeightCm); // 1.32 m
  const winCenterZ = -halfD + winNorth + winW / 2;

  addBox(eastWall, T, H, winNorth, halfW + T / 2, H / 2, -halfD + winNorth / 2, wallMat);
  addBox(eastWall, T, H, winSouth, halfW + T / 2, H / 2, halfD - winSouth / 2, wallMat);
  addBox(eastWall, T, sillH, winW, halfW + T / 2, sillH / 2, winCenterZ, wallMat);
  const lintelH = H - sillH - winH;
  addBox(eastWall, T, lintelH, winW, halfW + T / 2, sillH + winH + lintelH / 2, winCenterZ, wallMat);
  addBox(eastWall, 0.015, 0.08, D, halfW - 0.0075, 0.04, 0, plinthMat, false);

  // Outer Window Frame & Sill
  addBox(eastWall, T + 0.05, 0.035, winW + 0.04, halfW + T / 2 - 0.01, sillH + 0.015, winCenterZ, woodFrameMat);
  addBox(eastWall, 0.06, 0.04, winW, halfW + T / 2, sillH + winH - 0.02, winCenterZ, woodFrameMat);
  addBox(eastWall, 0.06, winH, 0.04, halfW + T / 2, sillH + winH / 2, winCenterZ - winW / 2 + 0.02, woodFrameMat);
  addBox(eastWall, 0.06, winH, 0.04, halfW + T / 2, sillH + winH / 2, winCenterZ + winW / 2 - 0.02, woodFrameMat);

  // Double French Window Leaves (opening INWARD toward -X!)
  const casementW = (winW - 0.08) / 2; // ~0.76 m each
  const casementH = winH - 0.08;
  const casementY = sillH + 0.04 + casementH / 2;
  const railT = 0.045;

  const buildWindowLeaf = (pivot: THREE.Group, dirSign: 1 | -1) => {
    // dirSign = 1 extends +Z (North leaf); dirSign = -1 extends -Z (South leaf)
    const centerZ = dirSign * (casementW / 2);
    // Top & bottom rails
    addBox(pivot, 0.04, railT, casementW, 0, casementH / 2 - railT / 2, centerZ, woodFrameMat);
    addBox(pivot, 0.04, railT, casementW, 0, -casementH / 2 + railT / 2, centerZ, woodFrameMat);
    // Hinge stile & meeting stile
    addBox(pivot, 0.04, casementH, railT, 0, 0, dirSign * (railT / 2), woodFrameMat);
    addBox(pivot, 0.04, casementH, railT, 0, 0, dirSign * (casementW - railT / 2), woodFrameMat);
    // Glass pane
    const paneGeo = new THREE.BoxGeometry(0.014, casementH - railT * 2, casementW - railT * 2);
    const pane = new THREE.Mesh(paneGeo, glassMat);
    pane.position.set(0, 0, centerZ);
    pivot.add(pane);
    disposables.push(paneGeo);
    // Handle on meeting stile facing inside (-X)
    addBox(
      pivot,
      0.045,
      0.10,
      0.018,
      -0.028,
      -0.08,
      dirSign * (casementW - railT * 0.6),
      metalHandleMat,
      false,
    );
  };

  // North casement pivot at North jamb, opens inward (-X) with negative Y rotation
  const northLeafPivot = new THREE.Group();
  northLeafPivot.position.set(halfW + 0.01, casementY, winCenterZ - winW / 2 + 0.04);
  buildWindowLeaf(northLeafPivot, 1);
  eastWall.add(northLeafPivot);

  // South casement pivot at South jamb, opens inward (-X) with positive Y rotation
  const southLeafPivot = new THREE.Group();
  southLeafPivot.position.set(halfW + 0.01, casementY, winCenterZ + winW / 2 - 0.04);
  buildWindowLeaf(southLeafPivot, -1);
  eastWall.add(southLeafPivot);

  // Interactive hit proxy spanning the whole window opening
  const windowHitGeo = new THREE.BoxGeometry(0.24, winH, winW);
  const windowHitMesh = new THREE.Mesh(windowHitGeo, hitProxyMat);
  windowHitMesh.position.set(halfW, casementY, winCenterZ);
  windowHitMesh.userData.openingType = 'window';
  windowHitMesh.layers.set(1);
  eastWall.add(windowHitMesh);
  disposables.push(windowHitGeo);

  // Floor projection of the two inward window swing arcs (subtle dashed lines on floor when open)
  const winSwingGroup = new THREE.Group();
  const buildWinArc = (hingeZ: number, zDir: 1 | -1) => {
    const pts: THREE.Vector3[] = [new THREE.Vector3(halfW, 0.005, hingeZ)];
    for (let i = 0; i <= 24; i++) {
      const t = (i / 24) * (Math.PI / 2);
      pts.push(
        new THREE.Vector3(
          halfW - Math.sin(t) * casementW,
          0.005,
          hingeZ + zDir * Math.cos(t) * casementW,
        ),
      );
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({
      color: 0x0ea5e9,
      dashSize: 0.05,
      gapSize: 0.04,
      transparent: true,
      opacity: 0.45,
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    disposables.push(geo, mat);
    return line;
  };
  winSwingGroup.add(buildWinArc(winCenterZ - winW / 2 + 0.04, 1));
  winSwingGroup.add(buildWinArc(winCenterZ + winW / 2 - 0.04, -1));
  winSwingGroup.visible = false;
  group.add(winSwingGroup);

  group.add(eastWall);

  // Keep reference so doorHitMesh castShadow/visibility works
  void doorLeaf;

  const setOpenings = (doorRatio: number, windowRatio: number) => {
    // Door opens inward (+X/+Z): rotation.y = +angle (0 -> +90°)
    const clampedDoor = Math.max(0, Math.min(1, doorRatio));
    doorPivot.rotation.y = clampedDoor * (Math.PI * 0.5);

    // Double window opens inward (-X):
    // North leaf (+Z local) rotates -angle; South leaf (-Z local) rotates +angle
    const clampedWin = Math.max(0, Math.min(1, windowRatio));
    const winAngle = clampedWin * (Math.PI * 0.52);
    northLeafPivot.rotation.y = -winAngle;
    southLeafPivot.rotation.y = winAngle;
    winSwingGroup.visible = clampedWin > 0.02;
  };

  // Default: door slightly ajar inward (35%) and window closed (0%)
  setOpenings(0.35, 0);

  const updateWallCutaway = (cameraPos: THREE.Vector3, cutawayEnabled: boolean) => {
    if (!cutawayEnabled) {
      northWall.scale.y = 1;
      southWall.scale.y = 1;
      westWall.scale.y = 1;
      eastWall.scale.y = 1;
      return;
    }
    const cutScale = 0.08;
    northWall.scale.y = cameraPos.z < -halfD - 0.15 ? cutScale : 1;
    southWall.scale.y = cameraPos.z > halfD + 0.15 ? cutScale : 1;
    westWall.scale.y = cameraPos.x < -halfW - 0.15 ? cutScale : 1;
    eastWall.scale.y = cameraPos.x > halfW + 0.15 ? cutScale : 1;
  };

  const setGridVisible = (visible: boolean) => {
    gridMesh.visible = visible;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    group,
    northWall,
    southWall,
    westWall,
    eastWall,
    gridMesh,
    doorSwingMesh,
    doorHitMesh,
    windowHitMesh,
    setOpenings,
    updateWallCutaway,
    setGridVisible,
    dispose,
  };
}
