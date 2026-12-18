import {
  BedConfig,
  BedPresetId,
  CollisionReport,
  FurnitureId,
  FurnitureItemState,
  LayoutPreset,
  RoomGeometrySpec,
} from '../types/room';

export const ROOM_SPEC: RoomGeometrySpec = {
  widthCm: 336,
  depthCm: 295,
  wallHeightCm: 245,
  wallThicknessCm: 12,
  doorWidthCm: 80,
  windowOffsetNorthCm: 35,
  windowWidthCm: 160,
  windowSillHeightCm: 90,
  windowHeightCm: 132,
};

export interface BedPresetOption {
  id: BedPresetId;
  label: string;
  ikeaRef: string;
  mattressWidthCm: number;
  mattressLengthCm: number;
}

export const BED_PRESETS: BedPresetOption[] = [
  {
    id: 'ikea_90x190',
    label: '1 place · 90 × 190',
    ikeaRef: 'IKEA Standard FR (90×190)',
    mattressWidthCm: 90,
    mattressLengthCm: 190,
  },
  {
    id: 'ikea_90x200',
    label: '1 place · 90 × 200',
    ikeaRef: 'IKEA MALM / HEMNES 90×200',
    mattressWidthCm: 90,
    mattressLengthCm: 200,
  },
  {
    id: 'ikea_120x200',
    label: 'Intermédiaire · 120 × 200',
    ikeaRef: 'IKEA MALM / SLÄKT 120×200',
    mattressWidthCm: 120,
    mattressLengthCm: 200,
  },
  {
    id: 'ikea_140x190',
    label: '2 places · 140 × 190',
    ikeaRef: 'IKEA Standard FR (140×190)',
    mattressWidthCm: 140,
    mattressLengthCm: 190,
  },
  {
    id: 'ikea_140x200',
    label: '2 places · 140 × 200',
    ikeaRef: 'IKEA MALM / BRIMNES 140×200',
    mattressWidthCm: 140,
    mattressLengthCm: 200,
  },
  {
    id: 'custom',
    label: 'Dimensions libres',
    ikeaRef: 'Sur mesure (cm)',
    mattressWidthCm: 120,
    mattressLengthCm: 200,
  },
];

export interface BedColorOption {
  id: string;
  label: string;
  hex: string;
}

export const BED_COLORS: BedColorOption[] = [
  { id: 'pine', label: 'Pin naturel', hex: '#E5C89B' },
  { id: 'white', label: 'Blanc', hex: '#F8FAFC' },
  { id: 'oak', label: 'Chêne clair', hex: '#D4A373' },
  { id: 'walnut', label: 'Noyer', hex: '#6B4423' },
  { id: 'anthracite', label: 'Anthracite', hex: '#334155' },
  { id: 'blue', label: 'Bleu nordique', hex: '#60A5FA' },
  { id: 'sage', label: 'Vert sauge', hex: '#84A98C' },
];

export const DEFAULT_BED_CONFIG: BedConfig = {
  presetId: 'ikea_120x200',
  mattressWidthCm: 120,
  mattressLengthCm: 200,
  heightCm: 92,
  frameColor: '#E5C89B',
  includeIkeaFrame: false,
};

export function computeBedOuterDimensions(config: BedConfig): {
  widthCm: number;
  depthCm: number;
} {
  const frameMargin = config.includeIkeaFrame ? 8 : 0;
  return {
    widthCm: config.mattressWidthCm + frameMargin,
    depthCm: config.mattressLengthCm + frameMargin,
  };
}

