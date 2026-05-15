import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { PixelSprite } from './PixelSprite';
import { AlertTriangle, Skull } from 'lucide-react';

export const WarningScreen: React.FC = () => {
  const { currentEnemy, isBossBattle } = useGameStore();

  if (!currentEnemy) return null;

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center bg-black overflow-hidden relative p-1 ${isBossBattle ? 'animate-[shake_0.5s_infinite]' : ''}`}>
      {/* Background Flashing Effect */}
      <motion.div 
        className="absolute inset-0 z-0"
        animate={{ 
          backgroundColor: isBossBattle 
            ? ["#000", "#ef4444", "#000", "#7c3aed", "#000"] 
            : ["#000", "#991b1b", "#000"] 
        }}
        transition={{ duration: isBossBattle ? 0.15 : 0.2, repeat: Infinity }}
      />

      <div className="z-10 flex flex-col items-center gap-1 w-full">
        {/* Warning Text */}
        <motion.div 
          animate={{ 
            scale: isBossBattle ? [1, 1.3, 0.95, 1.1, 1] : [1, 1.05, 1],
            rotate: isBossBattle ? [-1, 1, -1, 1, 0] : 0
          }}
          transition={{ duration: isBossBattle ? 0.2 : 0.3, repeat: Infinity }}
          className={`flex items-center gap-1 px-3 py-0.5 font-black italic border-y-2 border-black w-full justify-center shadow-lg ${isBossBattle ? 'bg-red-600 text-white text-[14px]' : 'bg-yellow-400 text-black text-[11px]'}`}
        >
          {isBossBattle ? <Skull size={16} fill="white" /> : <AlertTriangle size={14} fill="black" />}
          {isBossBattle ? 'BOSS!!!' : 'WARNING!'}
          {isBossBattle ? <Skull size={16} fill="white" /> : <AlertTriangle size={14} fill="black" />}
        </motion.div>

        {/* Enemy Silhouette */}
        <div className="relative flex items-center justify-center min-h-[90px]">
          <PixelSprite 
            matrix={currentEnemy.spriteMatrix} 
            palette={currentEnemy.colorPalette}
            size={100}
            isTakingDamage={false} 
          />
          {isBossBattle && (
            <div className="absolute inset-0 bg-red-500/10 mix-blend-overlay animate-pulse" />
          )}
        </div>

        <div className={`text-white font-bold tracking-widest animate-pulse text-center bg-black/50 px-2 py-0.5 rounded border border-white/10 uppercase ${isBossBattle ? 'text-[10px] border-red-500/50 text-red-400' : 'text-[8px]'}`}>
          {isBossBattle ? 'SUPREME ENTITY' : 'ENEMY'} APPROACHING
          <div className={`${isBossBattle ? 'text-[12px]' : 'text-[10px]'} block font-black text-white drop-shadow-[0_2px_2px_rgba(255,0,0,0.8)]`}>
             {currentEnemy.name}
          </div>
        </div>
      </div>


      {/* Decorative Lines */}
      <div className={`absolute top-2 left-0 w-full h-0.5 ${isBossBattle ? 'bg-red-500' : 'bg-yellow-400/30'}`}></div>
      <div className={`absolute bottom-2 left-0 w-full h-0.5 ${isBossBattle ? 'bg-red-500' : 'bg-yellow-400/30'}`}></div>
      
      {isBossBattle && (
        <>
          <div className="absolute top-0 left-[20%] w-[1px] h-full bg-red-500/20 blur-[1px]"></div>
          <div className="absolute top-0 left-[80%] w-[1px] h-full bg-red-500/20 blur-[1px]"></div>
        </>
      )}
    </div>
  );
};
