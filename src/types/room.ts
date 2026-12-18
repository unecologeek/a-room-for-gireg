export type FurnitureId =
  | 'bed'
  | 'desk'
  | 'imac'
  | 'chair'
  | 'wardrobe'
  | 'chest_shelf'
  | 'bookcase'
  | 'piano'
  | 'chauffeuse';

export type BedPresetId =
  | 'ikea_90x190'
  | 'ikea_90x200'
  | 'ikea_120x200'
  | 'ikea_140x190'
  | 'ikea_140x200'
  | 'custom';

export interface BedConfig {
  presetId: BedPresetId;
  mattressWidthCm: number;
  mattressLengthCm: number;
  heightCm: number;      // Total headboard/bed height (55..160 cm, default 92 cm)
  frameColor: string;    // Hex color of the bed frame (default '#E5C89B' natural pine)
  includeIkeaFrame: boolean; // +8 cm width, +8 cm length for realistic IKEA frame
}

export interface FurnitureItemState {
  id: FurnitureId;
  name: string;
  shortName: string;
  description: string;
  category: 'sleeping' | 'work' | 'storage' | 'music' | 'seating';
  widthCm: number;  // local X dimension
  depthCm: number;  // local Z dimension (front-to-back)
  heightCm: number; // local Y dimension
  xCm: number;      // center X in room coordinates (-168 .. +168)
  zCm: number;      // center Z in room coordinates (-147.5 .. +147.5)
  rotationDeg: number; // 0 = front faces +Z (South)
  visible: boolean;
  colorTag: string;
  dockedTo?: 'desk'; // For iMac 27" sitting on top of the desk
  unfolded?: boolean; // For chauffeuse folding armchair
  autoOrient?: boolean; // Auto-face room interior for closets and piano
}

export interface RoomGeometrySpec {
  widthCm: number;
  depthCm: number;
  wallHeightCm: number;
  wallThicknessCm: number;
  doorWidthCm: number;      // 80 cm on West wall starting at North corner
  windowOffsetNorthCm: number; // 35 cm from North corner on East wall
  windowWidthCm: number;    // 160 cm
  windowSillHeightCm: number;
  windowHeightCm: number;
}

export type CameraPreset = 'iso' | 'top' | 'window' | 'door';

export interface LayoutPreset {
  id: string;
  label: string;
  subtitle: string;
  positions: Partial<
    Record<
      FurnitureId,
      { xCm: number; zCm: number; rotationDeg: number; unfolded?: boolean; visible?: boolean }
    >
  >;
}

export interface CollisionReport {
  overlappingIds: Set<FurnitureId>;
  doorBlockedIds: Set<FurnitureId>;
  outOfBoundsIds: Set<FurnitureId>;
  freeFloorPercent: number;
}

export interface SavedArrangement {
  id: string;
  name: string;
  rank: number;
  items: FurnitureItemState[];
  bedConfig: BedConfig;
  createdAt: number;
  updatedAt: number;
  isDefaultSeed?: boolean;
}
