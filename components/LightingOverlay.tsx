import React from 'react';

interface LightingOverlayProps {
  brightness: number; // Global screen brightness (or Background brightness in Face Mode)
  colorTemp: number;
  faceLightEnabled: boolean;
  faceLightStrength: number;
  facePosition: { x: number; y: number };
  enabled: boolean;
}

// Helper to convert Kelvin to RGB
const kelvinToRgb = (kelvin: number): string => {
  const temp = kelvin / 100;
  let r, g, b;

  if (temp <= 66) {
    r = 255;
    g = temp;
    g = 99.4708025861 * Math.log(g) - 161.1195681661;
    if (temp <= 19) {
      b = 0;
    } else {
      b = temp - 10;
      b = 138.5177312231 * Math.log(b) - 305.0447927307;
    }
  } else {
    r = temp - 60;
    r = 329.698727446 * Math.pow(r, -0.1332047592);
    g = temp - 60;
    g = 288.1221695283 * Math.pow(g, -0.0755148492);
    b = 255;
  }

  return `rgb(${Math.min(255, Math.max(0, r))}, ${Math.min(255, Math.max(0, g))}, ${Math.min(255, Math.max(0, b))})`;
};

const LightingOverlay: React.FC<LightingOverlayProps> = ({ 
  brightness, 
  colorTemp, 
  faceLightEnabled,
  faceLightStrength,
  facePosition,
  enabled 
}) => {
  if (!enabled) return null;

  const color = kelvinToRgb(colorTemp);
  const globalOpacity = brightness / 100;
  const faceOpacity = faceLightStrength / 100;

  // --- SMART FACE FILL LIGHT MODE ---
  if (faceLightEnabled) {
    return (
      <div 
        className="absolute inset-0 pointer-events-none transition-colors duration-200 z-10"
        style={{
          // Base layer is the global brightness (usually lower in this mode)
          backgroundColor: `rgba(0,0,0,0)`, 
          // We use a radial gradient to create the "Spotlight" effect on the face
          // Center is based on FacePosition
          // Core area is bright, fading out to the global brightness level
          background: `
            radial-gradient(
              circle at ${facePosition.x}% ${facePosition.y}%, 
              ${color.replace('rgb', 'rgba').replace(')', `, ${faceOpacity})`)} 0%, 
              ${color.replace('rgb', 'rgba').replace(')', `, ${faceOpacity * 0.5})`)} 30%,
              ${color.replace('rgb', 'rgba').replace(')', `, 0)`) } 60%
            )
          `,
          mixBlendMode: 'screen' 
        }}
      >
        {/* Optional: Add a subtle global fill if "brightness" > 0 to prevent pitch black background */}
        {brightness > 0 && (
           <div 
             className="absolute inset-0 w-full h-full"
             style={{
               backgroundColor: color,
               opacity: globalOpacity * 0.3, // much lower influence globally
               mixBlendMode: 'screen'
             }}
           />
        )}
      </div>
    );
  }

  // --- STANDARD GLOBAL RING LIGHT MODE ---
  return (
    <div 
      className="absolute inset-0 pointer-events-none transition-colors duration-300 z-10"
      style={{
        boxShadow: `inset 0 0 ${brightness}px ${brightness / 2}px ${color}`,
        border: `${brightness / 2}px solid ${color}`,
        mixBlendMode: 'screen',
        opacity: globalOpacity
      }}
    />
  );
};

export default LightingOverlay;