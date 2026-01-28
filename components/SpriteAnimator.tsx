
import React, { useState, useEffect } from 'react';

interface SpriteAnimatorProps {
  src: string;
  frameCount: number;
  totalRows?: number;
  currentRow?: number; // 0: Down, 1: Right, 2: Up, 3: Left
  fps?: number;
  className?: string;
}

const SpriteAnimator: React.FC<SpriteAnimatorProps> = ({ 
  src, 
  frameCount, 
  totalRows = 1, 
  currentRow = 0, 
  fps = 12, 
  className = "" 
}) => {
  const [currentFrame, setCurrentFrame] = useState(0);

  useEffect(() => {
    if (frameCount <= 1) {
      setCurrentFrame(0);
      return;
    }
    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % frameCount);
    }, 1000 / fps);

    return () => clearInterval(interval);
  }, [frameCount, fps]);

  // Prevent division by zero for percentage calculation
  const posX = frameCount > 1 ? (currentFrame / (frameCount - 1)) * 100 : 0;
  const posY = totalRows > 1 ? (currentRow / (totalRows - 1)) * 100 : 0;

  return (
    <div 
      className={`overflow-hidden relative ${className}`}
      style={{
        width: '100%',
        aspectRatio: '1/1',
        backgroundImage: `url(${src})`,
        backgroundSize: `${frameCount * 100}% ${totalRows * 100}%`,
        backgroundPosition: `${posX}% ${posY}%`,
        imageRendering: 'pixelated',
      }}
    />
  );
};

export default SpriteAnimator;
