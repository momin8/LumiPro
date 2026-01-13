import React from 'react';

interface FaceTrackerProps {
  enabled: boolean;
  position: { x: number; y: number };
}

const FaceTracker: React.FC<FaceTrackerProps> = ({ enabled, position }) => {
  if (!enabled) return null;

  return (
    <div 
      className="absolute w-40 h-48 border-2 border-dashed border-white/30 rounded-2xl transition-all duration-100 ease-linear pointer-events-none z-20"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        transform: 'translate(-50%, -50%)',
        // Breathing animation using CSS keyframes or simple transition class
        animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      }}
    >
      {/* Top Label */}
      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-white/20 backdrop-blur px-2 py-0.5 rounded text-[10px] font-medium text-white/80 tracking-widest whitespace-nowrap">
        SMART TRACKING
      </div>
      
      {/* Center point */}
      <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-white/50 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
      
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/60 rounded-tl-lg" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white/60 rounded-tr-lg" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-white/60 rounded-bl-lg" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white/60 rounded-br-lg" />
    </div>
  );
};

export default FaceTracker;