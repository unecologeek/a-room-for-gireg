import {
  AlertTriangle,
  Archive,
  Armchair,
  ArrowDown,
  ArrowUp,
  Award,
  BedDouble,
  BookOpen,
  Check,
  Columns2,
  Compass,
  DoorClosed,
  DoorOpen,
  Eye,
  EyeOff,
  Grid3X3,
  GripVertical,
  Laptop,
  Maximize2,
  Minimize2,
  Monitor,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  SkipForward,
  SlidersHorizontal,
  Sofa,
  Square,
  SquareSplitVertical,
  Trash2,
  X,
} from 'lucide-react';
import { ComponentType, useEffect, useRef, useState } from 'react';
import { PianoTrackInfo } from '../audio/roomAudio';
import {
  BED_COLORS,
  BED_PRESETS,
  computeBedOuterDimensions,
  getEffectiveDimensionsCm,
  getWallDistancesCm,
  SMART_ORIENT_IDS,
} from '../data/roomCatalog';
import {
  BedConfig,
  BedPresetId,
  CollisionReport,
  FurnitureId,
  FurnitureItemState,
  SavedArrangement,
} from '../types/room';

const FURNITURE_ICONS: Record<FurnitureId, ComponentType<{ className?: string }>> = {
  bed: BedDouble,
  desk: Laptop,
  imac: Monitor,
  chair: Armchair,
  wardrobe: DoorClosed,
  chest_shelf: Archive,
  bookcase: BookOpen,
  piano: Music,
  chauffeuse: Sofa,
};

export type SidebarMode = 'objects' | 'favorites';

interface ControlSidebarProps {
  items: FurnitureItemState[];
  selectedId: FurnitureId | null;
  bedConfig: BedConfig;
  collisionReport: CollisionReport;
  showGrid: boolean;
  wallCutaway: boolean;
  snapCm: number;
  compact: boolean;
  sidebarMode: SidebarMode;
  doorOpenRatio: number;
  windowOpenRatio: number;
  imacVideoPlaying: boolean;
  playingPianoTrack: PianoTrackInfo | null;
  savedArrangements: SavedArrangement[];
  activeArrangementId: string | null;
  onChangeSidebarMode: (mode: SidebarMode) => void;
  onToggleCompact: () => void;
  onSelect: (id: FurnitureId | null) => void;
  onToggleVisible: (id: FurnitureId) => void;
  onSetAllVisible: (visible: boolean) => void;
  onUpdateBedConfig: (next: BedConfig) => void;
  onRotateItem: (id: FurnitureId, deltaDeg: number) => void;
  onSetRotation: (id: FurnitureId, rotationDeg: number) => void;
  onMoveItem: (id: FurnitureId, xCm: number, zCm: number) => void;
  onToggleChauffeuse: () => void;
  onToggleAutoOrient: (id: FurnitureId) => void;
  onToggleImacVideo: () => void;
  onTogglePianoMusic: () => void;
  onNextPianoTrack: () => void;
  onToggleGrid: () => void;
  onToggleWallCutaway: () => void;
  onChangeSnapCm: (snap: number) => void;
  onChangeDoorOpen: (ratio: number) => void;
  onChangeWindowOpen: (ratio: number) => void;
  onToggleDoor: () => void;
  onToggleWindow: () => void;
  onLoadArrangement: (arrangement: SavedArrangement) => void;
  onSaveArrangement: (name: string) => void;
  onRenameArrangement: (id: string, name: string) => void;
  onUpdateArrangement: (id: string) => void;
  onReorderArrangements: (orderedIds: string[]) => void;
  onDeleteArrangement: (id: string) => void;
  onRestoreDefaults: () => void;
  onResetLayout: () => void;
}

