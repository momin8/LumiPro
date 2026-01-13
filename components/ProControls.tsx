import React from 'react';
import { CameraSettings, SceneMode } from '../types';
import { Sliders, Sun, Thermometer, User, Monitor, Video, Briefcase, Sparkles, Zap, Lightbulb } from 'lucide-react';

interface ProControlsProps {
  settings: CameraSettings;
  updateSettings: (key: keyof CameraSettings, value: any) => void;
  isOpen: boolean;
  currentScene: SceneMode;
  setScene: (scene: SceneMode) => void;
  onAiAnalyze: () => void;
  isAnalyzing: boolean;
}

const ProControls: React.FC<ProControlsProps> = ({ 
  settings, 
  updateSettings, 
  isOpen,
  currentScene,
  setScene,
  onAiAnalyze,
  isAnalyzing
}) => {
  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-0 bottom-0 w-72 bg-black/90 backdrop-blur-xl border-l border-white/10 p-5 overflow-y-auto z-40 animate-slideIn shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-yellow-500 font-bold uppercase text-sm tracking-wider flex items-center gap-2">
          <Sliders size={16} /> Pro Studio
        </h3>
      </div>

      {/* AI Section */}
      <div className="mb-8">
         <button 
          onClick={onAiAnalyze}
          disabled={isAnalyzing}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-3 text-sm font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-purple-900/20"
        >
          {isAnalyzing ? (
            <span className="animate-pulse">Analyzing Scene...</span>
          ) : (
            <>
              <Sparkles size={16} /> AI Smart Tune
            </>
          )}
        </button>
      </div>

      {/* SMART FACE FILL LIGHT SECTION */}
      <div className="mb-8 p-4 bg-gray-900/50 rounded-xl border border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-white font-semibold text-sm">
            <User size={16} className={settings.faceLightEnabled ? "text-yellow-400" : "text-gray-500"} />
            Smart Face Light
          </div>
          <button 
            onClick={() => updateSettings('faceLightEnabled', !settings.faceLightEnabled)}
            className={`w-10 h-5 rounded-full relative transition-colors ${settings.faceLightEnabled ? 'bg-yellow-500' : 'bg-gray-700'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.faceLightEnabled ? 'left-6' : 'left-1'}`} />
          </button>
        </div>

        {/* Dynamic Slider: Face Strength OR Global Brightness */}
        {settings.faceLightEnabled ? (
          <div className="animate-fadeIn">
            <label className="flex items-center justify-between text-xs text-yellow-500/80 mb-2 font-medium">
              <span className="flex items-center gap-1"><Zap size={12} /> Face Intensity</span>
              <span>{settings.faceLightStrength}%</span>
            </label>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={settings.faceLightStrength}
              onChange={(e) => updateSettings('faceLightStrength', parseInt(e.target.value))}
              className="w-full accent-yellow-500 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        ) : (
          <div className="animate-fadeIn">
             <label className="flex items-center justify-between text-xs text-gray-400 mb-2">
               <span className="flex items-center gap-1"><Lightbulb size={12} /> Global Ring Light</span>
             </label>
             <div className="text-xs text-gray-500 italic text-center py-2">
               Enable Face Light for targeted lighting
             </div>
          </div>
        )}
      </div>

      {/* Standard Sliders */}
      <div className="space-y-6">
        
        {/* Background/Global Brightness */}
        <div>
          <label className="flex items-center justify-between text-xs text-gray-300 mb-2">
            <span className="flex items-center gap-2"><Sun size={14} /> {settings.faceLightEnabled ? 'Background Light' : 'Brightness'}</span>
            <span>{settings.brightness}%</span>
          </label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={settings.brightness}
            onChange={(e) => updateSettings('brightness', parseInt(e.target.value))}
            className="w-full accent-white h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div>
          <label className="flex items-center justify-between text-xs text-gray-300 mb-2">
            <span className="flex items-center gap-2"><Thermometer size={14} /> Color Temp</span>
            <span>{settings.colorTemp}K</span>
          </label>
          <input 
            type="range" 
            min="2000" 
            max="8000" 
            step="100"
            value={settings.colorTemp}
            onChange={(e) => updateSettings('colorTemp', parseInt(e.target.value))}
            className="w-full accent-orange-500 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between mt-1 text-[10px] text-gray-500 font-mono">
            <span>2000K</span>
            <span>8000K</span>
          </div>
        </div>

        <div>
          <label className="flex items-center justify-between text-xs text-gray-300 mb-2">
            <span className="flex items-center gap-2"><Sparkles size={14} /> Beauty Filter</span>
            <span>{settings.beautyLevel}%</span>
          </label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={settings.beautyLevel}
            onChange={(e) => updateSettings('beautyLevel', parseInt(e.target.value))}
            className="w-full accent-pink-500 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      <hr className="my-8 border-white/10" />

      {/* Scenes */}
      <div>
        <h4 className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-4">Quick Scenes</h4>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => setScene(SceneMode.STREAM)}
            className={`p-3 rounded-xl flex flex-col items-center gap-2 text-xs font-medium transition-all ${currentScene === SceneMode.STREAM ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            <Video size={18} /> Stream
          </button>
          <button 
             onClick={() => setScene(SceneMode.MEETING)}
            className={`p-3 rounded-xl flex flex-col items-center gap-2 text-xs font-medium transition-all ${currentScene === SceneMode.MEETING ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            <Briefcase size={18} /> Meeting
          </button>
          <button 
             onClick={() => setScene(SceneMode.MAKEUP)}
            className={`p-3 rounded-xl flex flex-col items-center gap-2 text-xs font-medium transition-all ${currentScene === SceneMode.MAKEUP ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            <User size={18} /> Makeup
          </button>
          <button 
             onClick={() => setScene(SceneMode.DEFAULT)}
            className={`p-3 rounded-xl flex flex-col items-center gap-2 text-xs font-medium transition-all ${currentScene === SceneMode.DEFAULT ? 'bg-white text-black shadow-lg shadow-white/20' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            <Monitor size={18} /> Normal
          </button>
        </div>
      </div>
      
      <div className="mt-8">
        <label className="flex items-center justify-between text-xs text-gray-400">
           <span>Resolution</span>
           <select 
              value={settings.resolution}
              onChange={(e) => updateSettings('resolution', e.target.value)}
              className="bg-gray-800 border-none rounded px-3 py-1.5 text-white text-xs font-bold focus:ring-1 focus:ring-yellow-500"
           >
             <option value="1080p">HD 1080P</option>
             <option value="4K">4K PRO</option>
           </select>
        </label>
      </div>

    </div>
  );
};

export default ProControls;