export function createInitialFurniture(): FurnitureItemState[] {
  const bedDims = computeBedOuterDimensions(DEFAULT_BED_CONFIG);

  return [
    {
      id: 'bed',
      name: 'Lit IKEA',
      shortName: 'Lit',
      description: 'Lit configurable (dimensions, hauteur et couleur) avec matelas et couette',
      category: 'sleeping',
      widthCm: bedDims.widthCm,
      depthCm: bedDims.depthCm,
      heightCm: DEFAULT_BED_CONFIG.heightCm,
      xCm: 68,
      zCm: 87.5,
      rotationDeg: 90, // Headboard East, extending West
      visible: true,
      colorTag: DEFAULT_BED_CONFIG.frameColor,
    },
    {
      id: 'desk',
      name: 'Bureau (caissons bleu clair)',
      shortName: 'Bureau',
      description: 'Plateau blanc 154×62 cm · Caissons 60 cm + 35 cm bleu clair',
      category: 'work',
      widthCm: 154,
      depthCm: 62,
      heightCm: 74,
      xCm: 2,
      zCm: -116.5,
      rotationDeg: 0, // Faces +Z (chair sits in front at +Z)
      visible: true,
      colorTag: '#93C5FD',
    },
    {
      id: 'imac',
      name: 'iMac 27"',
      shortName: 'iMac 27"',
      description: 'Écran Retina 27 pouces + clavier sans fil posé sur le bureau',
      category: 'work',
      widthCm: 65,
      depthCm: 20,
      heightCm: 52,
      xCm: 2,
      zCm: -124,
      rotationDeg: 0,
      visible: true,
      colorTag: '#CBD5E1',
      dockedTo: 'desk',
    },
    {
      id: 'chair',
      name: 'Chaise gamer à roulettes',
      shortName: 'Chaise gamer',
      description: 'Fauteuil ergonomique dossier haut sur base 5 roulettes',
      category: 'seating',
      widthCm: 66,
      depthCm: 66,
      heightCm: 124,
      xCm: 2,
      zCm: -46,
      rotationDeg: 180, // Faces North (-Z) toward desk
      visible: true,
      colorTag: '#334155',
    },
    {
      id: 'wardrobe',
      name: 'Armoire 2 portes (30 + 50)',
      shortName: 'Armoire',
      description: 'Meuble blanc 80×58×108 cm avec portes asymétriques 30/50 cm',
      category: 'storage',
      widthCm: 80,
      depthCm: 58,
      heightCm: 108,
      xCm: -139,
      zCm: -27,
      rotationDeg: 90, // Faces East (+X)
      visible: true,
      colorTag: '#FFFFFF',
      autoOrient: true,
    },
    {
      id: 'chest_shelf',
      name: 'Colonne étagère + 4 tiroirs',
      shortName: 'Colonne tiroirs',
      description: 'Meuble blanc 60×57×123 cm · 4 tiroirs de 15 cm + étagères',
      category: 'storage',
      widthCm: 60,
      depthCm: 57,
      heightCm: 123,
      xCm: -139.5,
      zCm: 45,
      rotationDeg: 90, // Faces East (+X)
      visible: true,
      colorTag: '#FFFFFF',
      autoOrient: true,
    },
    {
      id: 'bookcase',
      name: 'Bibliothèque haute étroite',
      shortName: 'Bibliothèque',
      description: 'Étagère blanche 41×39×147 cm à 4 niveaux',
      category: 'storage',
      widthCm: 41,
      depthCm: 39,
      heightCm: 147,
      xCm: 138,
      zCm: -128,
      rotationDeg: 0, // Against North wall facing South
      visible: true,
      colorTag: '#FFFFFF',
    },
    {
      id: 'piano',
      name: 'Piano Yamaha PSR-E323',
      shortName: 'Piano E323',
      description: 'Clavier 61 touches 95×38×72 cm sur pied en X',
      category: 'music',
      widthCm: 95,
      depthCm: 38,
      heightCm: 72,
      xCm: 149,
      zCm: -45,
      rotationDeg: -90, // Under window facing West (-X)
      visible: true,
      colorTag: '#1E293B',
      autoOrient: true,
    },
    {
      id: 'chauffeuse',
      name: 'Chauffeuse dépliante',
      shortName: 'Chauffeuse',
      description: 'Petit fauteuil simple au ras du sol (plié ou déplié)',
      category: 'seating',
      widthCm: 72,
      depthCm: 80,
      heightCm: 56,
      xCm: -72,
      zCm: 107.5,
      rotationDeg: 180, // Against South wall facing North
      visible: true,
      colorTag: '#475569',
      unfolded: false,
    },
  ];
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'balanced',
    label: 'Équilibré (Sud-Est)',
    subtitle: 'Lit au fond à droite, bureau face au mur Nord, piano sous fenêtre',
    positions: {
      bed: { xCm: 68, zCm: 87.5, rotationDeg: 90 },
      desk: { xCm: 2, zCm: -116.5, rotationDeg: 0 },
      chair: { xCm: 2, zCm: -46, rotationDeg: 180 },
      wardrobe: { xCm: -139, zCm: -27, rotationDeg: 90 },
      chest_shelf: { xCm: -139.5, zCm: 45, rotationDeg: 90 },
      bookcase: { xCm: 138, zCm: -128, rotationDeg: 0 },
      piano: { xCm: 149, zCm: -45, rotationDeg: -90 },
      chauffeuse: { xCm: -72, zCm: 107.5, rotationDeg: 180, unfolded: false },
    },
  },
  {
    id: 'cozy_south_west',
    label: 'Lit au mur Ouest',
    subtitle: 'Lit parallèle au mur Sud-Ouest, coin bureau près de la fenêtre',
    positions: {
      bed: { xCm: -108, zCm: 47.5, rotationDeg: 180 },
      desk: { xCm: 20, zCm: -116.5, rotationDeg: 0 },
      chair: { xCm: 20, zCm: -46, rotationDeg: 180 },
      wardrobe: { xCm: 128, zCm: 107.5, rotationDeg: 180 },
      chest_shelf: { xCm: 54, zCm: 117.5, rotationDeg: 180 },
      bookcase: { xCm: 148, zCm: -127, rotationDeg: 0 },
      piano: { xCm: 149, zCm: -30, rotationDeg: -90 },
      chauffeuse: { xCm: -8, zCm: 107.5, rotationDeg: 180, unfolded: false },
    },
  },
  {
    id: 'desk_window',
    label: 'Bureau sous fenêtre',
    subtitle: 'Bureau face à la lumière naturelle, lit le long du mur Nord',
    positions: {
      bed: { xCm: 68, zCm: -87.5, rotationDeg: 90 },
      desk: { xCm: 137, zCm: -32, rotationDeg: -90 },
      chair: { xCm: 72, zCm: -32, rotationDeg: 90 },
      wardrobe: { xCm: -139, zCm: -25, rotationDeg: 90 },
      chest_shelf: { xCm: -139.5, zCm: 48, rotationDeg: 90 },
      bookcase: { xCm: -147.5, zCm: 127, rotationDeg: 90 },
      piano: { xCm: 120.5, zCm: 128.5, rotationDeg: 180 },
      chauffeuse: { xCm: -20, zCm: 107.5, rotationDeg: 180, unfolded: false },
    },
  },
];

