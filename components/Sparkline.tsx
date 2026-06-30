
import React, { useMemo } from 'react';

interface SparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  strokeWidth?: number;
  fill?: boolean;
}

const Sparkline: React.FC<SparklineProps> = ({ 
  data, 
  color = '#3b82f6', 
  width = 100, 
  height = 40,
  strokeWidth = 2,
  fill = false
}) => {
  const path = useMemo(() => {
    if (!data || data.length < 2) return '';

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1; // Avoid division by zero

    const points = data.map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const normalizedY = (val - min) / range;
      // Invert Y because SVG coordinates go down
      const y = height - (normalizedY * height); 
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  }, [data, width, height]);

  const fillPath = useMemo(() => {
    if (!path || !fill) return '';
    // Close the path to the bottom corners
    return `${path} L ${width},${height} L 0,${height} Z`;
  }, [path, fill, width, height]);

  if (!data || data.length < 2) return null;

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      {fill && (
        <path d={fillPath} fill={color} fillOpacity={0.15} stroke="none" />
      )}
      <path 
        d={path} 
        fill="none" 
        stroke={color} 
        strokeWidth={strokeWidth} 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      {/* End dot */}
      {/* <circle cx={width} cy={height - ((data[data.length-1] - Math.min(...data))/(Math.max(...data) - Math.min(...data) || 1) * height)} r={strokeWidth} fill={color} /> */}
    </svg>
  );
};

export default Sparkline;
