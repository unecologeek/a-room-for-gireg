import { X } from 'lucide-react';

interface ScansModalProps {
  open: boolean;
  onClose: () => void;
}

export function ScansModal({ open, onClose }: ScansModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Plans scannés d'origine"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Relevés et mesures d’origine
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono-nums">
              Chambre 336 × 295 cm · Porte 80 cm · Fenêtre 160 cm · 6 meubles mesurés + équipements
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Fermer les plans scannés"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 overflow-y-auto thin-scroll">
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Plan de la chambre</h3>
              <span className="text-xs text-slate-500 font-mono-nums">336 × 295 cm</span>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 aspect-[4/3]">
              <img
                src="/assets/aistudio/_room_bef71520.webp"
                alt="Scan des mesures de la chambre : 336 cm nord, porte 80 cm + 215 cm ouest, 35 cm + fenêtre 160 cm + 97 cm est"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mur Nord : 336 cm · Mur Ouest : porte 80 cm (ouverture intérieure) + 215 cm ·
              Mur Est : 35 cm + fenêtre 160 cm + 97 cm.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Mesures des meubles</h3>
              <span className="text-xs text-slate-500 font-mono-nums">L × P × H (cm)</span>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 aspect-[4/3]">
              <img
                src="/assets/aistudio/_meubles_2a1dc4ff.webp"
                alt="Scan des mesures des meubles : armoire 80x58x108, colonne tiroirs 60x57x123, piano 95x38x72, bureau 154x62x74, bibliothèque 41x39x147"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Armoire 80×58×108 (portes 30+50) · Colonne 60×57×123 (4 tiroirs de 15 cm) ·
              Bureau 154×62×74 (caissons 60 & 35 cm bleu clair) · Bibliothèque 41×39×147 · Piano E323 95×38×72.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
