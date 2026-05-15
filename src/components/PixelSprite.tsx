import React, { useMemo } from 'react';

interface PixelSpriteProps {
  matrix: number[][];
  palette: string[];
  size?: number; // Total physical width in px
  isAttacking?: boolean;
  isTakingDamage?: boolean;
  isWalking?: boolean;
  isMega?: boolean;
}

/**
 * PixelSprite Engine v2.9 - Final Stability Fix
 * Uses a double-mapped rendering strategy to guarantee grid structure
 * and prevent pixel distortion or element collapse.
 */
export const PixelSprite: React.FC<PixelSpriteProps> = ({ 
  matrix, palette, size = 140, 
  isAttacking, isTakingDamage, isWalking, isMega 
}) => {
  if (!matrix || !matrix[0]) return null;

  const rows = matrix.length;
  const cols = matrix[0].length;
  const primaryColor = palette[1] || palette[0];

  const gridContent = useMemo(() => {
    return matrix.map((row, y) => 
      row.map((pixelValue, x) => {
        const color = pixelValue === 0 ? 'transparent' : (palette[pixelValue] || 'transparent');
        return (
          <div 
            key={`${x}-${y}`} 
            style={{ 
              backgroundColor: color,
              gridColumnStart: x + 1,
              gridRowStart: y + 1,
              width: '100%',
              height: '100%',
              minWidth: '1px',
              minHeight: '1px'
            }} 
          />
        );
      })
    );
  }, [matrix, palette]);

  return (
    <div 
      className={`relative inline-grid gap-0 transition-all duration-200 select-none
        ${isAttacking ? 'animate-lunge' : isWalking ? 'animate-hop' : 'animate-float'}
        ${isTakingDamage ? 'animate-shake' : ''}
      `}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        imageRendering: 'pixelated',
        filter: `
          drop-shadow(0 4px 6px rgba(0,0,0,0.4)) 
          ${isMega ? `drop-shadow(0 0 16px ${primaryColor})` : ''}
          ${isTakingDamage ? 'brightness(2) saturate(0) contrast(2)' : ''}
        `,
      }}
    >
      {gridContent}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes hop {
          0%, 100% { transform: translateY(0) scaleY(1); }
          50% { transform: translateY(-12px) scaleY(1.1); }
        }
        @keyframes lunge {
          0% { transform: scale(1) translateX(0); }
          20% { transform: scale(1.3) translateX(20px); }
          100% { transform: scale(1) translateX(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-float { animation: float 2s ease-in-out infinite; }
        .animate-hop { animation: hop 0.25s ease-out; }
        .animate-lunge { animation: lunge 0.3s ease-in-out; }
        .animate-shake { animation: shake 0.1s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

