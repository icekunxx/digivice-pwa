import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { evolutionTree } from '../data/evolutionTree';
import { PixelSprite } from './PixelSprite';

export const EvolutionScreen: React.FC = () => {
  const { digimonId, nextFormId, completeEvolution } = useGameStore();
  
  const currentDigi = evolutionTree[digimonId];
  const nextDigi = nextFormId ? evolutionTree[nextFormId] : null;

  useEffect(() => {
    const timer = setTimeout(() => {
      completeEvolution();
    }, 4000); // กะพริบ 4 วินาที
    return () => clearTimeout(timer);
  }, [completeEvolution]);

  if (!nextDigi) return null;

  return (
    <motion.div 
      className="w-full h-full flex flex-col items-center justify-center bg-[#9ca38f]"
      animate={{
        backgroundColor: ["#9ca38f", "#2b2d24", "#9ca38f"]
      }}
      transition={{
        duration: 0.15,
        repeat: 26,
        ease: "linear"
      }}
    >
      <div className="text-[10px] font-bold mb-2 animate-bounce text-black">DIGIVOLVE!</div>
      
      <div className="flex items-center gap-4">
         <div className="scale-75 opacity-50">
            <PixelSprite matrix={currentDigi.spriteMatrix} palette={currentDigi.colorPalette} size={80} />
         </div>
         <span className="text-[12px] font-bold text-black">→</span>
         <div className="scale-110">
            <PixelSprite matrix={nextDigi.spriteMatrix} palette={nextDigi.colorPalette} size={140} />
         </div>
      </div>

      <div className="mt-4 text-[8px] font-bold text-black uppercase tracking-widest">
        {nextDigi.name}
      </div>

      <div className="mt-2 flex gap-1">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 bg-black"
            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
            transition={{ delay: i * 0.1, repeat: Infinity }}
          />
        ))}
      </div>
    </motion.div>
  );
};
