export enum AppMode {
  PHOTO = 'PHOTO',
  VIDEO = 'VIDEO',
  LIVE = 'LIVE'
}

export enum SceneMode {
  DEFAULT = 'DEFAULT',
  STREAM = 'STREAM',
  MEETING = 'MEETING',
  MAKEUP = 'MAKEUP'
}

export interface CameraSettings {
  brightness: number; // Global screen overlay opacity (0-100)
  colorTemp: number; // 2000-8000 (Kelvin)
  beautyLevel: number; // 0-100
  faceTracking: boolean; // Toggle for the UI box
  faceLightEnabled: boolean; // Toggle for the Smart Fill Light Algorithm
  faceLightStrength: number; // Specific strength for face light (0-100)
  resolution: '1080p' | '4K';
}

export interface Preset {
  id: string;
  name: string;
  settings: Partial<CameraSettings>;
}

export interface AIAnalysisResult {
  suggestion: string;
  optimizedSettings: {
    brightness: number;
    colorTemp: number;
  };
}