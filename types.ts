
export interface Point {
  x: number;
  y: number;
}

export interface Path {
  points: Point[];
  color: string;
  width: number;
  isShape?: boolean;
  shapeType?: 'circle' | 'rect' | 'line' | 'raw';
}

export interface Layer {
  id: string;
  name: string;
  paths: Path[];
  isVisible: boolean;
  opacity: number;
}

export type GestureState = 'IDLE' | 'DRAWING' | 'ERASING' | 'ANALYZING';

export interface JarvisMetrics {
  velocity: number;
  precision: number;
  cpuLoad: string;
  neuralStability: number;
}
