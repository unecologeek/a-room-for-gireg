import { Music, SkipForward, Square } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PianoTrackInfo, roomAudio } from './audio/roomAudio';
import { ControlSidebar, SidebarMode } from './components/ControlSidebar';
import { RoomViewport, RoomViewportHandle } from './components/RoomViewport';
import { ScansModal } from './components/ScansModal';
import {
  analyzeRoomLayout,
  clampToRoomCm,
  computeBedOuterDimensions,
  computeSmartWallRotationDeg,
  createInitialFurniture,
  DEFAULT_BED_CONFIG,
} from './data/roomCatalog';
import {
  deleteArrangement,
  getAllArrangements,
  renameArrangement,
  reorderArrangements,
  restoreDefaultArrangements,
  saveNewArrangement,
  updateArrangementSnapshot,
} from './services/layoutsDb';
import {
  BedConfig,
  CameraPreset,
  FurnitureId,
  FurnitureItemState,
  SavedArrangement,
} from './types/room';

const STORAGE_KEY = 'giregs_room_state_v2';

interface PersistedState {
  items: FurnitureItemState[];
  bedConfig: BedConfig;
  showGrid: boolean;
  wallCutaway: boolean;
  snapCm: number;
  compactSidebar: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.items) && parsed.items.length > 0 && parsed.bedConfig) {
        const normalizedBed: BedConfig = {
          ...DEFAULT_BED_CONFIG,
          ...parsed.bedConfig,
        };
        return {
          items: parsed.items.map((item) =>
            item.id === 'bed'
              ? {
                  ...item,
                  heightCm: item.heightCm ?? normalizedBed.heightCm,
                  colorTag: item.colorTag || normalizedBed.frameColor,
                }
              : item,
          ),
          bedConfig: normalizedBed,
          showGrid: parsed.showGrid ?? true,
          wallCutaway: parsed.wallCutaway ?? true,
          snapCm: parsed.snapCm ?? 5,
          compactSidebar: parsed.compactSidebar ?? false,
        };
      }
    }
  } catch {
    // Fallback cleanly to defaults
  }
  return {
    items: createInitialFurniture(),
    bedConfig: DEFAULT_BED_CONFIG,
    showGrid: true,
    wallCutaway: true,
    snapCm: 5,
    compactSidebar: false,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [items, setItems] = useState<FurnitureItemState[]>(initial.items);
  const [bedConfig, setBedConfig] = useState<BedConfig>(initial.bedConfig);
  const [selectedId, setSelectedId] = useState<FurnitureId | null>(null);
  const [activeCamPreset, setActiveCamPreset] = useState<CameraPreset>('iso');
  const [showGrid, setShowGrid] = useState<boolean>(initial.showGrid);
  const [wallCutaway, setWallCutaway] = useState<boolean>(initial.wallCutaway);
  const [snapCm, setSnapCm] = useState<number>(initial.snapCm);
  const [compactSidebar, setCompactSidebar] = useState<boolean>(initial.compactSidebar);
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>('objects');
  const [doorOpenRatio, setDoorOpenRatio] = useState<number>(0.35);
  const [windowOpenRatio, setWindowOpenRatio] = useState<number>(0);
  const [imacVideoPlaying, setImacVideoPlaying] = useState<boolean>(false);
  const [playingPianoTrack, setPlayingPianoTrack] = useState<PianoTrackInfo | null>(null);
  const [scansOpen, setScansOpen] = useState<boolean>(false);

  // IndexedDB Saved Arrangements
  const [savedArrangements, setSavedArrangements] = useState<SavedArrangement[]>([]);
  const [activeArrangementId, setActiveArrangementId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAllArrangements()
      .then((list) => {
        if (active) setSavedArrangements(list);
      })
      .catch(() => {
        // Ignore if IndexedDB blocked
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleDoor = useCallback(() => {
    setDoorOpenRatio((r) => (r > 0.15 ? 0 : 0.95));
  }, []);

  const handleToggleWindow = useCallback(() => {
    setWindowOpenRatio((r) => {
      const next = r > 0.15 ? 0 : 0.92;
      roomAudio.setBirdsActive(next > 0.15);
      return next;
    });
  }, []);

  const handleChangeWindowOpen = useCallback((ratio: number) => {
    setWindowOpenRatio(ratio);
    roomAudio.setBirdsActive(ratio > 0.15);
  }, []);

  useEffect(() => {
    roomAudio.setBirdsActive(windowOpenRatio > 0.15);
  }, [windowOpenRatio]);

  useEffect(() => {
    return () => {
      roomAudio.dispose();
    };
  }, []);

  const handleToggleImacVideo = useCallback(() => {
    setImacVideoPlaying((playing) => !playing);
  }, []);

  const handleTogglePianoMusic = useCallback(() => {
    const track = roomAudio.toggleRandomPianoTrack();
    setPlayingPianoTrack(track);
  }, []);

  const handleNextPianoTrack = useCallback(() => {
    const track = roomAudio.playAnotherRandomTrack();
    setPlayingPianoTrack(track);
  }, []);

  const viewportRef = useRef<RoomViewportHandle>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        items,
        bedConfig,
        showGrid,
        wallCutaway,
        snapCm,
        compactSidebar,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, bedConfig, showGrid, wallCutaway, snapCm, compactSidebar]);

  const collisionReport = useMemo(() => analyzeRoomLayout(items), [items]);

  const handleMoveItem = useCallback(
    (id: FurnitureId, xCm: number, zCm: number, rotationDeg?: number) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextRot =
            rotationDeg !== undefined
              ? rotationDeg
              : item.autoOrient
                ? computeSmartWallRotationDeg(item, xCm, zCm)
                : item.rotationDeg;
          const oriented = { ...item, rotationDeg: nextRot };
          const clamped = clampToRoomCm(oriented, xCm, zCm);
          return { ...oriented, xCm: clamped.xCm, zCm: clamped.zCm };
        }),
      );
    },
    [],
  );

  const handleRotateItem = useCallback((id: FurnitureId, deltaDeg: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextItem = {
          ...item,
          rotationDeg: item.rotationDeg + deltaDeg,
          autoOrient: false,
        };
        const clamped = clampToRoomCm(nextItem, nextItem.xCm, nextItem.zCm);
        return { ...nextItem, xCm: clamped.xCm, zCm: clamped.zCm };
      }),
    );
  }, []);

  const handleSetRotation = useCallback((id: FurnitureId, rotationDeg: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextItem = {
          ...item,
          rotationDeg,
          autoOrient: false,
        };
        const clamped = clampToRoomCm(nextItem, nextItem.xCm, nextItem.zCm);
        return { ...nextItem, xCm: clamped.xCm, zCm: clamped.zCm };
      }),
    );
  }, []);

  const handleToggleAutoOrient = useCallback((id: FurnitureId) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextAuto = !item.autoOrient;
        const updated = { ...item, autoOrient: nextAuto };
        if (nextAuto) {
          const smartRot = computeSmartWallRotationDeg(updated, updated.xCm, updated.zCm);
          const oriented = { ...updated, rotationDeg: smartRot };
          const clamped = clampToRoomCm(oriented, oriented.xCm, oriented.zCm);
          return { ...oriented, xCm: clamped.xCm, zCm: clamped.zCm };
        }
        return updated;
      }),
    );
  }, []);

  const handleToggleVisible = useCallback((id: FurnitureId) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVisible = !item.visible;
        if (!nextVisible && (id === 'imac' || id === 'desk')) {
          setImacVideoPlaying(false);
        }
        if (!nextVisible && id === 'piano') {
          roomAudio.stopPiano();
          setPlayingPianoTrack(null);
        }
        return { ...item, visible: nextVisible };
      }),
    );
  }, []);

  const handleSetAllVisible = useCallback((visible: boolean) => {
    if (!visible) {
      setImacVideoPlaying(false);
      roomAudio.stopPiano();
      setPlayingPianoTrack(null);
    }
    setItems((prev) => prev.map((item) => ({ ...item, visible })));
  }, []);

  const handleUpdateBedConfig = useCallback((nextConfig: BedConfig) => {
    setBedConfig(nextConfig);
    const outer = computeBedOuterDimensions(nextConfig);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== 'bed') return item;
        const updated = {
          ...item,
          widthCm: outer.widthCm,
          depthCm: outer.depthCm,
          heightCm: nextConfig.heightCm,
          colorTag: nextConfig.frameColor,
          visible: true,
        };
        const clamped = clampToRoomCm(updated, updated.xCm, updated.zCm);
        return { ...updated, xCm: clamped.xCm, zCm: clamped.zCm };
      }),
    );
  }, []);

  const handleToggleChauffeuse = useCallback(() => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== 'chauffeuse') return item;
        const updated = { ...item, unfolded: !item.unfolded };
        const clamped = clampToRoomCm(updated, updated.xCm, updated.zCm);
        return { ...updated, xCm: clamped.xCm, zCm: clamped.zCm };
      }),
    );
  }, []);

  // IndexedDB Handlers
  const handleLoadArrangement = useCallback((arrangement: SavedArrangement) => {
    const normalizedBed: BedConfig = {
      ...DEFAULT_BED_CONFIG,
      ...arrangement.bedConfig,
    };
    setBedConfig(normalizedBed);
    setItems(
      arrangement.items.map((i) =>
        i.id === 'bed'
          ? {
              ...i,
              heightCm: i.heightCm || normalizedBed.heightCm,
              colorTag: i.colorTag || normalizedBed.frameColor,
            }
          : { ...i },
      ),
    );
    setActiveArrangementId(arrangement.id);
  }, []);

  const handleSaveArrangement = useCallback(
    async (name: string) => {
      const updated = await saveNewArrangement(name, items, bedConfig);
      setSavedArrangements(updated);
      const newest = updated[updated.length - 1];
      if (newest) setActiveArrangementId(newest.id);
    },
    [items, bedConfig],
  );

  const handleRenameArrangement = useCallback(async (id: string, name: string) => {
    const updated = await renameArrangement(id, name);
    setSavedArrangements(updated);
  }, []);

  const handleUpdateArrangement = useCallback(
    async (id: string) => {
      const updated = await updateArrangementSnapshot(id, items, bedConfig);
      setSavedArrangements(updated);
      setActiveArrangementId(id);
    },
    [items, bedConfig],
  );

  const handleReorderArrangements = useCallback(async (orderedIds: string[]) => {
    const updated = await reorderArrangements(orderedIds);
    setSavedArrangements(updated);
  }, []);

  const handleDeleteArrangement = useCallback(
    async (id: string) => {
      const updated = await deleteArrangement(id);
      setSavedArrangements(updated);
      if (activeArrangementId === id) setActiveArrangementId(null);
    },
    [activeArrangementId],
  );

  const handleRestoreDefaults = useCallback(async () => {
    const updated = await restoreDefaultArrangements();
    setSavedArrangements(updated);
  }, []);

  const handleResetLayout = useCallback(() => {
    const defaults = createInitialFurniture();
    setBedConfig(DEFAULT_BED_CONFIG);
    setItems(defaults);
    setSelectedId(null);
    setActiveArrangementId(null);
    setActiveCamPreset('iso');
    viewportRef.current?.setCameraPreset('iso');
  }, []);

  const handleSelectCamera = (preset: CameraPreset) => {
    setActiveCamPreset(preset);
    viewportRef.current?.setCameraPreset(preset);
  };

  const handleCapturePng = () => {
    const dataUrl = viewportRef.current?.captureScreenshot();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `giregs-room-${bedConfig.mattressWidthCm}x${bedConfig.mattressLengthCm}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'Escape') {
        if (scansOpen) setScansOpen(false);
        else setSelectedId(null);
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        setCompactSidebar((prev) => !prev);
        return;
      }

      if (!selectedId || selectedId === 'imac') return;

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRotateItem(selectedId, 90);
        return;
      }

      const step = snapCm >= 5 ? snapCm : 2;
      const current = items.find((i) => i.id === selectedId);
      if (!current) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleMoveItem(selectedId, current.xCm, current.zCm - step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleMoveItem(selectedId, current.xCm, current.zCm + step);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleMoveItem(selectedId, current.xCm - step, current.zCm);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleMoveItem(selectedId, current.xCm + step, current.zCm);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, items, snapCm, scansOpen, handleMoveItem, handleRotateItem]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#ECEEF2] select-none">
      {/* Full-viewport 3D Scene */}
      <main className="fixed inset-0 w-full h-full">
        <RoomViewport
          ref={viewportRef}
          items={items}
          selectedId={selectedId}
          collisionReport={collisionReport}
          showGrid={showGrid}
          wallCutaway={wallCutaway}
          snapCm={snapCm}
          doorOpenRatio={doorOpenRatio}
          windowOpenRatio={windowOpenRatio}
          imacVideoPlaying={imacVideoPlaying}
          onSelect={(id) => {
            setSelectedId(id);
            if (id !== null) setSidebarMode('objects');
          }}
          onMoveItem={handleMoveItem}
          onToggleDoor={handleToggleDoor}
          onToggleWindow={handleToggleWindow}
          onToggleImacVideo={handleToggleImacVideo}
          onTogglePianoMusic={handleTogglePianoMusic}
        />
      </main>

      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (5 single-line nav links) — Zone 3 (1 Primary CTA) */}
      <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-8 px-6 py-3 bg-white/55 backdrop-blur-md shadow-[0_4px_20px_rgba(15,23,42,0.04)]">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleSelectCamera('iso');
          }}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Gireg&apos;s room
        </a>

        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700"
          aria-label="Vues de la chambre"
        >
          {(
            [
              { id: 'iso', label: 'Vue 3D' },
              { id: 'top', label: 'Vue dessus' },
              { id: 'window', label: 'Côté fenêtre' },
              { id: 'door', label: 'Côté porte' },
            ] as { id: CameraPreset; label: string }[]
          ).map((cam) => {
            const active = activeCamPreset === cam.id;
            return (
              <button
                key={cam.id}
                type="button"
                onClick={() => handleSelectCamera(cam.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-600 text-slate-950'
                    : 'border-transparent hover:text-slate-950 hover:border-slate-400/50'
                }`}
              >
                {cam.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setScansOpen(true)}
            className="py-1 border-b-2 border-transparent hover:text-slate-950 hover:border-slate-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Plans scannés
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex md:hidden items-center gap-1">
            {(
              [
                { id: 'iso', label: '3D' },
                { id: 'top', label: '2D' },
              ] as { id: CameraPreset; label: string }[]
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => handleSelectCamera(cam.id)}
                className={`px-2 py-1 text-xs font-medium rounded-lg ${
                  activeCamPreset === cam.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 bg-white/60'
                }`}
              >
                {cam.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setScansOpen(true)}
              className="px-2 py-1 text-xs font-medium text-slate-700 bg-white/60 rounded-lg"
            >
              Scans
            </button>
          </div>

          <button
            type="button"
            onClick={handleCapturePng}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Capturer PNG
          </button>
        </div>
      </header>

      {/* Glassmorphic Left Vertical Sidebar */}
      <ControlSidebar
        items={items}
        selectedId={selectedId}
        bedConfig={bedConfig}
        collisionReport={collisionReport}
        showGrid={showGrid}
        wallCutaway={wallCutaway}
        snapCm={snapCm}
        compact={compactSidebar}
        sidebarMode={sidebarMode}
        doorOpenRatio={doorOpenRatio}
        windowOpenRatio={windowOpenRatio}
        imacVideoPlaying={imacVideoPlaying}
        playingPianoTrack={playingPianoTrack}
        savedArrangements={savedArrangements}
        activeArrangementId={activeArrangementId}
        onChangeSidebarMode={setSidebarMode}
        onToggleCompact={() => setCompactSidebar((c) => !c)}
        onSelect={setSelectedId}
        onToggleVisible={handleToggleVisible}
        onSetAllVisible={handleSetAllVisible}
        onUpdateBedConfig={handleUpdateBedConfig}
        onRotateItem={handleRotateItem}
        onSetRotation={handleSetRotation}
        onMoveItem={handleMoveItem}
        onToggleChauffeuse={handleToggleChauffeuse}
        onToggleAutoOrient={handleToggleAutoOrient}
        onToggleImacVideo={handleToggleImacVideo}
        onTogglePianoMusic={handleTogglePianoMusic}
        onNextPianoTrack={handleNextPianoTrack}
        onToggleGrid={() => setShowGrid((g) => !g)}
        onToggleWallCutaway={() => setWallCutaway((c) => !c)}
        onChangeSnapCm={setSnapCm}
        onChangeDoorOpen={setDoorOpenRatio}
        onChangeWindowOpen={handleChangeWindowOpen}
        onToggleDoor={handleToggleDoor}
        onToggleWindow={handleToggleWindow}
        onLoadArrangement={handleLoadArrangement}
        onSaveArrangement={handleSaveArrangement}
        onRenameArrangement={handleRenameArrangement}
        onUpdateArrangement={handleUpdateArrangement}
        onReorderArrangements={handleReorderArrangements}
        onDeleteArrangement={handleDeleteArrangement}
        onRestoreDefaults={handleRestoreDefaults}
        onResetLayout={handleResetLayout}
      />

      {playingPianoTrack && (
        <div
          aria-live="polite"
          className="fixed bottom-3 right-3 z-20 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/65 backdrop-blur-md shadow-[0_8px_28px_rgba(15,23,42,0.12)] text-slate-900"
        >
          <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Music className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0 max-w-[190px]">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">
              {playingPianoTrack.artist}
            </div>
            <div className="text-xs font-semibold truncate">{playingPianoTrack.title}</div>
          </div>
          <button
            type="button"
            onClick={handleNextPianoTrack}
            title="Morceau aléatoire suivant"
            aria-label="Morceau aléatoire suivant"
            className="p-1.5 rounded-lg bg-white/75 hover:bg-white text-slate-700 transition-colors cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleTogglePianoMusic}
            title="Arrêter la musique"
            aria-label="Arrêter la musique"
            className="p-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Square className="w-3 h-3" />
          </button>
        </div>
      )}

      <ScansModal open={scansOpen} onClose={() => setScansOpen(false)} />
    </div>
  );
}
