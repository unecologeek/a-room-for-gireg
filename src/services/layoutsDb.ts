import {
  computeBedOuterDimensions,
  createInitialFurniture,
  DEFAULT_BED_CONFIG,
} from '../data/roomCatalog';
import {
  BedConfig,
  FurnitureId,
  FurnitureItemState,
  SavedArrangement,
} from '../types/room';

const DB_NAME = 'giregs_room_db';
const DB_VERSION = 1;
const STORE_NAME = 'saved_layouts';
const SEED_FLAG_KEY = 'giregs_room_idb_seeded_v1';

interface SeedBlueprint {
  id: string;
  name: string;
  bedConfig: BedConfig;
  positions: Partial<
    Record<
      FurnitureId,
      { xCm: number; zCm: number; rotationDeg: number; unfolded?: boolean; visible?: boolean }
    >
  >;
}

const OPTIMAL_SEEDS: SeedBlueprint[] = [
  {
    id: 'seed_equilibre_120',
    name: 'Équilibré · Lit 120 Sud-Est',
    bedConfig: { ...DEFAULT_BED_CONFIG },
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
    id: 'seed_bureau_fenetre_120',
    name: 'Bureau face à la fenêtre (120)',
    bedConfig: { ...DEFAULT_BED_CONFIG },
    positions: {
      bed: { xCm: -68, zCm: 87.5, rotationDeg: 90 },
      desk: { xCm: 137, zCm: -28, rotationDeg: -90 },
      chair: { xCm: 68, zCm: -32, rotationDeg: 90 },
      wardrobe: { xCm: -40, zCm: -118.5, rotationDeg: 0 },
      chest_shelf: { xCm: 34, zCm: -119, rotationDeg: 0 },
      bookcase: { xCm: 147.5, zCm: -128, rotationDeg: 0 },
      piano: { xCm: 100, zCm: 128.5, rotationDeg: 180 },
      chauffeuse: { xCm: -128, zCm: -22, rotationDeg: 90, unfolded: false },
    },
  },
  {
    id: 'seed_grand_lit_140',
    name: 'Option Lit 140×200 (Ouest)',
    bedConfig: {
      ...DEFAULT_BED_CONFIG,
      presetId: 'ikea_140x200',
      mattressWidthCm: 140,
      mattressLengthCm: 200,
      includeIkeaFrame: false,
    },
    positions: {
      bed: { xCm: -98, zCm: 47.5, rotationDeg: 180 },
      desk: { xCm: 22, zCm: -116.5, rotationDeg: 0 },
      chair: { xCm: 22, zCm: -48, rotationDeg: 180 },
      wardrobe: { xCm: 128, zCm: 118.5, rotationDeg: 180 },
      chest_shelf: { xCm: 54, zCm: 119, rotationDeg: 180 },
      bookcase: { xCm: 147.5, zCm: -128, rotationDeg: 0 },
      piano: { xCm: 149, zCm: -45, rotationDeg: -90 },
      chauffeuse: { xCm: -10, zCm: 107.5, rotationDeg: 180, unfolded: false, visible: false },
    },
  },
  {
    id: 'seed_musique_detente',
    name: 'Coin musique & détente (120)',
    bedConfig: { ...DEFAULT_BED_CONFIG },
    positions: {
      bed: { xCm: 68, zCm: 87.5, rotationDeg: 90 },
      piano: { xCm: -149, zCm: -15, rotationDeg: 90 },
      chest_shelf: { xCm: -139.5, zCm: 110, rotationDeg: 90 },
      chauffeuse: { xCm: -72, zCm: 107.5, rotationDeg: 180, unfolded: false },
      wardrobe: { xCm: -44, zCm: -118.5, rotationDeg: 0 },
      desk: { xCm: 84, zCm: -116.5, rotationDeg: 0 },
      chair: { xCm: 84, zCm: -48, rotationDeg: 180 },
      bookcase: { xCm: 148.5, zCm: -40, rotationDeg: -90 },
    },
  },
];

function buildSeededItems(seed: SeedBlueprint): FurnitureItemState[] {
  const base = createInitialFurniture();
  const bedDims = computeBedOuterDimensions(seed.bedConfig);
  return base.map((item) => {
    const pos = seed.positions[item.id];
    const isBed = item.id === 'bed';
    return {
      ...item,
      widthCm: isBed ? bedDims.widthCm : item.widthCm,
      depthCm: isBed ? bedDims.depthCm : item.depthCm,
      xCm: pos?.xCm ?? item.xCm,
      zCm: pos?.zCm ?? item.zCm,
      rotationDeg: pos?.rotationDeg ?? item.rotationDeg,
      unfolded: pos?.unfolded ?? item.unfolded,
      visible: pos?.visible ?? item.visible,
    };
  });
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('rank', 'rank', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Erreur IndexedDB'));
  });
}

