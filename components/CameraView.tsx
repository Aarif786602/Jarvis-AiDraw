
import React, { useRef, useEffect, useState } from 'react';
import { Path, Layer, GestureState, Point } from '../types';

interface CameraViewProps {
  onPoint: (point: { x: number, y: number }, isDrawing: boolean, isErasing: boolean, velocity: number, depth: number) => void;
  onColorChange: () => void;
  activeColor: string;
  layers: Layer[];
  currentPath: Path | null;
  gesture: GestureState;
}

declare const Hands: any;
declare const Camera: any;

export const CameraView: React.FC<CameraViewProps> = ({ 
  onPoint, 
  onColorChange, 
  activeColor, 
  layers, 
  currentPath, 
  gesture 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isPenLifted, setIsPenLifted] = useState(false);
  const isPenLiftedRef = useRef(false);
  
  const pinchPathRef = useRef<Point[]>([]);
  const lastColorChangeTimeRef = useRef(0);
  
  const smoothedPos = useRef({ x: 0, y: 0 });
  const lastPos = useRef({ x: 0, y: 0 });
  const lastTime = useRef(performance.now());
  
  const SMOOTHING = 0.4;

  const layersRef = useRef(layers);
  const currentPathRef = useRef(currentPath);
  const onPointRef = useRef(onPoint);
  const onColorChangeRef = useRef(onColorChange);

  useEffect(() => {
    layersRef.current = layers;
    currentPathRef.current = currentPath;
    onPointRef.current = onPoint;
    onColorChangeRef.current = onColorChange;
  }, [layers, currentPath, onPoint, onColorChange]);

  const detectLoop = (pts: Point[]): boolean => {
    if (pts.length < 25) return false;
    const start = pts[0];
    const end = pts[pts.length - 1];
    const distSE = Math.hypot(start.x - end.x, start.y - end.y);
    if (distSE > 80) return false;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pts.forEach(p => {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
    });
    const w = maxX - minX; const h = maxY - minY;
    if (w < 40 || h < 40) return false;
    const aspectRatio = w / h;
    if (aspectRatio < 0.5 || aspectRatio > 2.0) return false;
    const totalLen = pts.reduce((acc, p, i) => i === 0 ? 0 : acc + Math.hypot(p.x - pts[i-1].x, p.y - pts[i-1].y), 0);
    const perimeter = 2 * Math.PI * ((w + h) / 4);
    return totalLen > perimeter * 0.7;
  };

  useEffect(() => {
    if (!videoRef.current || !canvasRef.current || !drawCanvasRef.current) return;

    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;
    const drawCanvas = drawCanvasRef.current;
    const canvasCtx = canvasElement.getContext('2d', { alpha: false });
    const drawCtx = drawCanvas.getContext('2d');

    const PINCH_THRESHOLD = 0.045;
    const COLOR_CHANGE_DEBOUNCE = 1200;

    const onResults = (results: any) => {
      if (!canvasCtx || !drawCtx) return;
      const width = canvasElement.width;
      const height = canvasElement.height;
      const now = performance.now();
      const dt = now - lastTime.current;
      lastTime.current = now;

      canvasCtx.save();
      canvasCtx.translate(width, 0);
      canvasCtx.scale(-1, 1);
      canvasCtx.drawImage(results.image, 0, 0, width, height);
      canvasCtx.restore();
      canvasCtx.fillStyle = 'rgba(2, 6, 23, 0.4)';
      canvasCtx.fillRect(0, 0, width, height);

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        const thumb = landmarks[4]; const index = landmarks[8];
        const middle = landmarks[12]; const wrist = landmarks[0];
        const depth = Math.hypot(landmarks[5].x - wrist.x, landmarks[5].y - wrist.y);
        const rawX = (1 - index.x) * width;
        const rawY = index.y * height;
        smoothedPos.current.x += (rawX - smoothedPos.current.x) * SMOOTHING;
        smoothedPos.current.y += (rawY - smoothedPos.current.y) * SMOOTHING;
        const x = smoothedPos.current.x; const y = smoothedPos.current.y;
        const vX = (x - lastPos.current.x) / (dt || 1);
        const vY = (y - lastPos.current.y) / (dt || 1);
        const velocity = Math.hypot(vX, vY) * 10;
        lastPos.current = { x, y };
        const indexPinchDist = Math.hypot(index.x - thumb.x, index.y - thumb.y);
        const middlePinchDist = Math.hypot(middle.x - thumb.x, middle.y - thumb.y);
        const isPinchingIndex = indexPinchDist < PINCH_THRESHOLD;
        const isPinchingMiddle = middlePinchDist < PINCH_THRESHOLD;
        isPenLiftedRef.current = isPinchingIndex;
        if (isPenLifted !== isPinchingIndex) {
            setIsPenLifted(isPinchingIndex);
            if (!isPinchingIndex) pinchPathRef.current = [];
        }
        if (isPinchingIndex) {
            pinchPathRef.current.push({ x, y });
            if (pinchPathRef.current.length > 100) pinchPathRef.current.shift();
            if (now - lastColorChangeTimeRef.current > COLOR_CHANGE_DEBOUNCE) {
                if (detectLoop(pinchPathRef.current)) {
                    onColorChangeRef.current();
                    lastColorChangeTimeRef.current = now;
                    pinchPathRef.current = [];
                }
            }
        }
        const isDrawing = !isPinchingIndex && !isPinchingMiddle;
        const isErasing = isPinchingMiddle;
        onPointRef.current({ x, y }, isDrawing, isErasing, velocity, depth);

        canvasCtx.lineWidth = 2;
        canvasCtx.beginPath();
        const reticleRadius = 30 + (isPinchingIndex ? 8 : 0);
        canvasCtx.arc(x, y, reticleRadius, 0, Math.PI * 2);
        const activeReticleColor = isErasing ? '#ef4444' : (isPinchingIndex ? '#64748b' : activeColor);
        canvasCtx.strokeStyle = activeReticleColor;
        if (isPinchingIndex) {
            canvasCtx.setLineDash([5, 5]);
            if (pinchPathRef.current.length > 2) {
                canvasCtx.save(); canvasCtx.beginPath(); canvasCtx.setLineDash([2, 4]);
                canvasCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
                canvasCtx.moveTo(pinchPathRef.current[0].x, pinchPathRef.current[0].y);
                for(let i=1; i<pinchPathRef.current.length; i++) canvasCtx.lineTo(pinchPathRef.current[i].x, pinchPathRef.current[i].y);
                canvasCtx.stroke(); canvasCtx.restore();
            }
        }
        canvasCtx.stroke(); canvasCtx.setLineDash([]);
        const elapsed = now - lastColorChangeTimeRef.current;
        if (elapsed < 600) {
           canvasCtx.beginPath(); canvasCtx.arc(x, y, 80 * (elapsed / 600), 0, Math.PI * 2);
           canvasCtx.strokeStyle = activeColor; canvasCtx.lineWidth = 4 * (1 - elapsed / 600);
           canvasCtx.stroke();
        }
        if (!isPinchingIndex) {
          canvasCtx.lineWidth = 1; canvasCtx.beginPath();
          canvasCtx.moveTo(x, y - 45); canvasCtx.lineTo(x, y - 25);
          canvasCtx.moveTo(x, y + 45); canvasCtx.lineTo(x, y + 25);
          canvasCtx.moveTo(x - 45, y); canvasCtx.lineTo(x - 25, y);
          canvasCtx.moveTo(x + 45, y); canvasCtx.lineTo(x + 25, y);
          canvasCtx.strokeStyle = activeColor; canvasCtx.stroke();
        }
      } else {
        onPointRef.current({ x: 0, y: 0 }, false, false, 0, 0);
        pinchPathRef.current = [];
      }

      drawCtx.clearRect(0, 0, width, height);
      layersRef.current.forEach(layer => {
        if (!layer.isVisible) return;
        drawCtx.globalAlpha = layer.opacity;
        layer.paths.forEach(path => {
          if (!path || !path.points || path.points.length < 2) return;
          drawCtx.beginPath();
          drawCtx.lineCap = 'round'; drawCtx.lineJoin = 'round';
          drawCtx.lineWidth = path.width; drawCtx.strokeStyle = path.color;
          drawCtx.shadowBlur = 10; drawCtx.shadowColor = path.color;
          drawCtx.moveTo(path.points[0].x, path.points[0].y);
          for (let i = 1; i < path.points.length; i++) drawCtx.lineTo(path.points[i].x, path.points[i].y);
          drawCtx.stroke();
        });
      });

      if (currentPathRef.current) {
        const path = currentPathRef.current;
        drawCtx.globalAlpha = 1;
        drawCtx.beginPath();
        drawCtx.lineCap = 'round'; drawCtx.lineJoin = 'round';
        drawCtx.lineWidth = path.width; drawCtx.strokeStyle = path.color;
        drawCtx.shadowBlur = 10; drawCtx.shadowColor = path.color;
        drawCtx.moveTo(path.points[0].x, path.points[0].y);
        for (let i = 1; i < path.points.length; i++) drawCtx.lineTo(path.points[i].x, path.points[i].y);
        drawCtx.stroke();
      }
      drawCtx.shadowBlur = 0; drawCtx.globalAlpha = 1;
    };

    const hands = new Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });
    hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.8, minTrackingConfidence: 0.8 });
    hands.onResults(onResults);
    const camera = new Camera(videoElement, {
      onFrame: async () => { await hands.send({ image: videoElement }); },
      width: 1280, height: 720
    });
    camera.start();
    const handleResize = () => {
      canvasElement.width = window.innerWidth; canvasElement.height = window.innerHeight;
      drawCanvas.width = window.innerWidth; drawCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => { camera.stop(); window.removeEventListener('resize', handleResize); };
  }, [activeColor]);

  return (
    <div className="absolute inset-0 w-full h-full bg-slate-950 overflow-hidden">
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />
      <canvas ref={drawCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-30" />
      <div className="absolute bottom-10 right-10 flex flex-col items-end gap-2 z-50">
        <div className={`px-4 py-2 border-2 rounded-lg font-mono text-[10px] tracking-widest uppercase transition-all duration-300 ${isPenLifted ? 'bg-slate-900 border-slate-700 text-slate-500 shadow-none' : 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]'}`} style={{ borderColor: isPenLifted ? '#334155' : activeColor, color: isPenLifted ? '#64748b' : activeColor }}>
          Status: {!isPenLifted ? 'Tracing Active' : 'Pen Lifted'}
        </div>
        <div className="text-[9px] text-cyan-500/40 uppercase tracking-[0.3em] pr-2 text-right">Pinch to Pause<br/>Loop Circle to Change Color</div>
      </div>
    </div>
  );
};
