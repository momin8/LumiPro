import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Zap, Settings, RefreshCw, Circle, StopCircle, Maximize2, X, ChevronRight, Crown, Aperture } from 'lucide-react';
import { AppMode, CameraSettings, SceneMode } from './types';
import LightingOverlay from './components/LightingOverlay';
import ProControls from './components/ProControls';
import FaceTracker from './components/FaceTracker';
import { analyzeScene } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [mode, setMode] = useState<AppMode>(AppMode.PHOTO);
  const [scene, setScene] = useState<SceneMode>(SceneMode.DEFAULT);
  const [isProPanelOpen, setIsProPanelOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastPhoto, setLastPhoto] = useState<string | null>(null);
  
  // Camera Settings
  const [settings, setSettings] = useState<CameraSettings>({
    brightness: 20,
    colorTemp: 5500,
    beautyLevel: 30,
    faceTracking: true,
    faceLightEnabled: true, // Default ON as per spec
    faceLightStrength: 70,
    resolution: '1080p'
  });

  // Simulated AI Face Coordinates (0-100%)
  const [facePosition, setFacePosition] = useState({ x: 50, y: 50 });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // --- Effects ---

  // Initialize Camera
  useEffect(() => {
    const initCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: settings.resolution === '4K' ? 3840 : 1920 },
            height: { ideal: settings.resolution === '4K' ? 2160 : 1080 },
            facingMode: 'user' // Front camera for "Fill Light" use case
          },
          audio: true
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Camera Error:", err);
        alert("Camera access denied or unavailable.");
      }
    };

    initCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.resolution]);

  // Apply Scene Presets
  useEffect(() => {
    switch (scene) {
      case SceneMode.STREAM:
        setSettings(prev => ({ 
          ...prev, 
          faceLightEnabled: true,
          faceLightStrength: 90,
          brightness: 30, // Background dim
          colorTemp: 5000, 
          beautyLevel: 60 
        }));
        break;
      case SceneMode.MEETING:
        setSettings(prev => ({ 
          ...prev, 
          faceLightEnabled: true,
          faceLightStrength: 60,
          brightness: 40,
          colorTemp: 4000, 
          beautyLevel: 20 
        }));
        break;
      case SceneMode.MAKEUP:
        setSettings(prev => ({ 
          ...prev, 
          faceLightEnabled: true,
          faceLightStrength: 100, // Max face light
          brightness: 20,
          colorTemp: 6000, 
          beautyLevel: 0 // Show details
        }));
        break;
      case SceneMode.DEFAULT:
      default:
        // Do nothing, let user adjust
        break;
    }
  }, [scene]);

  // Simulate Face Tracking Logic (Mocking the AI algorithm)
  useEffect(() => {
    if (!settings.faceTracking && !settings.faceLightEnabled) return;

    // A simple physics simulation to move the "face" smoothly
    let velocityX = 0;
    let velocityY = 0;
    let targetX = 50;
    let targetY = 50;

    const interval = setInterval(() => {
      // Randomly change target every so often to simulate human movement
      if (Math.random() > 0.95) {
        targetX = 30 + Math.random() * 40; // Stay somewhat central
        targetY = 30 + Math.random() * 40;
      }

      // Smooth pursuit
      const dx = targetX - facePosition.x;
      const dy = targetY - facePosition.y;
      
      velocityX += dx * 0.05;
      velocityY += dy * 0.05;
      velocityX *= 0.9; // damping
      velocityY *= 0.9;

      setFacePosition(prev => ({
        x: Math.max(20, Math.min(80, prev.x + velocityX * 0.1)),
        y: Math.max(20, Math.min(80, prev.y + velocityY * 0.1))
      }));

    }, 50);

    return () => clearInterval(interval);
  }, [settings.faceTracking, settings.faceLightEnabled, facePosition]);


  // --- Handlers ---

  const handleUpdateSettings = (key: keyof CameraSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleCapture = () => {
    if (mode === AppMode.VIDEO) {
      setIsRecording(!isRecording);
      return;
    }

    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0);
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        const flash = document.createElement('div');
        flash.className = 'fixed inset-0 bg-white z-50 transition-opacity duration-200';
        document.body.appendChild(flash);
        setTimeout(() => {
          flash.style.opacity = '0';
          setTimeout(() => flash.remove(), 200);
        }, 50);

        const dataUrl = canvas.toDataURL('image/jpeg');
        setLastPhoto(dataUrl);
      }
    }
  };

  const runAiAnalysis = async () => {
    if (!videoRef.current) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoRef.current, 0, 0);
    const base64 = canvas.toDataURL('image/jpeg', 0.8);

    const result = await analyzeScene(base64);
    
    setAiAnalysis(result.suggestion);
    if (result.optimizedSettings) {
      setSettings(prev => ({
        ...prev,
        brightness: result.optimizedSettings.brightness,
        colorTemp: result.optimizedSettings.colorTemp
      }));
    }
    
    setIsAnalyzing(false);
    setTimeout(() => setAiAnalysis(null), 5000);
  };

  // --- Render ---

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex flex-col">
      <canvas ref={canvasRef} className="hidden" />

      {/* --- Viewfinder Area --- */}
      <div className="relative flex-1 bg-gray-900 overflow-hidden flex items-center justify-center">
        
        <video 
          ref={videoRef}
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover transform scale-x-[-1]"
          style={{
            filter: `contrast(${100 + (settings.beautyLevel / 5)}%) brightness(${100 + (settings.beautyLevel / 10)}%) saturate(${100 + (settings.beautyLevel / 10)}%)`
          }}
        />

        {/* AI Face Tracker UI (Dashed Box) */}
        <FaceTracker 
          enabled={settings.faceTracking} 
          position={facePosition}
        />

        {/* Lighting Overlay (Smart Face Light or Global Ring) */}
        <LightingOverlay 
          brightness={settings.brightness} 
          colorTemp={settings.colorTemp} 
          faceLightEnabled={settings.faceLightEnabled}
          faceLightStrength={settings.faceLightStrength}
          facePosition={facePosition}
          enabled={true} 
        />

        {/* AI Toast Message */}
        {aiAnalysis && (
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-black/60 backdrop-blur border border-yellow-500/50 text-yellow-400 px-6 py-3 rounded-full text-sm font-medium z-50 animate-bounce">
            AI: "{aiAnalysis}"
          </div>
        )}

      </div>

      {/* --- Top Controls --- */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-30 bg-gradient-to-b from-black/60 to-transparent">
        <button className="p-2 text-white/80 hover:text-white bg-black/20 rounded-full backdrop-blur">
          <Settings size={24} />
        </button>
        <div className="flex gap-4">
           <div className="px-3 py-1 bg-black/40 backdrop-blur rounded-full text-xs font-bold text-white border border-white/10 uppercase tracking-widest">
              {scene === SceneMode.DEFAULT ? 'AUTO' : scene}
           </div>
           {settings.resolution === '4K' && (
             <div className="px-3 py-1 bg-yellow-500 rounded text-xs font-black text-black uppercase">
               4K PRO
             </div>
           )}
        </div>
        <button 
          onClick={() => setIsProPanelOpen(!isProPanelOpen)}
          className={`p-2 rounded-full backdrop-blur transition-colors ${isProPanelOpen ? 'bg-yellow-500 text-black' : 'text-white/80 bg-black/20 hover:text-white'}`}
        >
          <SlidersIcon isOpen={isProPanelOpen} />
        </button>
      </div>

      {/* --- Pro Panel Backdrop --- */}
      {isProPanelOpen && (
        <div 
          className="absolute inset-0 z-35 bg-transparent"
          onClick={() => setIsProPanelOpen(false)}
        />
      )}

      {/* --- Pro Panel --- */}
      <ProControls 
        isOpen={isProPanelOpen} 
        settings={settings}
        updateSettings={handleUpdateSettings}
        currentScene={scene}
        setScene={setScene}
        onAiAnalyze={runAiAnalysis}
        isAnalyzing={isAnalyzing}
      />

      {/* --- Bottom Controls --- */}
      <div className="relative z-30 pb-safe px-6 pt-6 pb-8 bg-gradient-to-t from-black via-black/80 to-transparent">
        
        <div className="flex justify-center gap-8 mb-6 text-sm font-bold tracking-widest text-gray-400">
          <button 
            onClick={() => setMode(AppMode.VIDEO)}
            className={`${mode === AppMode.VIDEO ? 'text-yellow-500 scale-110' : 'hover:text-white'} transition-all`}
          >
            VIDEO
          </button>
          <button 
            onClick={() => setMode(AppMode.PHOTO)}
            className={`${mode === AppMode.PHOTO ? 'text-yellow-500 scale-110' : 'hover:text-white'} transition-all`}
          >
            PHOTO
          </button>
          <button 
            onClick={() => setMode(AppMode.LIVE)}
            className={`${mode === AppMode.LIVE ? 'text-yellow-500 scale-110' : 'hover:text-white'} transition-all`}
          >
            LIVE
          </button>
        </div>

        <div className="flex items-center justify-between">
          <button className="w-12 h-12 rounded-lg bg-gray-800 border-2 border-white/20 overflow-hidden relative">
            <img 
              src={lastPhoto || "https://picsum.photos/100/100"} 
              className={`object-cover w-full h-full ${lastPhoto ? 'opacity-100' : 'opacity-60'}`} 
              alt="Gallery" 
            />
          </button>

          <button 
            onClick={handleCapture}
            className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all transform active:scale-95 ${
              isRecording 
                ? 'border-red-500 bg-red-500/20' 
                : 'border-white bg-white/10'
            }`}
          >
            {isRecording ? (
               <div className="w-8 h-8 bg-red-500 rounded animate-pulse" />
            ) : (
               <div className="w-16 h-16 bg-white rounded-full" />
            )}
          </button>

          <button className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800/50 text-white hover:bg-gray-700">
            <RefreshCw size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const SlidersIcon = ({ isOpen }: { isOpen: boolean }) => (
   isOpen ? <ChevronRight size={24} /> : <Aperture size={24} />
);

export default App;