// Helper: get effective footprint (depth changes when chauffeuse is unfolded)
export function getEffectiveDimensionsCm(item: FurnitureItemState): {
  widthCm: number;
  depthCm: number;
  heightCm: number;
} {
  if (item.id === 'chauffeuse' && item.unfolded) {
    return {
      widthCm: item.widthCm,
      depthCm: 185,
      heightCm: 24,
    };
  }
  return {
    widthCm: item.widthCm,
    depthCm: item.depthCm,
    heightCm: item.heightCm,
  };
}

// Compute 2D oriented bounding box corners in room space (cm)
export function getOrientedCornersCm(item: FurnitureItemState): [number, number][] {
  const { widthCm, depthCm } = getEffectiveDimensionsCm(item);
  const hw = widthCm / 2;
  const hd = depthCm / 2;
  const rad = (item.rotationDeg * Math.PI) / 180;
  // Note: In Three.js right-handed coords, rotation.y = +rad rotates (x, z) to:
  // x' = x*cos(rad) + z*sin(rad)
  // z' = -x*sin(rad) + z*cos(rad)
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const localCorners: [number, number][] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ];

  return localCorners.map(([lx, lz]) => [
    item.xCm + lx * cos + lz * sin,
    item.zCm - lx * sin + lz * cos,
  ]);
}

