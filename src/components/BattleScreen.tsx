import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { PixelSprite } from './PixelSprite';
import { CardSlashOverlay } from './CardSlashOverlay';
import { Swords, Trophy, Skull } from 'lucide-react';
import { evolutionTree } from '../data/evolutionTree';

export const BattleScreen: React.FC = () => {
  const { 
    currentEnemy, hp, maxHp, enemyHp, enemyMaxHp,
    isSlashingPhase, digimonId, isBossBattle,
    battleResult, resolveBattle, closeBattleResult,
    isPlayerTurn, battleLog
  } = useGameStore();
  
  const currentDigi = evolutionTree[digimonId];
  
  const [gauge, setGauge] = useState(0);
  const [direction, setDirection] = useState(1);

  // Gauge config
  const config = {
    speed: currentDigi.stage === 'MEGA' ? 22 : currentDigi.stage === 'CHAMPION' ? 18 : currentDigi.stage === 'ROOKIE' ? 15 : 12,
    width: currentDigi.stage === 'MEGA' ? 8 : currentDigi.stage === 'CHAMPION' ? 12 : currentDigi.stage === 'ROOKIE' ? 20 : 30
  };

  useEffect(() => {
    if (isSlashingPhase || !isPlayerTurn || battleResult) return;
    const interval = setInterval(() => {
      setGauge((prev) => {
        if (prev >= 100) { setDirection(-1); return 99; }
        if (prev <= 0) { setDirection(1); return 1; }
        return prev + (direction * (config.speed / 10));
      });
    }, 16);
    return () => clearInterval(interval);
  }, [direction, isSlashingPhase, config.speed, isPlayerTurn, battleResult]);

  const handleAttack = () => {
    if (isSlashingPhase || !isPlayerTurn || battleResult) return;
    
    // Calculate Multiplier
    let mult = 1.0;
    const center = 50;
    const dist = Math.abs(gauge - center);
    
    if (dist <= 2.5) mult = 2.0;
    else if (dist <= 7.5) mult = 1.5;
    else if (dist <= 20) mult = 1.0;
    else mult = 0.1;

    resolveBattle(mult);
    setGauge(0);
  };

  return (
    <div className="relative flex flex-col items-center w-full h-full justify-between py-1 overflow-hidden text-black font-pixel">
      <AnimatePresence>
        {isSlashingPhase && !isBossBattle && <CardSlashOverlay />}
      </AnimatePresence>

      {/* ENEMY SECTION */}
      <div className="flex flex-col items-center w-full">
        <div className="w-full bg-black/10 h-1.5 mb-1 relative overflow-hidden shadow-inner">
           <motion.div 
             className={`${isBossBattle ? 'bg-purple-600' : 'bg-red-700'} h-full transition-all duration-500`}
             animate={{ width: `${(enemyHp / enemyMaxHp) * 100}%` }}
           />
        </div>
        <div className="flex justify-around items-center w-full px-2">
           <div className="text-[6px] font-bold uppercase text-black/60 flex items-center gap-1">
              {isBossBattle && <Swords size={8} className="text-purple-800" />}
              {currentEnemy?.name || 'Enemy'}
           </div>
           <div className="text-[6px] font-bold">HP {enemyHp}/{enemyMaxHp}</div>
        </div>
      </div>

      {/* BATTLE INFO / LOG */}
      <div className={`${isBossBattle ? 'bg-purple-900' : 'bg-black/80'} text-white text-[7px] px-2 py-1 w-full text-center leading-tight min-h-[22px] uppercase relative shadow-lg flex items-center justify-center`}>
         {battleLog}
      </div>

      {/* PLAYER SECTION */}
      <div className="flex flex-col items-center w-full relative min-h-0">
        <PixelSprite 
          matrix={currentDigi.spriteMatrix} palette={currentDigi.colorPalette}
          isAttacking={!isPlayerTurn && !battleResult} 
          isTakingDamage={isPlayerTurn && battleLog.includes('ENEMY')}
          isMega={currentDigi.stage === 'MEGA'} size={100}
        />
        
        {/* TIMING GAUGE (Only on player turn) */}
        {!battleResult && isPlayerTurn && !isSlashingPhase && (
          <div className="mt-1 w-full px-4 flex flex-col items-center gap-0.5">
            <div className="relative w-full h-3 bg-gray-800 border border-black overflow-hidden shadow-inner">
                <div className="absolute top-0 h-full bg-white/20 border-x border-white/40" style={{ left: `${50 - config.width/2}%`, width: `${config.width}%` }} />
                <motion.div className="h-full bg-yellow-400" style={{ width: `${gauge}%` }} />
                <div className="absolute left-1/2 top-0 w-0.5 h-full bg-red-500 z-10 opacity-50" />
            </div>
          </div>
        )}

        {/* HP Bar */}
        <div className="flex items-center gap-2 mt-1">
           <div className="w-20 bg-black/10 h-1 relative overflow-hidden rounded-full">
              <motion.div className="h-full bg-green-700" animate={{ width: `${(hp / maxHp) * 100}%` }} />
           </div>
           <div className="text-[7px] font-bold">HP {hp}/{maxHp}</div>
        </div>
      </div>

      {/* RESULT OVERLAY */}
      <AnimatePresence>
        {battleResult && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4 text-center"
          >
             {battleResult === 'WIN' ? (
               <>
                 <Trophy size={32} className="text-yellow-400 mb-2 animate-bounce" />
                 <h2 className="text-yellow-400 text-sm font-black mb-1 italic">VICTORY!</h2>
                 <p className="text-white text-[10px] font-bold mb-4">{battleLog.split('!')[1] || 'EXPERIENCE GAINED'}</p>
               </>
             ) : (
               <>
                 <Skull size={32} className="text-red-500 mb-2 animate-pulse" />
                 <h2 className="text-red-500 text-sm font-black mb-1 italic">DEFEAT...</h2>
                 <p className="text-white text-[10px] font-bold mb-4">RETREATING TO SAFETY</p>
               </>
             )}
             
             <button 
               onClick={closeBattleResult}
               className={`px-6 py-1.5 rounded-lg border-b-4 border-black font-black text-[10px] active:translate-y-1 active:border-b-0 transition-all ${battleResult === 'WIN' ? 'bg-green-500' : 'bg-red-500'}`}
             >
               {battleResult === 'WIN' ? 'COLLECT REWARDS' : 'BACK TO MAP'}
             </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button id="battle-attack-trigger" className="hidden" onClick={handleAttack} />
    </div>
  );
};
