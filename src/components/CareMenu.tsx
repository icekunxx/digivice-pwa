import React from 'react';
import { useGameStore } from '../store/useGameStore';
import { Utensils, Pill, Bandage, Moon, Sun } from 'lucide-react';

export const CareMenu: React.FC = () => {
  const { 
    feedMeat, feedVitamin, cureInjury, toggleSleep, 
    isSleeping, isBattling, isEvolving, inventory 
  } = useGameStore();

  const isDisabled = isBattling || isEvolving;

  return (
    <div className="flex justify-around w-full py-2 bg-blue-700/50 rounded-xl mt-4 border-2 border-blue-900 shadow-inner">
      {/* Meat Button */}
      <div className="flex flex-col items-center gap-1">
        <button 
          onClick={() => feedMeat('meat')}
          disabled={isDisabled || isSleeping || inventory.meat <= 0}
          className="p-2 bg-yellow-400 rounded-lg border-b-4 border-yellow-600 active:border-b-0 active:translate-y-1 disabled:opacity-50 disabled:grayscale"
        >
          <Utensils size={18} className="text-yellow-900" />
        </button>
        <span className="text-[6px] font-bold text-white">x{inventory.meat}</span>
      </div>

      {/* Vitamin Button */}
      <div className="flex flex-col items-center gap-1">
        <button 
          onClick={feedVitamin}
          disabled={isDisabled || isSleeping || inventory.vitamin <= 0}
          className="p-2 bg-pink-400 rounded-lg border-b-4 border-pink-600 active:border-b-0 active:translate-y-1 disabled:opacity-50 disabled:grayscale"
        >
          <Pill size={18} className="text-pink-900" />
        </button>
        <span className="text-[6px] font-bold text-white">x{inventory.vitamin}</span>
      </div>

      {/* Heal Button */}
      <div className="flex flex-col items-center gap-1">
        <button 
          onClick={cureInjury}
          disabled={isDisabled || isSleeping}
          className="p-2 bg-red-400 rounded-lg border-b-4 border-red-600 active:border-b-0 active:translate-y-1 disabled:opacity-50"
        >
          <Bandage size={18} className="text-red-900" />
        </button>
        <span className="text-[6px] font-bold text-white">HEAL</span>
      </div>

      {/* Sleep Button */}
      <div className="flex flex-col items-center gap-1">
        <button 
          onClick={toggleSleep}
          disabled={isDisabled}
          className="p-2 bg-indigo-400 rounded-lg border-b-4 border-indigo-600 active:border-b-0 active:translate-y-1 disabled:opacity-50"
        >
          {isSleeping ? <Sun size={18} className="text-indigo-900" /> : <Moon size={18} className="text-indigo-900" />}
        </button>
        <span className="text-[6px] font-bold text-white">{isSleeping ? 'WAKE' : 'SLEEP'}</span>
      </div>
    </div>
  );
};