// Separating Axis Theorem (SAT) for 2D convex polygons (rectangles)
function polygonsOverlap(a: [number, number][], b: [number, number][]): boolean {
  const shrink = 1.5; // 1.5 cm tolerance so touching flush walls/items doesn't falsely trigger
  const getAxes = (poly: [number, number][]) => {
    const axes: [number, number][] = [];
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      const edgeX = p2[0] - p1[0];
      const edgeY = p2[1] - p1[1];
      const len = Math.hypot(edgeX, edgeY) || 1;
      axes.push([-edgeY / len, edgeX / len]);
    }
    return axes;
  };

  const project = (poly: [number, number][], axis: [number, number]) => {
    let min = Infinity;
    let max = -Infinity;
    for (const p of poly) {
      const proj = p[0] * axis[0] + p[1] * axis[1];
      if (proj < min) min = proj;
      if (proj > max) max = proj;
    }
    return [min, max];
  };

  const axes = [...getAxes(a), ...getAxes(b)];
  for (const axis of axes) {
    const [minA, maxA] = project(a, axis);
    const [minB, maxB] = project(b, axis);
    if (maxA - shrink <= minB || maxB - shrink <= minA) {
      return false;
    }
  }
  return true;
}

// Check if oriented rectangle intersects the 80cm door swing quarter-circle
// Hinge is at (-168, -147.5), radius = 80 cm, quadrant (+X, +Z)
function intersectsDoorSwing(corners: [number, number][]): boolean {
  const hx = -ROOM_SPEC.widthCm / 2;
  const hz = -ROOM_SPEC.depthCm / 2;
  const radius = ROOM_SPEC.doorWidthCm - 2; // 2 cm grace

  // Check bounding box of polygon vs door square first
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [cx, cz] of corners) {
    minX = Math.min(minX, cx);
    maxX = Math.max(maxX, cx);
    minZ = Math.min(minZ, cz);
    maxZ = Math.max(maxZ, cz);
  }
  if (minX >= hx + radius || minZ >= hz + radius) return false;

  // Check if any corner or sampled point inside polygon is within radius of hinge
  for (const [cx, cz] of corners) {
    if (cx >= hx && cz >= hz && Math.hypot(cx - hx, cz - hz) < radius) {
      return true;
    }
  }
  // Check closest point on each edge to hinge (only in +X, +Z quadrant)
  for (let i = 0; i < corners.length; i++) {
    const [x1, z1] = corners[i];
    const [x2, z2] = corners[(i + 1) % corners.length];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const lenSq = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((hx - x1) * dx + (hz - z1) * dz) / lenSq));
    const px = x1 + t * dx;
    const pz = z1 + t * dz;
    if (px >= hx && pz >= hz && Math.hypot(px - hx, pz - hz) < radius) {
      return true;
    }
  }
  return false;
}

export function analyzeRoomLayout(items: FurnitureItemState[]): CollisionReport {
  const overlappingIds = new Set<FurnitureId>();
  const doorBlockedIds = new Set<FurnitureId>();
  const outOfBoundsIds = new Set<FurnitureId>();

  const halfW = ROOM_SPEC.widthCm / 2;
  const halfD = ROOM_SPEC.depthCm / 2;

  const activeItems = items.filter((item) => item.visible && item.dockedTo !== 'desk');
  const polygons = new Map<FurnitureId, [number, number][]>();

  let occupiedAreaCm2 = 0;

  for (const item of activeItems) {
    const corners = getOrientedCornersCm(item);
    polygons.set(item.id, corners);

    const dims = getEffectiveDimensionsCm(item);
    occupiedAreaCm2 += dims.widthCm * dims.depthCm;

    // Out of bounds check (1 cm tolerance)
    for (const [cx, cz] of corners) {
      if (cx < -halfW - 1 || cx > halfW + 1 || cz < -halfD - 1 || cz > halfD + 1) {
        outOfBoundsIds.add(item.id);
        break;
      }
    }

    if (intersectsDoorSwing(corners)) {
      doorBlockedIds.add(item.id);
    }
  }

  for (let i = 0; i < activeItems.length; i++) {
    for (let j = i + 1; j < activeItems.length; j++) {
      const a = activeItems[i];
      const b = activeItems[j];
      const polyA = polygons.get(a.id)!;
      const polyB = polygons.get(b.id)!;
      if (polygonsOverlap(polyA, polyB)) {
        overlappingIds.add(a.id);
        overlappingIds.add(b.id);
      }
    }
  }

  const totalAreaCm2 = ROOM_SPEC.widthCm * ROOM_SPEC.depthCm;
  const freeFloorPercent = Math.max(
    0,
    Math.min(100, Math.round(((totalAreaCm2 - occupiedAreaCm2) / totalAreaCm2) * 100)),
  );

  return {
    overlappingIds,
    doorBlockedIds,
    outOfBoundsIds,
    freeFloorPercent,
  };
}

