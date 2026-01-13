
import React from 'react';
import { GestureState, JarvisMetrics } from '../types';

interface JarvisHUDProps {
  gesture: GestureState;
  pathCount: number;
  activeColor: string;
  metrics: JarvisMetrics;
}

export const JarvisHUD: React.FC<JarvisHUDProps> = ({ gesture, pathCount, activeColor, metrics }) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between z-40">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-cyan-400 rounded-sm rotate-45 animate-pulse shadow-[0_0_15px_rgba(34,211,238,1)]" />
            <h1 className="text-2xl font-black tracking-tighter uppercase italic text-white">Jarvis Mark VII</h1>
          </div>
          <div className="text-[9px] text-cyan-500/60 font-mono uppercase tracking-[0.3em] flex items-center gap-2">
            <span>Core v3.4.9</span>
            <span className="w-1 h-1 rounded-full bg-cyan-500/40" />
            <span>Neural Link Established</span>
          </div>
        </div>
        
        <div className="flex gap-6">
          <div className="hud-border p-3 min-w-[100px] flex flex-col gap-1">
            <span className="text-[9px] uppercase tracking-widest text-cyan-500/60 font-bold">Velocity</span>
            <div className="flex items-end gap-1">
              <span className="text-xl font-mono text-white leading-none">{metrics.velocity.toFixed(1)}</span>
              <span className="text-[9px] mb-0.5 text-cyan-500/40">px/f</span>
            </div>
            <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-cyan-400 transition-all duration-200" style={{ width: `${Math.min(metrics.velocity * 2, 100)}%` }} />
            </div>
          </div>
          <div className="hud-border p-3 min-w-[100px] flex flex-col gap-1">
            <span className="text-[9px] uppercase tracking-widest text-cyan-500/60 font-bold">Precision</span>
            <div className="flex items-end gap-1">
              <span className="text-xl font-mono text-white leading-none">{metrics.precision}%</span>
            </div>
            <div className="flex gap-0.5 mt-1">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-2 h-1 bg-cyan-400/80" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-1/2 left-6 -translate-y-1/2 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="w-1 h-8 bg-cyan-500/40" />
          <div className="w-1 h-2 bg-cyan-500/20" />
          <div className="w-1 h-4 bg-cyan-500/60" />
        </div>
        <div className="text-[8px] vertical-text font-mono text-cyan-500/40 tracking-[0.5em] uppercase">Tactical.Analysis.In.Progress</div>
      </div>

      <div className="flex justify-between items-end">
        <div className="hud-border p-4 max-w-[280px]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-[1px] bg-cyan-500" />
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-cyan-400">Environment Log</span>
          </div>
          <div className="space-y-1.5">
            <p className="text-[9px] text-cyan-500/70 font-mono flex justify-between">
              <span>SCANNER_X:</span> <span className="text-white">OPTIMAL</span>
            </p>
            <p className="text-[9px] text-cyan-500/70 font-mono flex justify-between">
              <span>BUFFER_LOAD:</span> <span className="text-white">{metrics.cpuLoad}</span>
            </p>
            <p className="text-[9px] text-cyan-500/70 font-mono flex justify-between">
              <span>STABILITY:</span> <span className="text-white">{(metrics.neuralStability * 100).toFixed(2)}%</span>
            </p>
            <div className="w-full h-px bg-cyan-500/10 my-1" />
            <p className="text-[9px] text-cyan-500/40 italic">System ready for geometric synthesis.</p>
          </div>
        </div>

        <div className="relative w-48 h-48 flex items-center justify-center">
            <div className="absolute inset-0 border border-cyan-500/10 rounded-full" />
            <div className="absolute inset-2 border-2 border-dashed border-cyan-500/20 rounded-full animate-[spin_20s_linear_infinite]" />
            <div className="absolute inset-8 border border-cyan-500/30 rounded-full animate-[spin_12s_linear_infinite_reverse]" />
            <div className="absolute inset-14 border-t-4 border-cyan-400/40 rounded-full animate-[spin_3s_ease-in-out_infinite]" />
            
            <div className="flex flex-col items-center justify-center z-10">
                <div className="text-[9px] text-cyan-500/60 uppercase font-black tracking-widest mb-1">Status</div>
                <div className="text-2xl font-black font-mono tracking-tighter uppercase transition-colors duration-300" style={{ color: gesture === 'DRAWING' ? activeColor : gesture === 'ERASING' ? '#ef4444' : '#64748b' }}>
                  {gesture}
                </div>
                <div className="text-[8px] text-white/40 mt-1 font-mono">{pathCount} NODES</div>
            </div>
        </div>
      </div>

      <div className="absolute top-0 left-0 w-32 h-32 border-t border-l border-cyan-500/30 m-4 rounded-tl-3xl pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 border-t border-r border-cyan-500/30 m-4 rounded-tr-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 border-b border-l border-cyan-500/30 m-4 rounded-bl-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-b border-r border-cyan-500/30 m-4 rounded-br-3xl pointer-events-none" />
    </div>
  );
};
