import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';

// ==========================================
// COLOR PALETTE
// ==========================================
const chestColors = [
  'transparent', // 0
  '#2a1610',     // 1: Outline
  '#593117',     // 2: Dark Wood
  '#874b24',     // 3: Mid Wood
  '#bd6a33',     // 4: Light Wood Highlight
  '#b37517',     // 5: Dark Gold
  '#e6a51e',     // 6: Mid Gold
  '#ffdb54',     // 7: Light Gold Highlight
  '#fffacc',     // 8: Magic Glow
  '#140b07'      // 9: Inner Shadow
];

// ==========================================
// MATRICES (32x32)
// ==========================================
const closedChestMatrix = Array.from({ length: 32 }, (_, y) => {
  const row = new Array(32).fill(0);
  if (y > 7 && y < 27) {
    row.fill(1, 4, 28);
    if (y > 8 && y < 26) row.fill(3, 5, 27);
    if (y === 10 || y === 11 || y === 20 || y === 24) row.fill(4, 5, 27);
    if (y === 14 || y === 15 || y === 25) row.fill(2, 5, 27);
    if (y > 8 && y < 26) {
      row.fill(5, 6, 10); row.fill(5, 22, 26);
      row.fill(6, 7, 9);  row.fill(6, 23, 25);
      row[7] = 7; row[23] = 7;
    }
    if (y > 15 && y < 19) {
      row.fill(5, 5, 27); row.fill(6, 5, 27);
      if (y === 16) row.fill(7, 5, 27);
    }
    if (y > 13 && y < 21) {
      row.fill(1, 13, 19); row.fill(5, 14, 18);
      if (y > 14 && y < 20) row.fill(6, 14, 18);
      if (y > 14 && y < 17) row.fill(7, 14, 18);
      if (y === 16 || y === 17) { row[15] = 1; row[16] = 1; }
      if (y === 18) { row[15] = 1; }
    }
    row[4] = 1; row[27] = 1;
  }
  if (y === 7) { row.fill(1, 6, 26); }
  if (y === 8) { row.fill(1, 5, 27); row.fill(4, 6, 26); }
  return row;
});

const openChestMatrix = Array.from({ length: 32 }, (_, y) => {
  const row = new Array(32).fill(0);
  if (y > 1 && y < 18) {
    if (y > 2) row.fill(8, 12, 20);
    if (y > 4) row.fill(7, 10, 22);
    if (y > 6) row.fill(6, 8, 24);
  }
  if (y > 3 && y < 10) {
    row.fill(1, 5, 27);
    if (y > 4) {
      row.fill(2, 6, 26);
      row.fill(5, 7, 9); row.fill(5, 23, 25);
    }
  }
  if (y > 9 && y < 17) {
    row.fill(1, 4, 28); row.fill(9, 5, 27);
    if (y > 12) row.fill(7, 10, 22);
    if (y > 14) row.fill(8, 13, 19);
  }
  if (y > 16 && y < 27) {
    row.fill(1, 4, 28); row.fill(3, 5, 27);
    if (y === 20 || y === 24) row.fill(4, 5, 27);
    if (y === 25) row.fill(2, 5, 27);
    row.fill(5, 6, 10); row.fill(5, 22, 26);
    row.fill(6, 7, 9);  row.fill(6, 23, 25);
    row[7] = 7; row[23] = 7;
    if (y > 16 && y < 21) {
      row.fill(1, 13, 19); row.fill(6, 14, 18);
    }
    row[4] = 1; row[27] = 1;
  }
  return row;
});

export const TreasureScreen: React.FC = () => {
  const { openTreasure, treasureMessage } = useGameStore();
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    // Give it a moment to show the open animation before setting store result
    setTimeout(() => {
      openTreasure();
    }, 500);
  };

  const currentMatrix = isOpen ? openChestMatrix : closedChestMatrix;

  const gridCells = useMemo(() => {
    return currentMatrix.flat().map((pixelValue, i) => {
      const color = chestColors[pixelValue] || 'transparent';
      return <div key={i} style={{ backgroundColor: color, width: '100%', height: '100%' }} />;
    });
  }, [isOpen]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#9ca38f] p-4 font-pixel relative overflow-hidden">
      
      {/* Background Particles when opening */}
      <AnimatePresence>
        {isOpen && (
           <motion.div 
             initial={{ opacity: 0 }} animate={{ opacity: 1 }}
             className="absolute inset-0 z-0 pointer-events-none"
           >
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-yellow-400"
                  initial={{ x: "50%", y: "50%", opacity: 1 }}
                  animate={{ 
                    x: `${Math.random() * 100}%`, 
                    y: `${Math.random() * 100}%`,
                    opacity: 0,
                    scale: 2
                  }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
           </motion.div>
        )}
      </AnimatePresence>

      <div className="z-10 flex flex-col items-center gap-6">
        <motion.div 
          className={`relative w-32 h-32 cursor-pointer transition-all duration-300 ${!isOpen ? 'hover:scale-110 active:scale-95' : 'animate-pulse'}`}
          onClick={handleOpen}
          animate={!isOpen ? { y: [0, -5, 0] } : { scale: [1, 1.05, 1] }}
          transition={!isOpen ? { repeat: Infinity, duration: 2 } : { repeat: Infinity, duration: 0.5 }}
        >
          <div 
            className="w-full h-full inline-grid gap-0"
            style={{
              gridTemplateColumns: `repeat(32, 1fr)`,
              gridTemplateRows: `repeat(32, 1fr)`,
              imageRendering: 'pixelated'
            }}
          >
            {gridCells}
          </div>
        </motion.div>

        <div className="text-center">
          {!isOpen ? (
            <motion.p 
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-black text-[10px] font-black uppercase tracking-widest bg-white/30 px-3 py-1 rounded-full border border-black/10 shadow-sm"
            >
              TAP TO OPEN!
            </motion.p>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center"
            >
              <div className="text-yellow-700 text-[12px] font-black drop-shadow-sm mb-1 uppercase italic">
                {treasureMessage || 'OPENING...'}
              </div>
              <div className="text-black/40 text-[7px] font-bold uppercase animate-pulse">
                Auto-collecting...
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