// Compute distance in cm from an item's bounding box to all 4 walls
export function getWallDistancesCm(item: FurnitureItemState): {
  north: number;
  south: number;
  west: number;
  east: number;
} {
  const corners = getOrientedCornersCm(item);
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [cx, cz] of corners) {
    minX = Math.min(minX, cx);
    maxX = Math.max(maxX, cx);
    minZ = Math.min(minZ, cz);
    maxZ = Math.max(maxZ, cz);
  }
  const halfW = ROOM_SPEC.widthCm / 2;
  const halfD = ROOM_SPEC.depthCm / 2;
  return {
    north: Math.round(minZ + halfD),
    south: Math.round(halfD - maxZ),
    west: Math.round(minX + halfW),
    east: Math.round(halfW - maxX),
  };
}

// Clamp item center so its bounding box stays inside the room
export function clampToRoomCm(
  item: FurnitureItemState,
  nextX: number,
  nextZ: number,
): { xCm: number; zCm: number } {
  const { widthCm, depthCm } = getEffectiveDimensionsCm(item);
  const rad = (item.rotationDeg * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));
  const bboxHalfW = (widthCm * absCos + depthCm * absSin) / 2;
  const bboxHalfD = (widthCm * absSin + depthCm * absCos) / 2;

  const halfW = ROOM_SPEC.widthCm / 2;
  const halfD = ROOM_SPEC.depthCm / 2;

  const xCm = Math.max(-halfW + bboxHalfW, Math.min(halfW - bboxHalfW, nextX));
  const zCm = Math.max(-halfD + bboxHalfD, Math.min(halfD - bboxHalfD, nextZ));

  return { xCm, zCm };
}

export const SMART_ORIENT_IDS: ReadonlySet<FurnitureId> = new Set([
  'wardrobe',
  'chest_shelf',
  'piano',
]);

// Automatically pick rotation so the item's front (+Z local) faces the room interior
// based on which wall the dragged position is closest to.
export function computeSmartWallRotationDeg(
  item: FurnitureItemState,
  xCm: number,
  zCm: number,
): number {
  if (!item.autoOrient) return item.rotationDeg;

  const halfW = ROOM_SPEC.widthCm / 2;
  const halfD = ROOM_SPEC.depthCm / 2;

  const distNorth = Math.max(0, zCm + halfD);
  const distSouth = Math.max(0, halfD - zCm);
  const distWest = Math.max(0, xCm + halfW);
  const distEast = Math.max(0, halfW - xCm);

  // Hysteresis against the current facing wall prevents jitter along corners
  const normRot = ((item.rotationDeg % 360) + 360) % 360;
  const hysteresis = 8; // cm

  const candidates: { wall: 'N' | 'S' | 'W' | 'E'; dist: number; rot: number }[] = [
    { wall: 'N', dist: distNorth - (normRot === 0 ? hysteresis : 0), rot: 0 },
    { wall: 'S', dist: distSouth - (normRot === 180 ? hysteresis : 0), rot: 180 },
    { wall: 'W', dist: distWest - (normRot === 90 ? hysteresis : 0), rot: 90 },
    { wall: 'E', dist: distEast - (normRot === 270 ? hysteresis : 0), rot: -90 },
  ];

  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0].rot;
}