export function ControlSidebar({
  items,
  selectedId,
  bedConfig,
  collisionReport,
  showGrid,
  wallCutaway,
  snapCm,
  compact,
  sidebarMode,
  doorOpenRatio,
  windowOpenRatio,
  imacVideoPlaying,
  playingPianoTrack,
  savedArrangements,
  activeArrangementId,
  onChangeSidebarMode,
  onToggleCompact,
  onSelect,
  onToggleVisible,
  onSetAllVisible,
  onUpdateBedConfig,
  onRotateItem,
  onSetRotation,
  onMoveItem,
  onToggleChauffeuse,
  onToggleAutoOrient,
  onToggleImacVideo,
  onTogglePianoMusic,
  onNextPianoTrack,
  onToggleGrid,
  onToggleWallCutaway,
  onChangeSnapCm,
  onChangeDoorOpen,
  onChangeWindowOpen,
  onToggleDoor,
  onToggleWindow,
  onLoadArrangement,
  onSaveArrangement,
  onRenameArrangement,
  onUpdateArrangement,
  onReorderArrangements,
  onDeleteArrangement,
  onRestoreDefaults,
  onResetLayout,
}: ControlSidebarProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [draggedFavId, setDraggedFavId] = useState<string | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedId && !compact && sidebarMode === 'objects') {
      scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedId, compact, sidebarMode]);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;
  const bedOuter = computeBedOuterDimensions(bedConfig);

  const hasOverlaps = collisionReport.overlappingIds.size > 0;
  const hasDoorBlocks = collisionReport.doorBlockedIds.size > 0;
  const hasIssues = hasOverlaps || hasDoorBlocks;

  const selectedDims = selectedItem ? getEffectiveDimensionsCm(selectedItem) : null;
  const selectedWalls =
    selectedItem && selectedItem.dockedTo !== 'desk'
      ? getWallDistancesCm(selectedItem)
      : null;

  const handleSelectBedPreset = (presetId: BedPresetId) => {
    const preset = BED_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (presetId === 'custom') {
      onUpdateBedConfig({ ...bedConfig, presetId: 'custom' });
    } else {
      onUpdateBedConfig({
        ...bedConfig,
        presetId,
        mattressWidthCm: preset.mattressWidthCm,
        mattressLengthCm: preset.mattressLengthCm,
      });
    }
  };

  const handleCreateFavorite = (e: React.FormEvent) => {
    e.preventDefault();
    const fallback = `Config lit ${bedConfig.mattressWidthCm}×${bedConfig.mattressLengthCm}`;
    onSaveArrangement(newName.trim() || fallback);
    setNewName('');
  };

  const moveRank = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= savedArrangements.length) return;
    const ids = savedArrangements.map((a) => a.id);
    const [moved] = ids.splice(idx, 1);
    ids.splice(targetIdx, 0, moved);
    onReorderArrangements(ids);
  };

  const handleDropOnFav = (targetId: string) => {
    if (!draggedFavId || draggedFavId === targetId) {
      setDraggedFavId(null);
      return;
    }
    const ids = savedArrangements.map((a) => a.id);
    const fromIdx = ids.indexOf(draggedFavId);
    const toIdx = ids.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggedFavId(null);
      return;
    }
    const [moved] = ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, moved);
    onReorderArrangements(ids);
    setDraggedFavId(null);
  };

  // COMPACT ICON-ONLY SIDEBAR — Visually distinct color-tinted glass zones
  if (compact) {
    return (
      <aside
        aria-label="Contrôles rapides"
        className="fixed z-20 bottom-3 left-3 right-3 md:right-auto md:top-[68px] md:bottom-3 md:w-[56px] flex md:flex-col items-center justify-between gap-2 pointer-events-none"
      >
        {/* ZONE 1: Expand & Top Favorites (Neutral frosted glass) */}
        <div className="pointer-events-auto flex md:flex-col items-center gap-1 p-1.5 rounded-2xl bg-white/65 backdrop-blur-md shadow-[0_6px_24px_rgba(15,23,42,0.08)] shrink-0">
          <button
            type="button"
            onClick={onToggleCompact}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/75 hover:bg-white text-slate-800 transition-colors cursor-pointer"
            title="Déplier le panneau (H)"
            aria-label="Déplier le panneau"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              onChangeSidebarMode('favorites');
              onToggleCompact();
            }}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-amber-700 bg-amber-500/15 hover:bg-amber-500/25 transition-colors cursor-pointer"
            title="Top positions préférées"
            aria-label="Top positions préférées"
          >
            <Award className="w-4 h-4" />
          </button>
        </div>

        {/* ZONE 2: Furniture Item Selection (Clean light frosted glass) */}
        <div
          aria-label="Choix des meubles"
          className="pointer-events-auto flex md:flex-col items-center gap-1 p-1.5 rounded-2xl bg-white/60 backdrop-blur-md shadow-[0_6px_24px_rgba(15,23,42,0.08)] overflow-x-auto md:overflow-y-auto md:overflow-x-hidden thin-scroll max-w-full"
        >
          {items.map((item) => {
            const Icon = FURNITURE_ICONS[item.id];
            const isSelected = selectedId === item.id;
            const hasWarning =
              collisionReport.overlappingIds.has(item.id) ||
              collisionReport.doorBlockedIds.has(item.id);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(isSelected ? null : item.id)}
                title={`${item.shortName}${!item.visible ? ' (masqué)' : ''}`}
                aria-label={item.shortName}
                className={`relative w-9 h-9 flex items-center justify-center rounded-xl transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : hasWarning
                      ? 'bg-amber-500/20 text-amber-800 hover:bg-amber-500/30'
                      : 'text-slate-700 hover:bg-white/80'
                } ${!item.visible ? 'opacity-35' : ''}`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* ZONE 3: Active Item Actions (Distinct cobalt-blue tinted glass capsule) */}
        {selectedItem && (
          <div
            aria-label={`Actions sur ${selectedItem.shortName}`}
            className="pointer-events-auto flex md:flex-col items-center gap-1 p-1.5 rounded-2xl bg-blue-600/22 backdrop-blur-md shadow-[0_6px_24px_rgba(37,99,235,0.16)] shrink-0"
          >
            <button
              type="button"
              onClick={() => onToggleVisible(selectedItem.id)}
              title={
                selectedItem.visible
                  ? `Masquer ${selectedItem.shortName}`
                  : `Afficher ${selectedItem.shortName}`
              }
              aria-label={selectedItem.visible ? 'Masquer' : 'Afficher'}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/85 hover:bg-white text-blue-900 transition-colors cursor-pointer"
            >
              {selectedItem.visible ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {selectedItem.dockedTo !== 'desk' && (
              <button
                type="button"
                onClick={() => onRotateItem(selectedItem.id, 90)}
                title={`Pivoter ${selectedItem.shortName} (+90°)`}
                aria-label="Pivoter +90°"
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/85 hover:bg-white text-blue-900 transition-colors cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            )}

            {selectedItem.id === 'bed' && (
              <button
                type="button"
                onClick={() => {
                  onChangeSidebarMode('objects');
                  onToggleCompact();
                }}
                title="Réglages du lit (largeur, longueur, hauteur, couleur)"
                aria-label="Réglages du lit"
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/85 hover:bg-white text-blue-900 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}

            {selectedItem.id === 'chauffeuse' && (
              <button
                type="button"
                onClick={onToggleChauffeuse}
                title={selectedItem.unfolded ? 'Replier la chauffeuse' : 'Déplier la chauffeuse'}
                aria-label="Plier ou déplier"
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/85 hover:bg-white text-blue-900 transition-colors cursor-pointer"
              >
                {selectedItem.unfolded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}

            {selectedItem.id === 'imac' && (
              <button
                type="button"
                onClick={onToggleImacVideo}
                title={
                  imacVideoPlaying
                    ? 'Arrêter le générique sur l’iMac'
                    : 'Lancer le générique Gireg Noël sur l’iMac'
                }
                aria-label={imacVideoPlaying ? 'Arrêter la vidéo iMac' : 'Lire la vidéo iMac'}
                className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  imacVideoPlaying
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-white/85 hover:bg-white text-blue-900'
                }`}
              >
                {imacVideoPlaying ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>
            )}

            {selectedItem.id === 'piano' && (
              <button
                type="button"
                onClick={onTogglePianoMusic}
                title={
                  playingPianoTrack
                    ? `Arrêter (${playingPianoTrack.artist} · ${playingPianoTrack.title})`
                    : 'Jouer un morceau BTS ou Starmania'
                }
                aria-label={playingPianoTrack ? 'Arrêter le piano' : 'Jouer du piano'}
                className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  playingPianoTrack
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-white/85 hover:bg-white text-blue-900'
                }`}
              >
                {playingPianoTrack ? (
                  <Square className="w-3.5 h-3.5" />
                ) : (
                  <Music className="w-4 h-4" />
                )}
              </button>
            )}

            {SMART_ORIENT_IDS.has(selectedItem.id) && (
              <button
                type="button"
                onClick={() => onToggleAutoOrient(selectedItem.id)}
                title={
                  selectedItem.autoOrient
                    ? 'Orientation auto active'
                    : 'Activer orientation auto'
                }
                aria-label="Orientation automatique"
                className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  selectedItem.autoOrient
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white/75 text-slate-600 hover:bg-white'
                }`}
              >
                <Compass className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* ZONE 4: Room & Environment Tools (Dark-slate tinted glass capsule) */}
        <div
          aria-label="Outils de la pièce"
          className="pointer-events-auto hidden md:flex flex-col items-center gap-1 p-1.5 rounded-2xl bg-slate-900/72 backdrop-blur-md shadow-[0_6px_24px_rgba(15,23,42,0.18)] shrink-0"
        >
          <button
            type="button"
            onClick={onToggleDoor}
            title={doorOpenRatio > 0.1 ? 'Fermer la porte' : 'Ouvrir la porte'}
            aria-label="Animer la porte"
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              doorOpenRatio > 0.1
                ? 'bg-sky-400/25 text-sky-200'
                : 'text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <DoorOpen className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleWindow}
            title={windowOpenRatio > 0.1 ? 'Fermer les fenêtres' : 'Ouvrir les fenêtres'}
            aria-label="Animer les fenêtres"
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              windowOpenRatio > 0.1
                ? 'bg-sky-400/25 text-sky-200'
                : 'text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <Columns2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            title="Grille 50 cm"
            aria-label="Grille 50 cm"
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              showGrid
                ? 'bg-sky-400/25 text-sky-200'
                : 'text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleWallCutaway}
            title={wallCutaway ? 'Coupe auto murs activée' : 'Murs complets'}
            aria-label="Coupe murs"
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              wallCutaway
                ? 'bg-sky-400/25 text-sky-200'
                : 'text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
          >
            <SquareSplitVertical className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onResetLayout}
            title="Réinitialiser la pièce"
            aria-label="Réinitialiser"
            className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </aside>
    );
  }

  // EXPANDED VERTICAL LEFT SIDEBAR (Glassmorphic, zero drawn borders)
  return (
    <aside
      aria-label="Aménagement et réglages"
      className="fixed z-20 bottom-3 left-3 right-3 max-h-[60vh] md:max-h-none md:right-auto md:top-[68px] md:bottom-3 md:w-[316px] flex flex-col rounded-2xl bg-white/60 backdrop-blur-md shadow-[0_10px_36px_rgba(15,23,42,0.1)] overflow-hidden"
    >
      {/* Top Header: Room Status + Compact Mode Toggle */}
      <div className="px-4 pt-3 pb-2 bg-white/30 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 truncate">
              {sidebarMode === 'favorites' ? 'Top positions préférées' : 'Aménagement'}
            </div>
            <div className="text-[11px] text-slate-600 font-mono-nums truncate">
              {hasIssues ? (
                <span className="inline-flex items-center gap-1 text-amber-700 font-sans font-medium">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>{hasOverlaps ? 'Chevauchement' : 'Porte encombrée'}</span>
                </span>
              ) : (
                <span>Espace libre {collisionReport.freeFloorPercent}% · 336×295</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleCompact}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/60 hover:bg-white/90 text-xs font-medium text-slate-700 transition-colors shrink-0 cursor-pointer"
            title="Réduire en barre d'icônes (H)"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Compact</span>
          </button>
        </div>

        {/* Clean Segmented Switch: Objets vs Top Favoris */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-900/5">
          <button
            type="button"
            onClick={() => onChangeSidebarMode('objects')}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              sidebarMode === 'objects'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Meubles
          </button>
          <button
            type="button"
            onClick={() => onChangeSidebarMode('favorites')}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              sidebarMode === 'favorites'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-600" />
            <span>Top ({savedArrangements.length})</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div ref={scrollBodyRef} className="flex-1 overflow-y-auto thin-scroll p-3 space-y-3">
        {sidebarMode === 'favorites' ? (
          /* TOP FAVORITES (IndexedDB) */
          <div className="space-y-3">
            {/* Save Current Arrangement Form */}
            <form onSubmit={handleCreateFavorite} className="p-2.5 rounded-xl bg-white/50 space-y-2">
              <label htmlFor="new-layout-name" className="block text-[11px] font-semibold text-slate-700">
                Enregistrer la disposition actuelle
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="new-layout-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={`Ex : Lit ${bedConfig.mattressWidthCm}×${bedConfig.mattressLengthCm} fenêtre`}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white/80 text-xs text-slate-900 placeholder:text-slate-400 outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors shrink-0 cursor-pointer"
                  title="Enregistrer dans IndexedDB"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Sauver</span>
                </button>
              </div>
            </form>

            {/* Ranked List */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-slate-500">
                  Classement préféré (glisser ou ↑↓)
                </span>
              </div>

              {savedArrangements.map((arr, idx) => {
                const isActive = activeArrangementId === arr.id;
                const isEditing = editingId === arr.id;
                const visibleCount = arr.items.filter((i) => i.visible).length;

                return (
                  <div
                    key={arr.id}
                    draggable={!isEditing}
                    onDragStart={() => setDraggedFavId(arr.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOnFav(arr.id)}
                    onDragEnd={() => setDraggedFavId(null)}
                    className={`group rounded-xl p-2.5 transition-colors ${
                      isActive
                        ? 'bg-blue-600/14'
                        : draggedFavId === arr.id
                          ? 'bg-white/30 opacity-60'
                          : 'bg-white/45 hover:bg-white/75'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {/* Rank & Drag Handle */}
                      <div className="flex flex-col items-center pt-0.5 shrink-0">
                        <span
                          className={`text-xs font-mono-nums font-bold leading-none ${
                            idx === 0
                              ? 'text-amber-600'
                              : idx === 1
                                ? 'text-slate-700'
                                : 'text-slate-500'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <GripVertical className="w-3.5 h-3.5 text-slate-400 mt-1 cursor-grab" />
                      </div>

                      {/* Main Content / Rename */}
                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              autoFocus
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  onRenameArrangement(arr.id, editingName);
                                  setEditingId(null);
                                } else if (e.key === 'Escape') {
                                  setEditingId(null);
                                }
                              }}
                              className="flex-1 min-w-0 px-2 py-1 rounded-md bg-white text-xs text-slate-900 outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                onRenameArrangement(arr.id, editingName);
                                setEditingId(null);
                              }}
                              className="p-1 rounded-md bg-blue-600 text-white cursor-pointer"
                              aria-label="Valider le nom"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onLoadArrangement(arr)}
                            className="w-full text-left cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-slate-900 truncate">
                              {arr.name}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono-nums mt-0.5 truncate">
                              Lit {arr.bedConfig.mattressWidthCm}×{arr.bedConfig.mattressLengthCm} · {visibleCount} meubles
                            </div>
                          </button>
                        )}

                        {/* Compact Action Row */}
                        {!isEditing && (
                          <div className="flex items-center justify-between gap-1 mt-1.5 pt-1">
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveRank(idx, -1)}
                                className="p-1 rounded-md text-slate-600 hover:bg-white/80 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                                title="Monter dans le Top"
                                aria-label="Monter dans le Top"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === savedArrangements.length - 1}
                                onClick={() => moveRank(idx, 1)}
                                className="p-1 rounded-md text-slate-600 hover:bg-white/80 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                                title="Descendre dans le Top"
                                aria-label="Descendre dans le Top"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateArrangement(arr.id)}
                                className="p-1 rounded-md text-slate-600 hover:bg-white/80 hover:text-blue-700 cursor-pointer"
                                title="Mettre à jour avec les positions actuelles"
                                aria-label="Mettre à jour"
                              >
                                <RefreshCw className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(arr.id);
                                  setEditingName(arr.name);
                                }}
                                className="p-1 rounded-md text-slate-600 hover:bg-white/80 hover:text-slate-900 cursor-pointer"
                                title="Renommer"
                                aria-label="Renommer"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteArrangement(arr.id)}
                                className="p-1 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                title="Supprimer"
                                aria-label="Supprimer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={onRestoreDefaults}
                className="w-full py-1.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:underline cursor-pointer"
              >
                Restaurer les 4 suggestions optimales
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE ITEM INFO & SETTINGS (TOP) + OBJECT SELECTION */
          <>
            {/* ZONE 1: ACTIVE ITEM INFO & CONTEXTUAL SETTINGS */}
            {selectedItem && (
              <section
                aria-label={`Réglages : ${selectedItem.shortName}`}
                className="p-3 rounded-xl bg-blue-600/8 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-xs font-semibold text-slate-900 truncate">
                      {selectedItem.name}
                    </h3>
                    <p className="text-[11px] text-slate-600 font-mono-nums">
                      {selectedDims?.widthCm} × {selectedDims?.depthCm} × {selectedDims?.heightCm} cm
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleVisible(selectedItem.id)}
                      className="p-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white/75 transition-colors cursor-pointer"
                      aria-label={selectedItem.visible ? `Masquer ${selectedItem.shortName}` : `Afficher ${selectedItem.shortName}`}
                      title={selectedItem.visible ? 'Masquer' : 'Afficher'}
                    >
                      {selectedItem.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect(null)}
                      className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/75 transition-colors cursor-pointer"
                      aria-label="Fermer les réglages de cet objet"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {selectedWalls && (
                  <div className="grid grid-cols-4 gap-1 text-center bg-white/55 rounded-lg py-1 px-1 font-mono-nums text-[10px] text-slate-600">
                    <div>
                      <span className="text-slate-400 mr-1">N</span>
                      <span className="font-semibold text-slate-800">{selectedWalls.north}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 mr-1">S</span>
                      <span className="font-semibold text-slate-800">{selectedWalls.south}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 mr-1">O</span>
                      <span className="font-semibold text-slate-800">{selectedWalls.west}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 mr-1">E</span>
                      <span className="font-semibold text-slate-800">{selectedWalls.east}</span>
                    </div>
                  </div>
                )}

                {selectedItem.id === 'bed' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-1">
                      {BED_PRESETS.map((preset) => {
                        const active = bedConfig.presetId === preset.id;
                        const shortLabel = preset.label.split('·')[1]?.trim() ?? preset.label;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectBedPreset(preset.id)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors truncate cursor-pointer ${
                              active
                                ? 'bg-blue-600 text-white'
                                : 'bg-white/70 text-slate-700 hover:bg-white'
                            }`}
                          >
                            {shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-700 mb-0.5">
                          <span>Largeur</span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={70}
                              max={180}
                              step={5}
                              value={bedConfig.mattressWidthCm}
                              onChange={(e) => {
                                const v = Math.max(70, Math.min(180, Number(e.target.value) || 90));
                                onUpdateBedConfig({ ...bedConfig, presetId: 'custom', mattressWidthCm: v });
                              }}
                              className="w-12 px-1.5 py-0.5 text-right font-mono-nums text-[11px] bg-white/80 rounded-md outline-none"
                            />
                            <span className="text-slate-500 font-mono-nums">cm</span>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={70}
                          max={180}
                          step={1}
                          value={bedConfig.mattressWidthCm}
                          onChange={(e) =>
                            onUpdateBedConfig({
                              ...bedConfig,
                              presetId: 'custom',
                              mattressWidthCm: Number(e.target.value),
                            })
                          }
                          className="w-full studio-slider"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-700 mb-0.5">
                          <span>Longueur</span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={160}
                              max={220}
                              step={5}
                              value={bedConfig.mattressLengthCm}
                              onChange={(e) => {
                                const v = Math.max(160, Math.min(220, Number(e.target.value) || 190));
                                onUpdateBedConfig({ ...bedConfig, presetId: 'custom', mattressLengthCm: v });
                              }}
                              className="w-12 px-1.5 py-0.5 text-right font-mono-nums text-[11px] bg-white/80 rounded-md outline-none"
                            />
                            <span className="text-slate-500 font-mono-nums">cm</span>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={160}
                          max={220}
                          step={1}
                          value={bedConfig.mattressLengthCm}
                          onChange={(e) =>
                            onUpdateBedConfig({
                              ...bedConfig,
                              presetId: 'custom',
                              mattressLengthCm: Number(e.target.value),
                            })
                          }
                          className="w-full studio-slider"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-700 mb-0.5">
                          <span>Hauteur</span>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={55}
                              max={160}
                              step={1}
                              value={bedConfig.heightCm ?? 92}
                              onChange={(e) => {
                                const v = Math.max(55, Math.min(160, Number(e.target.value) || 92));
                                onUpdateBedConfig({ ...bedConfig, heightCm: v });
                              }}
                              className="w-12 px-1.5 py-0.5 text-right font-mono-nums text-[11px] bg-white/80 rounded-md outline-none"
                            />
                            <span className="text-slate-500 font-mono-nums">cm</span>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={55}
                          max={160}
                          step={1}
                          value={bedConfig.heightCm ?? 92}
                          onChange={(e) =>
                            onUpdateBedConfig({
                              ...bedConfig,
                              heightCm: Number(e.target.value),
                            })
                          }
                          className="w-full studio-slider"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-700 mb-1">
                          <span>Couleur</span>
                          <span className="text-[10px] font-medium text-slate-500 truncate max-w-[120px]">
                            {BED_COLORS.find(
                              (c) =>
                                c.hex.toUpperCase() ===
                                (bedConfig.frameColor ?? '#E5C89B').toUpperCase(),
                            )?.label ?? (bedConfig.frameColor ?? '#E5C89B').toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {BED_COLORS.map((c) => {
                            const active =
                              c.hex.toUpperCase() ===
                              (bedConfig.frameColor ?? '#E5C89B').toUpperCase();
                            return (
                              <button
                                key={c.id}
                                type="button"
                                title={c.label}
                                aria-label={`Couleur ${c.label}`}
                                onClick={() =>
                                  onUpdateBedConfig({ ...bedConfig, frameColor: c.hex })
                                }
                                style={{ backgroundColor: c.hex }}
                                className={`w-6 h-6 rounded-lg transition-transform cursor-pointer shadow-sm ${
                                  active
                                    ? 'ring-2 ring-blue-600 ring-offset-1 scale-105'
                                    : 'hover:scale-105'
                                }`}
                              />
                            );
                          })}
                          <label
                            title="Couleur personnalisée"
                            className="relative w-6 h-6 rounded-lg overflow-hidden bg-gradient-to-tr from-rose-400 via-amber-300 to-sky-400 shadow-sm cursor-pointer hover:scale-105 transition-transform flex items-center justify-center"
                          >
                            <input
                              type="color"
                              value={bedConfig.frameColor ?? '#E5C89B'}
                              onChange={(e) =>
                                onUpdateBedConfig({
                                  ...bedConfig,
                                  frameColor: e.target.value,
                                })
                              }
                              aria-label="Couleur personnalisée du lit"
                              className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                            />
                            <span className="text-[10px] font-bold text-slate-900 pointer-events-none">
                              +
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={bedConfig.includeIkeaFrame}
                        onChange={(e) =>
                          onUpdateBedConfig({ ...bedConfig, includeIkeaFrame: e.target.checked })
                        }
                        className="w-3.5 h-3.5 rounded text-blue-600"
                      />
                      <span>Cadre IKEA (+8 cm) · total {bedOuter.widthCm}×{bedOuter.depthCm}</span>
                    </label>
                  </div>
                )}

                {selectedItem.id === 'chauffeuse' && (
                  <button
                    type="button"
                    onClick={onToggleChauffeuse}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/75 hover:bg-white text-xs font-medium text-slate-800 transition-colors cursor-pointer"
                  >
                    {selectedItem.unfolded ? (
                      <>
                        <Minimize2 className="w-3.5 h-3.5" />
                        <span>Replier (fauteuil 80 cm)</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Déplier (couchage 185 cm)</span>
                      </>
                    )}
                  </button>
                )}

                {selectedItem.id === 'piano' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onTogglePianoMusic}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          playingPianoTrack
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-white/75 hover:bg-white text-slate-800'
                        }`}
                      >
                        {playingPianoTrack ? (
                          <>
                            <Square className="w-3.5 h-3.5" />
                            <span>Arrêter</span>
                          </>
                        ) : (
                          <>
                            <Music className="w-3.5 h-3.5" />
                            <span>Jouer BTS / Starmania</span>
                          </>
                        )}
                      </button>
                      {playingPianoTrack && (
                        <button
                          type="button"
                          onClick={onNextPianoTrack}
                          title="Morceau aléatoire suivant"
                          aria-label="Morceau aléatoire suivant"
                          className="p-2 rounded-lg bg-white/75 hover:bg-white text-slate-700 transition-colors cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {playingPianoTrack
                        ? `En lecture : ${playingPianoTrack.artist} — ${playingPianoTrack.title}`
                        : 'Cliquez sur le clavier en 3D pour jouer un morceau aléatoire (BTS ou Starmania).'}
                    </p>
                  </div>
                )}

                {SMART_ORIENT_IDS.has(selectedItem.id) && (
                  <button
                    type="button"
                    onClick={() => onToggleAutoOrient(selectedItem.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      selectedItem.autoOrient
                        ? 'bg-blue-600/12 text-blue-800'
                        : 'bg-white/60 text-slate-600 hover:bg-white/90'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Compass className="w-3.5 h-3.5" />
                      <span>Orientation auto face pièce</span>
                    </span>
                    <span className="text-[11px] font-semibold">
                      {selectedItem.autoOrient ? 'Actif' : 'Manuel'}
                    </span>
                  </button>
                )}

                {selectedItem.dockedTo === 'desk' && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={onToggleImacVideo}
                      className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        imacVideoPlaying
                          ? 'bg-orange-500 text-white hover:bg-orange-600'
                          : 'bg-white/75 hover:bg-white text-slate-800'
                      }`}
                    >
                      {imacVideoPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5" />
                          <span>Arrêter le générique Gireg Noël</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Lancer le générique Gireg Noël</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Cliquez directement sur l’iMac en 3D pour lancer ou arrêter l’écran. Déplacez le bureau pour repositionner l’ensemble.
                    </p>
                  </div>
                )}

                {selectedItem.dockedTo !== 'desk' && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRotateItem(selectedItem.id, -90)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/70 hover:bg-white text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>-90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRotateItem(selectedItem.id, 90)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/70 hover:bg-white text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>+90°</span>
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                        <span>Angle</span>
                        <span className="font-mono-nums">
                          {Math.round(((selectedItem.rotationDeg % 360) + 360) % 360)}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={355}
                        step={5}
                        value={((selectedItem.rotationDeg % 360) + 360) % 360}
                        onChange={(e) => onSetRotation(selectedItem.id, Number(e.target.value))}
                        className="w-full studio-slider"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center justify-between bg-white/60 rounded-lg px-2 py-1">
                        <span className="text-[10px] text-slate-500 font-mono-nums">X</span>
                        <input
                          type="number"
                          step={1}
                          value={Math.round(selectedItem.xCm)}
                          onChange={(e) =>
                            onMoveItem(selectedItem.id, Number(e.target.value) || 0, selectedItem.zCm)
                          }
                          className="w-14 text-right text-[11px] font-mono-nums bg-transparent outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-between bg-white/60 rounded-lg px-2 py-1">
                        <span className="text-[10px] text-slate-500 font-mono-nums">Z</span>
                        <input
                          type="number"
                          step={1}
                          value={Math.round(selectedItem.zCm)}
                          onChange={(e) =>
                            onMoveItem(selectedItem.id, selectedItem.xCm, Number(e.target.value) || 0)
                          }
                          className="w-14 text-right text-[11px] font-mono-nums bg-transparent outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ZONE 2: FURNITURE SELECTION & VISIBILITY */}
            <section aria-label="Sélection des meubles">
              <div className="flex items-center justify-between px-1 mb-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  Meubles ({items.filter((i) => i.visible).length}/{items.length})
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onSetAllVisible(true)}
                    className="text-blue-700 hover:underline font-medium cursor-pointer"
                  >
                    Tout voir
                  </button>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onSetAllVisible(false)}
                    className="text-slate-600 hover:text-slate-900 hover:underline cursor-pointer"
                  >
                    Masquer
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                {items.map((item) => {
                  const Icon = FURNITURE_ICONS[item.id];
                  const isSelected = selectedId === item.id;
                  const eff = getEffectiveDimensionsCm(item);
                  const isWarn =
                    collisionReport.overlappingIds.has(item.id) ||
                    collisionReport.doorBlockedIds.has(item.id);

                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl transition-colors ${
                        isSelected
                          ? 'bg-blue-600/12 text-slate-900'
                          : isWarn
                            ? 'bg-amber-500/15'
                            : 'hover:bg-white/55'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(isSelected ? null : item.id)}
                        className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-white/60 text-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs font-semibold truncate ${
                              item.visible ? 'text-slate-900' : 'text-slate-400 line-through'
                            }`}
                          >
                            {item.shortName}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono-nums truncate">
                            {eff.widthCm}×{eff.depthCm} cm
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleVisible(item.id)}
                        className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                          item.visible
                            ? 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                            : 'text-slate-400 hover:bg-white/80 hover:text-slate-700'
                        }`}
                        aria-label={item.visible ? `Masquer ${item.shortName}` : `Afficher ${item.shortName}`}
                        title={item.visible ? 'Masquer' : 'Afficher'}
                      >
                        {item.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>

      {/* Footer Tools: Door/Window Animation, Grid, Wall Cutaway, Snap, Reset */}
      <div className="p-3 bg-white/30 space-y-2.5 shrink-0">
        <div className="p-2.5 rounded-xl bg-white/45 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleDoor}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-800 hover:text-blue-700 cursor-pointer shrink-0"
              title="Cliquer pour ouvrir ou fermer la porte"
            >
              <DoorOpen className="w-3.5 h-3.5 text-blue-600" />
              <span>Porte</span>
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(doorOpenRatio * 100)}
              onChange={(e) => onChangeDoorOpen(Number(e.target.value) / 100)}
              aria-label="Ouverture de la porte"
              className="flex-1 studio-slider"
            />
            <span className="w-9 text-right text-[10px] font-mono-nums text-slate-600">
              {Math.round(doorOpenRatio * 90)}°
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleWindow}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-800 hover:text-blue-700 cursor-pointer shrink-0"
              title="Cliquer pour ouvrir ou fermer les fenêtres"
            >
              <Columns2 className="w-3.5 h-3.5 text-sky-600" />
              <span>Fenêtres</span>
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(windowOpenRatio * 100)}
              onChange={(e) => onChangeWindowOpen(Number(e.target.value) / 100)}
              aria-label="Ouverture des fenêtres"
              className="flex-1 studio-slider"
            />
            <span className="w-9 text-right text-[10px] font-mono-nums text-slate-600">
              {Math.round(windowOpenRatio * 95)}°
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={onToggleGrid}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
              showGrid
                ? 'bg-blue-600/15 text-blue-800'
                : 'bg-white/55 text-slate-600 hover:bg-white/85'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>Grille</span>
          </button>

          <button
            type="button"
            onClick={onToggleWallCutaway}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
              wallCutaway
                ? 'bg-blue-600/15 text-blue-800'
                : 'bg-white/55 text-slate-600 hover:bg-white/85'
            }`}
          >
            <SquareSplitVertical className="w-3.5 h-3.5" />
            <span>Coupe</span>
          </button>

          <button
            type="button"
            onClick={onResetLayout}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/55 hover:bg-white/85 text-[11px] font-medium text-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Défaut</span>
          </button>
        </div>

        <div className="flex items-center justify-between px-1 pt-0.5 text-[11px] text-slate-600">
          <span>Pas d’aimantation</span>
          <div className="flex items-center gap-1">
            {[1, 5, 10].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSnapCm(s)}
                className={`px-1.5 py-0.5 rounded font-mono-nums cursor-pointer ${
                  snapCm === s
                    ? 'bg-slate-900 text-white'
                    : 'hover:bg-white/70 text-slate-600'
                }`}
              >
                {s}cm
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
