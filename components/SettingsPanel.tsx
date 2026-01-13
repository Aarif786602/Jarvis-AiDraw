
import React from 'react';
import { X, Sliders, Hand, Zap, RotateCw } from 'lucide-react';

interface SettingsPanelProps {
  onClose: () => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  isAutofixEnabled: boolean;
  setIsAutofixEnabled: (enabled: boolean) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
  onClose, 
  brushSize, 
  setBrushSize, 
  isAutofixEnabled, 
  setIsAutofixEnabled 
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-xl">
      <div className="bg-slate-900 border border-cyan-500/30 w-full max-w-md rounded-[3rem] p-10 shadow-[0_0_100px_rgba(0,0,0,0.9)] animate-in zoom-in-95 duration-500">
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-cyan-500/10 rounded-3xl border border-cyan-500/20">
              <Sliders className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-widest text-white leading-tight">Configuration</h2>
              <p className="text-[10px] text-cyan-500/50 mt-1 uppercase font-mono tracking-tighter">Neural Interface Mark VII-S</p>
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-slate-800 rounded-full transition-all group">
            <X className="w-6 h-6 text-slate-500 group-hover:rotate-90" />
          </button>
        </div>

        <div className="space-y-12">
          <div className="space-y-5">
            <div className="flex justify-between items-end">
                <label className="text-[10px] uppercase tracking-[0.4em] text-cyan-500/60 font-black">Trace Intensity</label>
                <span className="font-mono text-cyan-400 text-2xl font-black leading-none">{brushSize}px</span>
            </div>
            <input 
                type="range" 
                min="2" 
                max="50" 
                value={brushSize}
                onChange={(e) => setBrushSize(parseInt(e.target.value))}
                className="w-full accent-cyan-400 h-2 bg-slate-800 rounded-full appearance-none cursor-pointer"
            />
          </div>

          <div className="p-8 bg-slate-800/20 rounded-[2.5rem] border border-cyan-500/10">
            <label className="text-[10px] uppercase tracking-[0.3em] text-cyan-500/40 font-black block mb-6">Gesture Operational Mapping</label>
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-3 h-3 rounded-full bg-slate-600 mt-1" />
                <div>
                    <span className="text-slate-200 font-mono text-xs uppercase block">Pinch Index (Hold)</span>
                    <span className="text-cyan-400/60 text-[10px] uppercase font-bold tracking-widest">Pen Lifted / Stop Drawing</span>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-3 h-3 rounded-full bg-cyan-400 mt-1 animate-[spin_2s_linear_infinite]" />
                <div>
                    <span className="text-slate-200 font-mono text-xs uppercase block">Circular Loop (While Pinched)</span>
                    <span className="text-cyan-400 text-[10px] uppercase font-bold tracking-widest">Cycle Holographic Color</span>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-3 h-3 rounded-full bg-red-500 mt-1" />
                <div>
                    <span className="text-slate-400 font-mono text-xs uppercase block">Pinch Middle (Hold)</span>
                    <span className="text-red-400/80 text-[10px] uppercase font-bold tracking-widest">Eraser Matrix</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-cyan-500/5 rounded-3xl border border-cyan-500/10 flex items-center gap-4">
             <Zap className="text-cyan-400 w-5 h-5 shrink-0" />
             <p className="text-[9px] text-slate-400 uppercase tracking-widest leading-relaxed">
               Trace Protocol: <span className="text-cyan-400">Pure Input</span>. Auto-correction algorithms have been offline to preserve raw artistic intent.
             </p>
          </div>

          <button 
            onClick={onClose}
            className="w-full py-6 bg-cyan-500 hover:bg-cyan-400 text-white font-black rounded-3xl shadow-[0_15px_40px_rgba(6,182,212,0.4)] transition-all uppercase tracking-[0.4em] text-[11px] active:scale-[0.97]"
          >
            Commit Changes
          </button>
        </div>
      </div>
    </div>
  );
};
