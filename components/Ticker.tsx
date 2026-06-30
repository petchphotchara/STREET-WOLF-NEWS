
import React, { useEffect, useState, useRef } from 'react';

interface TickerProps {
  value: string | number;
  className?: string;
  duration?: number;
  delay?: number;
}

const Ticker: React.FC<TickerProps> = ({ value, className = "", duration = 800, delay = 0 }) => {
  // Initialize with a safe default depending on type, though usually overwritten immediately by effect
  const [displayValue, setDisplayValue] = useState<string | number>(value); 
  
  // Refs for animation loop
  const startTimeRef = useRef<number | null>(null);
  const startValRef = useRef<number>(0);
  const endValRef = useRef<number>(0);
  const prefixRef = useRef("");
  const suffixRef = useRef("");
  const requestRef = useRef<number>(0);

  useEffect(() => {
    const strVal = String(value);
    
    // Regex breakdown:
    // ^([^0-9.]*)     -> Group 1: Prefix (non-digits/dots, e.g. "$", "+", "-")
    // ([0-9,]+(?:\.[0-9]+)?) -> Group 2: The Number (digits, commas, optional decimal)
    // (.*)$           -> Group 3: Suffix (e.g. "%", " USD")
    const match = strVal.match(/^([^0-9.]*)([0-9,]+(?:\.[0-9]+)?)(.*)$/);

    if (match) {
        prefixRef.current = match[1] || "";
        const numericPart = match[2];
        const cleanNum = parseFloat(numericPart.replace(/,/g, ''));
        suffixRef.current = match[3] || "";
        
        if (!isNaN(cleanNum)) {
            endValRef.current = cleanNum;
            // Start from 0 for that "calculating" feel
            startValRef.current = 0; 

            // Start Animation Loop
            // Cancel previous
            cancelAnimationFrame(requestRef.current);
            startTimeRef.current = null;
            
            // Allow a small delay if needed (cascading effect)
            const timeoutId = setTimeout(() => {
                requestRef.current = requestAnimationFrame(animate);
            }, delay);
            
            return () => {
                clearTimeout(timeoutId);
                cancelAnimationFrame(requestRef.current);
            };
        }
    }
    
    // Fallback if not numeric or no match
    setDisplayValue(value);
    
  }, [value, duration, delay]);

  const animate = (timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
    
    // Ease Out Quart: 1 - (1-x)^4 (Smooth slowdown)
    const ease = 1 - Math.pow(1 - progress, 4);
    
    const current = startValRef.current + (endValRef.current - startValRef.current) * ease;
    
    // Formatting Logic
    const strVal = String(value);
    const numPart = strVal.match(/[0-9,]+(?:\.[0-9]+)?/)?.[0] || "";
    const hasDecimal = numPart.includes('.');
    // Count decimals in original input to preserve precision
    const decimalPlaces = hasDecimal ? numPart.split('.')[1].length : 0;

    let formattedNum = current.toFixed(decimalPlaces);
    
    // Restore commas if original had them
    if (numPart.includes(',')) {
        const parts = formattedNum.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        formattedNum = parts.join('.');
    }

    setDisplayValue(`${prefixRef.current}${formattedNum}${suffixRef.current}`);

    if (progress < 1) {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  return <span className={className}>{displayValue}</span>;
};

export default Ticker;
