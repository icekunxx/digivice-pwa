import React from 'react';
import { useGameStore, getExpRequired } from '../store/useGameStore';
import { evolutionTree } from '../data/evolutionTree';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Sword, History, User, Star } from 'lucide-react';
import type { Stage } from '../data/statFormulas';

export const StatusScreen: React.FC = () => {
  const { 
    digimonId, totalBattles, wins, discipline, mood, 
    battleLogs, currentPath, playerLevel, playerExp,
    currentStage, atk, def
  } = useGameStore();
  
  const currentDigi = evolutionTree[digimonId];
  
  const gates: Record<Stage, { lv: number, wr: number }> = {
    0: { lv: 3, wr: 0 },
    1: { lv: 8, wr: 0.40 },
    2: { lv: 18, wr: 0.55 },
    3: { lv: 33, wr: 0.70 },
    4: { lv: 999, wr: 1.0 }
  };

  const gate = gates[currentStage];
  const winRatio = totalBattles > 0 ? (wins / totalBattles) : 0;
  const reqWinRatio = gate.wr;

  const getMoodText = (m: number) => {
    if (m >= 80) return 'HAPPY';
    if (m >= 50) return 'NORMAL';
    if (m >= 30) return 'SAD';
    return 'GRUMPY';
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="flex flex-col gap-2 p-1 h-full overflow-y-auto custom-scrollbar text-black font-pixel"
    >
      {/* 1. Path & Stage Info */}
      <div className="bg-black/5 p-1 rounded border border-black/10">
        <div className="flex justify-between items-center text-[7px] font-bold uppercase">
           <span className="opacity-60">Path</span>
           <span className={currentPath === 'magic' ? 'text-purple-700' : currentPath === 'defense' ? 'text-blue-700' : 'text-orange-700'}>
             {currentPath}
           </span>
        </div>
        <div className="flex justify-between items-center text-[7px] font-bold uppercase">
           <span className="opacity-60">Stage</span>
           <span>{currentDigi?.stage}</span>
        </div>
      </div>

      {/* 2. Attributes */}
      <div className="space-y-1">
        <div className="flex items-center gap-1 text-[8px] font-bold uppercase opacity-60">
           <Star size={8} /> Attributes
        </div>
        <div className="grid grid-cols-2 gap-1 text-[8px] font-bold">
           <div className="bg-black/5 p-1 rounded flex justify-between">
              <span>ATK</span><span>{atk}</span>
           </div>
           <div className="bg-black/5 p-1 rounded flex justify-between">
              <span>DEF</span><span>{def}</span>
           </div>
           <div className="bg-black/5 p-1 rounded col-span-2 flex justify-between">
              <span>EXP</span><span>{playerExp} / {getExpRequired(playerLevel)}</span>
           </div>
        </div>
      </div>

      {/* 3. Evolution Gate */}
      <div className="space-y-1">
        <div className="flex items-center gap-1 text-[8px] font-bold uppercase opacity-60">
           <Sword size={8} /> Evolution Gate
        </div>
        {currentStage < 4 ? (
          <div className="space-y-1">
            <div className={`flex justify-between items-center px-1.5 py-0.5 rounded ${playerLevel >= gate.lv ? 'bg-green-100 text-green-800' : 'bg-black/5 opacity-80'}`}>
              <div className="flex items-center gap-1">
                {playerLevel >= gate.lv ? <CheckCircle2 size={8} /> : <Circle size={8} />}
                <span className="text-[7px] uppercase">Level</span>
              </div>
              <div className="text-[8px]">{playerLevel}/{gate.lv}</div>
            </div>
            <div className={`flex justify-between items-center px-1.5 py-0.5 rounded ${winRatio >= reqWinRatio ? 'bg-green-100 text-green-800' : 'bg-black/5 opacity-80'}`}>
              <div className="flex items-center gap-1">
                {winRatio >= reqWinRatio ? <CheckCircle2 size={8} /> : <Circle size={8} />}
                <span className="text-[7px] uppercase">Win Rate</span>
              </div>
              <div className="text-[8px]">{Math.round(winRatio * 100)}%/{reqWinRatio * 100}%</div>
            </div>
          </div>
        ) : (
          <div className="text-[7px] italic opacity-40 text-center bg-black/5 p-2 rounded">Ultimate Form Achieved</div>
        )}
      </div>

      {/* 4. Personality */}
      <div className="space-y-1">
        <div className="flex items-center gap-1 text-[8px] font-bold uppercase opacity-60">
           <User size={8} /> Care
        </div>
        <div className="grid grid-cols-2 gap-1 text-[8px] font-bold">
           <div className="bg-black/5 p-1 rounded">DISC: {discipline}%</div>
           <div className="bg-black/5 p-1 rounded">MOOD: {getMoodText(mood)}</div>
        </div>
      </div>

      {/* 5. Recent History */}
      <div className="space-y-1">
        <div className="flex items-center gap-1 text-[8px] font-bold uppercase opacity-60">
           <History size={8} /> History
        </div>
        <div className="flex flex-col gap-0.5">
           {battleLogs.length > 0 ? battleLogs.map((log, i) => (
             <div key={i} className="text-[6px] bg-black/5 p-1 rounded flex justify-between">
                <span className="truncate w-16">vs {log.enemyName}</span>
                <span className={log.result === 'WIN' ? 'text-green-700' : 'text-red-700'}>
                  {log.result} ({log.rounds}R)
                </span>
             </div>
           )) : (
             <div className="text-[6px] italic opacity-30 text-center">No battle data</div>
           )}
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
      `}</style>
    </motion.div>
  );
};