function readAllRaw(db: IDBDatabase): Promise<SavedArrangement[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = (req.result as SavedArrangement[]).slice().sort((a, b) => a.rank - b.rank);
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

function writeAllRaw(db: IDBDatabase, list: SavedArrangement[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    for (const item of list) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllArrangements(): Promise<SavedArrangement[]> {
  const db = await openDb();
  let existing = await readAllRaw(db);

  // Seed default optimal arrangements once on first launch
  const alreadySeeded = localStorage.getItem(SEED_FLAG_KEY) === '1';
  if (existing.length === 0 && !alreadySeeded) {
    const now = Date.now();
    const seeds: SavedArrangement[] = OPTIMAL_SEEDS.map((seed, idx) => ({
      id: seed.id,
      name: seed.name,
      rank: idx + 1,
      items: buildSeededItems(seed),
      bedConfig: seed.bedConfig,
      createdAt: now + idx,
      updatedAt: now + idx,
      isDefaultSeed: true,
    }));
    await writeAllRaw(db, seeds);
    localStorage.setItem(SEED_FLAG_KEY, '1');
    existing = seeds;
  }

  db.close();
  return existing.sort((a, b) => a.rank - b.rank);
}

export async function saveNewArrangement(
  name: string,
  items: FurnitureItemState[],
  bedConfig: BedConfig,
): Promise<SavedArrangement[]> {
  const db = await openDb();
  const current = await readAllRaw(db);
  const now = Date.now();
  const maxRank = current.reduce((m, c) => Math.max(m, c.rank), 0);

  const entry: SavedArrangement = {
    id: `layout_${now}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim() || `Arrangement #${maxRank + 1}`,
    rank: maxRank + 1,
    items: items.map((i) => ({ ...i })),
    bedConfig: { ...bedConfig },
    createdAt: now,
    updatedAt: now,
    isDefaultSeed: false,
  };

  await writeAllRaw(db, [entry]);
  const updated = await readAllRaw(db);
  db.close();
  return updated;
}

export async function renameArrangement(
  id: string,
  newName: string,
): Promise<SavedArrangement[]> {
  const trimmed = newName.trim();
  if (!trimmed) return getAllArrangements();

  const db = await openDb();
  const current = await readAllRaw(db);
  const next = current.map((a) =>
    a.id === id ? { ...a, name: trimmed, updatedAt: Date.now() } : a,
  );
  await writeAllRaw(db, next);
  db.close();
  return next.sort((a, b) => a.rank - b.rank);
}

export async function updateArrangementSnapshot(
  id: string,
  items: FurnitureItemState[],
  bedConfig: BedConfig,
): Promise<SavedArrangement[]> {
  const db = await openDb();
  const current = await readAllRaw(db);
  const next = current.map((a) =>
    a.id === id
      ? {
          ...a,
          items: items.map((i) => ({ ...i })),
          bedConfig: { ...bedConfig },
          updatedAt: Date.now(),
        }
      : a,
  );
  await writeAllRaw(db, next);
  db.close();
  return next.sort((a, b) => a.rank - b.rank);
}

export async function reorderArrangements(
  orderedIds: string[],
): Promise<SavedArrangement[]> {
  const db = await openDb();
  const current = await readAllRaw(db);
  const byId = new Map(current.map((a) => [a.id, a]));
  const reordered: SavedArrangement[] = [];

  orderedIds.forEach((id, idx) => {
    const item = byId.get(id);
    if (item) {
      reordered.push({ ...item, rank: idx + 1 });
      byId.delete(id);
    }
  });
  // Append any remaining items safely
  let nextRank = reordered.length + 1;
  byId.forEach((item) => {
    reordered.push({ ...item, rank: nextRank++ });
  });

  await writeAllRaw(db, reordered);
  db.close();
  return reordered;
}

export async function deleteArrangement(id: string): Promise<SavedArrangement[]> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  const remaining = await readAllRaw(db);
  const reindexed = remaining
    .sort((a, b) => a.rank - b.rank)
    .map((a, idx) => ({ ...a, rank: idx + 1 }));
  if (reindexed.length > 0) {
    await writeAllRaw(db, reindexed);
  }
  db.close();
  return reindexed;
}

export async function restoreDefaultArrangements(): Promise<SavedArrangement[]> {
  const db = await openDb();
  const current = await readAllRaw(db);
  const byId = new Map(current.map((a) => [a.id, a]));
  const now = Date.now();
  let nextRank = current.reduce((m, c) => Math.max(m, c.rank), 0) + 1;

  const toWrite: SavedArrangement[] = [];
  for (const seed of OPTIMAL_SEEDS) {
    if (!byId.has(seed.id)) {
      toWrite.push({
        id: seed.id,
        name: seed.name,
        rank: nextRank++,
        items: buildSeededItems(seed),
        bedConfig: seed.bedConfig,
        createdAt: now,
        updatedAt: now,
        isDefaultSeed: true,
      });
    }
  }
  if (toWrite.length > 0) {
    await writeAllRaw(db, toWrite);
  }
  const updated = await readAllRaw(db);
  db.close();
  return updated;
}
