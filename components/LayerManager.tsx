
import React from 'react';
import { Layer } from '../types';
import { Layers, Plus, Eye, EyeOff, Trash2, ChevronRight } from 'lucide-react';

interface LayerManagerProps {
  layers: Layer[];
  activeLayerId: string;
  onSelectLayer: (id: string) => void;
  onAddLayer: () => void;
  onDeleteLayer: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

export const LayerManager: React.FC<LayerManagerProps> = ({
  layers,
  activeLayerId,
  onSelectLayer,
  onAddLayer,
  onDeleteLayer,
  onToggleVisibility,
}) => {
  return (
    <div className="absolute top-8 right-8 flex flex-col items-end gap-4 z-50 max-h-[80vh]">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-500/60">Canvas Layers</span>
        <div className="p-3 bg-slate-900/80 backdrop-blur-md border border-cyan-500/40 rounded-full">
          <Layers className="w-5 h-5 text-cyan-400" />
        </div>
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto pr-2 scrollbar-hide">
        {layers.slice().reverse().map((layer) => (
          <div
            key={layer.id}
            onClick={() => onSelectLayer(layer.id)}
            className={`group relative flex items-center gap-4 p-3 rounded-2xl border-2 transition-all cursor-pointer min-w-[200px] ${
              activeLayerId === layer.id
                ? 'bg-cyan-500/10 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.1)]'
                : 'bg-slate-900/60 border-slate-700/50 hover:border-cyan-500/30 backdrop-blur-sm'
            }`}
          >
            <div className="flex-1 flex flex-col gap-0.5">
              <span className={`text-xs font-bold uppercase tracking-widest ${activeLayerId === layer.id ? 'text-cyan-400' : 'text-slate-400'}`}>
                {layer.name}
              </span>
              <span className="text-[8px] font-mono text-cyan-500/30 uppercase">
                {layer.paths.length} Traces
              </span>
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
                className={`p-1.5 rounded-lg transition-colors ${layer.isVisible ? 'text-cyan-400 hover:bg-cyan-400/20' : 'text-slate-600 hover:bg-slate-800'}`}
              >
                {layer.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDeleteLayer(layer.id); }}
                className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {activeLayerId === layer.id && (
              <div className="absolute -left-2 top-1/2 -translate-y-1/2">
                <ChevronRight className="w-4 h-4 text-cyan-400 animate-pulse" />
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={onAddLayer}
        className="mt-4 flex items-center justify-center gap-3 p-4 bg-cyan-500/10 border border-cyan-500/40 rounded-2xl hover:bg-cyan-500/20 transition-all group w-full"
      >
        <Plus className="w-4 h-4 text-cyan-400 group-hover:rotate-90 transition-transform" />
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400">Initialize Layer</span>
      </button>
    </div>
  );
};
