import React, { ReactNode, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface CyberTooltipProps {
  children: ReactNode;
  content: string;
  position?: 'top' | 'bottom';
}

const CyberTooltip: React.FC<CyberTooltipProps> = ({ children, content, position = 'top' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      // Calculate position relative to viewport
      const top = position === 'top' 
        ? rect.top - 8 // 8px spacing above
        : rect.bottom + 8; // 8px spacing below
      
      setCoords({
        top,
        left: rect.left + rect.width / 2
      });
    }
  };

  const handleMouseEnter = () => {
    updatePosition();
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };
  
  // Close on scroll to prevent detached tooltips (since we use fixed positioning)
  useEffect(() => {
      const handleScroll = () => {
          if(isVisible) setIsVisible(false);
      }
      // Capture scroll events on window to hide tooltip if page scrolls
      window.addEventListener('scroll', handleScroll, true);
      window.addEventListener('resize', handleScroll);
      return () => {
          window.removeEventListener('scroll', handleScroll, true);
          window.removeEventListener('resize', handleScroll);
      }
  }, [isVisible]);

  return (
    <div 
        ref={triggerRef}
        className="relative inline-flex"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
    >
      {children}
      {isVisible && createPortal(
        <div 
          className="fixed z-[9999] px-2 py-1 bg-slate-900 dark:bg-slate-100 
                     text-white dark:text-slate-900 text-[10px] font-bold font-mono whitespace-nowrap 
                     rounded pointer-events-none shadow-[0_0_10px_rgba(0,0,0,0.5)] 
                     dark:shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-opacity duration-200"
          style={{
            top: coords.top,
            left: coords.left,
            transform: `translate(-50%, ${position === 'top' ? '-100%' : '0'})`
          }}
        >
          {content}
          {/* Arrow */}
          <div 
            className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 
                        ${position === 'top' ? 'bottom-[-4px] bg-slate-900 dark:bg-slate-100' : 'top-[-4px] bg-slate-900 dark:bg-slate-100'}`}
          ></div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default CyberTooltip;