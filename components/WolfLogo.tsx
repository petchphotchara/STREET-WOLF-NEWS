
import React from 'react';

interface WolfLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  withGlitch?: boolean;
}

const WolfLogo: React.FC<WolfLogoProps> = ({ size = 'md', className = '', withGlitch = true }) => {
  
  // Size mapping
  const sizeClasses = {
    sm: 'text-2xl',       // Header
    md: 'text-4xl',       // Cards
    lg: 'text-6xl',       // Login
    xl: 'text-6xl md:text-7xl' // Loader
  };

  const fontSize = sizeClasses[size];

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
        
        {/* Main Dark Wolf */}
        <span className={`${fontSize} filter grayscale brightness-75 contrast-125 drop-shadow-[0_0_10px_rgba(59,130,246,0.6)] dark:drop-shadow-[0_0_15px_rgba(0,243,255,0.5)] relative z-10 leading-none`}>
            🐺
        </span>
        
        {/* Glitch Layers */}
        {withGlitch && (
            <>
                {/* Glitch/Ghost Wolf Layer 1 (Cyan offset) */}
                <span 
                    className={`absolute ${fontSize} opacity-40 animate-glitch-1 mix-blend-screen filter grayscale brightness-150 drop-shadow-[2px_0_0_rgba(0,243,255,0.8)] leading-none`} 
                    style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                >
                    🐺
                </span>
                
                {/* Glitch/Ghost Wolf Layer 2 (Pink offset) */}
                <span 
                    className={`absolute ${fontSize} opacity-40 animate-glitch-2 mix-blend-screen filter grayscale brightness-150 drop-shadow-[-2px_0_0_rgba(255,0,255,0.8)] leading-none`} 
                    style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                >
                    🐺
                </span>
            </>
        )}

        {/* Embedded Styles for Glitch Animation */}
        <style>{`
         @keyframes glitch-1 {
            0% { transform: translate(-50%, -50%); }
            20% { transform: translate(calc(-50% - 2px), calc(-50% + 2px)); }
            40% { transform: translate(calc(-50% - 2px), calc(-50% - 2px)); }
            60% { transform: translate(calc(-50% + 2px), calc(-50% + 2px)); }
            80% { transform: translate(calc(-50% + 2px), calc(-50% - 2px)); }
            100% { transform: translate(-50%, -50%); }
         }
         @keyframes glitch-2 {
            0% { transform: translate(-50%, -50%); }
            25% { transform: translate(calc(-50% + 2px), calc(-50% - 1px)); }
            50% { transform: translate(calc(-50% - 2px), calc(-50% + 1px)); }
            75% { transform: translate(calc(-50% + 1px), calc(-50% + 2px)); }
            100% { transform: translate(-50%, -50%); }
         }
         .animate-glitch-1 {
            animation: glitch-1 2.5s infinite linear alternate-reverse;
         }
         .animate-glitch-2 {
            animation: glitch-2 3s infinite linear alternate-reverse;
         }
       `}</style>
    </div>
  );
};

export default WolfLogo;
