
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CameraView } from './components/CameraView';
import { JarvisHUD } from './components/JarvisHUD';
import { VoiceInterface } from './components/VoiceInterface';
import { SettingsPanel } from './components/SettingsPanel';
import { LayerManager } from './components/LayerManager';
import { Path, Layer, GestureState, JarvisMetrics } from './types';
import { Settings, Trash2 } from 'lucide-react';

const COLORS = [
  '#22d3ee', // Cyan
  '#f472b6', // Pink
  '#a855f7', // Purple
  '#22c55e', // Green
  '#fbbf24', // Gold
];

const App: React.FC = () => {
  const [layers, setLayers] = useState<Layer[]>([
    { id: '1', name: 'Background', paths: [], isVisible: true, opacity: 1 }
  ]);
  const [activeLayerId, setActiveLayerId] = useState<string>('1');
  const [currentPath, setCurrentPath] = useState<Path | null>(null);
  const [colorIndex, setColorIndex] = useState(0);
  const [brushSize, setBrushSize] = useState(6);
  const [gesture, setGesture] = useState<GestureState>('IDLE');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isAutofixEnabled, setIsAutofixEnabled] = useState(false);
  const [metrics, setMetrics] = useState<JarvisMetrics>({
    velocity: 0,
    precision: 98.2,
    cpuLoad: '12%',
    neuralStability: 0.99
  });

  const activeColor = COLORS[colorIndex];

  const clearCanvas = useCallback(() => {
    setLayers(prev => prev.map(layer => ({ ...layer, paths: [] })));
    setCurrentPath(null);
  }, []);

  const cycleColor = useCallback(() => {
    setColorIndex(prev => (prev + 1) % COLORS.length);
  }, []);

  const handlePoint = useCallback((point: { x: number, y: number }, isDrawing: boolean, isErasing: boolean, vel: number, depth: number) => {
    setMetrics(prev => ({ 
      ...prev, 
      velocity: vel,
      neuralStability: 0.95 + Math.random() * 0.04
    }));

    if (isErasing) {
      setGesture('ERASING');
      setLayers(prev => prev.map(layer => ({
        ...layer,
        paths: layer.paths.filter(p => 
          p && p.points && !p.points.some(pt => Math.hypot(pt.x - point.x, pt.y - point.y) < 50)
        )
      })));
      return;
    }

    if (isDrawing) {
      setGesture('DRAWING');
      const dynamicWidth = brushSize * (1 + (depth * 2));
      
      setCurrentPath(prev => {
        if (!prev) {
          return { points: [point], color: activeColor, width: dynamicWidth };
        }
        return {
          ...prev,
          points: [...prev.points, point]
        };
      });
    } else {
      setGesture('IDLE');
      setCurrentPath(prev => {
        if (prev && prev.points.length > 2) {
          setLayers(layersPrev => layersPrev.map(layer => 
            layer.id === activeLayerId 
              ? { ...layer, paths: [...layer.paths, prev] }
              : layer
          ));
        }
        return null;
      });
    }
  }, [activeColor, brushSize, activeLayerId]);

  const addLayer = () => {
    const newId = Date.now().toString();
    setLayers(prev => [...prev, {
      id: newId,
      name: `Layer ${prev.length + 1}`,
      paths: [],
      isVisible: true,
      opacity: 1
    }]);
    setActiveLayerId(newId);
  };

  const deleteLayer = (id: string) => {
    if (layers.length <= 1) return;
    setLayers(prev => {
      const filtered = prev.filter(l => l.id !== id);
      if (activeLayerId === id) setActiveLayerId(filtered[filtered.length - 1].id);
      return filtered;
    });
  };

  const toggleLayerVisibility = (id: string) => {
    setLayers(prev => prev.map(l => l.id === id ? { ...l, isVisible: !l.isVisible } : l));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 text-cyan-400 select-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,transparent_100%)] pointer-events-none z-20" />
      
      <CameraView 
        onPoint={handlePoint} 
        onColorChange={cycleColor}
        activeColor={activeColor}
        layers={layers} 
        currentPath={currentPath}
        gesture={gesture}
      />

      <JarvisHUD 
        gesture={gesture} 
        pathCount={layers.reduce((acc, l) => acc + l.paths.length, 0)}
        activeColor={activeColor}
        metrics={metrics}
      />

      <LayerManager 
        layers={layers}
        activeLayerId={activeLayerId}
        onSelectLayer={setActiveLayerId}
        onAddLayer={addLayer}
        onDeleteLayer={deleteLayer}
        onToggleVisibility={toggleLayerVisibility}
      />

      <div className="absolute top-8 left-8 flex flex-col gap-6 z-50">
        <button 
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          className="p-4 bg-slate-900/80 backdrop-blur-xl border border-cyan-500/40 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:bg-cyan-500/30 transition-all group"
        >
          <Settings className="w-6 h-6 group-hover:rotate-90 transition-transform duration-700" />
        </button>
        
        <div className="flex flex-col gap-3 p-3 bg-slate-900/80 backdrop-blur-xl border border-cyan-500/40 rounded-3xl shadow-2xl">
          <button 
            onClick={clearCanvas}
            className="p-4 hover:bg-red-500/30 rounded-2xl transition-all text-red-400"
            title="Wipe Memory"
          >
            <Trash2 className="w-6 h-6" />
          </button>
          <div className="w-full h-px bg-cyan-500/20" />
          <div className="relative group p-1">
            <div 
              className="w-12 h-12 rounded-xl border-2 border-white/20 transition-colors" 
              style={{ backgroundColor: activeColor }} 
            />
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50">
        <VoiceInterface 
          isActive={isRecording} 
          onToggle={() => setIsRecording(!isRecording)}
          canvasPaths={layers.flatMap(l => l.paths)}
        />
      </div>

      {isSettingsOpen && (
        <SettingsPanel 
          onClose={() => setIsSettingsOpen(false)}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          isAutofixEnabled={isAutofixEnabled}
          setIsAutofixEnabled={setIsAutofixEnabled}
        />
      )}

      <div className="absolute inset-0 pointer-events-none z-10 opacity-[0.03]" 
           style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden opacity-30">
        <div className="scanline absolute w-full h-40 top-0" />
      </div>
    </div>
  );
};

export default App;
