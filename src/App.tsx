import { useEffect, useState } from 'react';
import { useGameStore, getExpRequired } from './store/useGameStore';
import { Pedometer } from './components/Pedometer';
import { Digimon } from './components/Digimon';
import { BattleScreen } from './components/BattleScreen';
import { EvolutionScreen } from './components/EvolutionScreen';
import { TreasureScreen } from './components/TreasureScreen';
import { WarningScreen } from './components/WarningScreen';
import { StatusScreen } from './components/StatusScreen';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Skull, Utensils, Pill, Bandage, Moon, Sun, Smile, FrownIcon, AlertTriangle } from 'lucide-react';
import { evolutionTree } from './data/evolutionTree';
import { areas } from './data/areas';

function App() {
  const { 
    distanceRemaining, currentArea, playerLevel, playerExp, isBattling, isEvolving, isFindingTreasure, isWarning, isLevelingUp,
    addStep, digimonId, mood, isInjured, isSleeping, consecutiveDefeats,
    feedMeat, feedVitamin, cureInjury, toggleSleep, playWithDigimon, scoldDigimon, checkDailyLogin, inventory,
    battleResult, closeBattleResult, hp, maxHp, hunger
  } = useGameStore();

  const [showStatus, setShowStatus] = useState(false);
  const [isPlayingAnim, setIsPlayingAnim] = useState(false);

  // INITIAL LOAD: Check Daily Login
  useEffect(() => {
    checkDailyLogin();
  }, [checkDailyLogin]);

  // FORCE RESET LOGIC
  useEffect(() => {
    const checkKey = 'digivice-reset-v50-distance-fix';
    if (!localStorage.getItem(checkKey)) {
      localStorage.clear();
      localStorage.setItem(checkKey, 'true');
      window.location.reload();
    }
  }, []);

  const handleActionButton = () => {
    if (battleResult) {
      closeBattleResult();
      return;
    }
    if (isBattling) {
      const btn = document.getElementById('battle-attack-trigger');
      btn?.click();
    }
  };

  const handlePlay = () => {
    if (isBattling || isSleeping || isEvolving) return;
    playWithDigimon();
    setIsPlayingAnim(true);
    setTimeout(() => setIsPlayingAnim(false), 2000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEvolving || isWarning || isLevelingUp) return;
      switch(e.key.toLowerCase()) {
        case 'a': handleActionButton(); break;
        case 's': if (!isBattling && !isSleeping && !isFindingTreasure) addStep(); break;
        case 'c': setShowStatus(prev => !prev); break;
        case '1': feedMeat('meat'); break;
        case '2': feedVitamin(); break;
        case '3': scoldDigimon(); break;
        case '4': handlePlay(); break;
        case '5': cureInjury(); break;
        case '6': toggleSleep(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBattling, isSleeping, isFindingTreasure, isEvolving, isWarning, isLevelingUp, addStep, feedMeat, feedVitamin, cureInjury, toggleSleep, playWithDigimon, scoldDigimon, battleResult, closeBattleResult]);

  // REAL-TIME HUNGER CHECK
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isSleeping && !isBattling && !isEvolving) {
        const state = useGameStore.getState();
        const now = Date.now();
        if ((now - state.lastHungerTime) >= 1200000) {
           // We don't call addStep here anymore, we just trigger hunger decay
           // or we let addStep handle it via real pedometer later.
           // For now, let's just update the timestamp to prevent spam.
        }
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [isSleeping, isBattling, isEvolving]);

  const currentDigi = evolutionTree[digimonId];
  const currentAreaData = currentArea > 5 ? { name: "Endless Loop" } : areas[currentArea - 1];

  // EXP Logic
  const reqExp = getExpRequired(playerLevel);
  const filledBlocks = Math.floor((playerExp / reqExp) * 10);
  
  // Evolution Thresholds
  const thresholds = [3, 8, 18, 33];
  const isEvoNear = thresholds.includes(playerLevel + 1);
  const expColor = isEvoNear ? '#FFD700' : '#00FF41';

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 select-none font-pixel overflow-hidden">
      
      {/* Evolution Flash Effect */}
      <AnimatePresence>
        {isEvolving && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0, 1, 0] }}
            transition={{ duration: 1.5 }}
            className="fixed inset-0 bg-white z-[100] pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Hardware Shell */}
      <div className="w-full max-w-sm bg-gray-300 rounded-[3rem] border-b-8 border-gray-400 p-4 flex flex-col items-center shadow-2xl relative gap-6">
        
        <div className="absolute top-2 left-10 text-[6px] text-black/20 font-bold uppercase tracking-widest pointer-events-none">BUILD v56-STABLE</div>
        
        {/* Speaker Row */}
        <div className="flex gap-2 justify-center opacity-40">
          <div className="w-2 h-8 bg-gray-600 rounded-full shadow-inner"></div>
          <div className="w-2 h-8 bg-gray-600 rounded-full shadow-inner"></div>
          <div className="w-2 h-8 bg-gray-600 rounded-full shadow-inner"></div>
        </div>

        {/* LCD Screen Container */}
        <div className={`w-[96%] aspect-square bg-[#9ca987] border-8 border-gray-800 rounded-lg p-3 flex flex-col justify-between shadow-inner relative overflow-hidden text-black transition-all duration-700 ${isSleeping ? 'brightness-50 grayscale' : ''}`}>

          <Pedometer />
          
          {/* Top Information Bar (HUD) */}
          <div className="flex flex-col w-full gap-1 z-10 font-bold leading-tight">
            <div className="flex justify-between items-center w-full">
              {/* Left: Hunger Hearts */}
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Heart 
                    key={i} 
                    size={8} 
                    className={i < Math.ceil(hunger / 2) ? 'fill-red-600 text-red-600' : 'text-black/20'} 
                  />
                ))}
              </div>
              {/* Right: HP Text */}
              <div className="text-[7px] bg-black/10 px-1 rounded uppercase">
                HP {hp}/{maxHp}
              </div>
            </div>

            <div className="flex justify-between items-start w-full">
              {/* Left: Name & Mood */}
              <div className="flex items-center gap-1 uppercase truncate max-w-[110px] text-[10px] sm:text-xs">
                {currentDigi?.name}
                {mood >= 80 ? <Smile size={10} className="text-green-800" /> : mood <= 30 ? <FrownIcon size={10} className="text-red-800" /> : null}
              </div>
              {/* Right: P.LV */}
              <div className="text-[10px] sm:text-xs whitespace-nowrap">
                P.LV {playerLevel}
              </div>
            </div>

            {/* EXP Progress Bar */}
            <div className="flex flex-col w-full">
               <div className="flex justify-between text-[6px] uppercase opacity-60 px-0.5">
                  <span>EXP</span>
                  <span>{playerExp}/{reqExp}</span>
               </div>
               <div className="w-full h-1.5 bg-black/10 flex gap-0.5 p-[1px] border border-black/20">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="h-full flex-1" style={{ backgroundColor: i < filledBlocks ? expColor : 'transparent' }} />
                  ))}
               </div>
               {isEvoNear && (
                 <div className="text-[5px] text-center mt-0.5 animate-pulse font-black text-yellow-800 uppercase">EVOLUTION NEAR!</div>
               )}
            </div>
          </div>

          {/* MAIN SCREEN AREA */}
          <div className="flex-1 flex items-center justify-center relative min-h-0">
            <AnimatePresence mode="wait">
              {isBattling ? <BattleScreen key="battle" /> :
               isEvolving ? <EvolutionScreen key="evo" /> :
               isFindingTreasure ? <TreasureScreen key="treasure" /> :
               isWarning ? <WarningScreen key="warning" /> :
               showStatus ? <StatusScreen key="status" /> :
                <motion.div 
                  key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center relative"
                >
                  {isPlayingAnim && (
                    <motion.div initial={{ y: 0, opacity: 0 }} animate={{ y: -40, opacity: 1 }} exit={{ opacity: 0 }} className="absolute z-10">
                      <Heart size={20} className="fill-red-500 text-red-500 animate-bounce" />
                    </motion.div>
                  )}
                  {isInjured && <div className="absolute -top-10 animate-bounce"><Skull size={24} className="text-black" /></div>}
                  {isSleeping ? <div className="text-[14px] animate-pulse font-bold italic uppercase">ZZZ...</div> : <Digimon />}
                </motion.div>
              }
            </AnimatePresence>
          </div>

          {/* Bottom Information Bar */}
          <div className="flex flex-col w-full text-[10px] sm:text-xs font-bold z-10 border-t border-gray-800/20 pt-1 gap-1">
            <div className="flex justify-between items-end w-full">
              <div className="whitespace-normal break-words max-w-[65%] uppercase leading-tight italic opacity-60 text-[8px] sm:text-[9px]">
                {currentAreaData?.name}
              </div>
              <div className={`flex flex-col items-end shrink-0 ${distanceRemaining <= 100 ? 'animate-pulse text-red-800' : ''}`}>
                 {consecutiveDefeats > 0 && (
                    <div className="flex items-center gap-0.5 text-[7px]">
                      <AlertTriangle size={7} />
                      DEFEATS: {consecutiveDefeats}/3
                    </div>
                 )}
                 <div className="text-[10px] sm:text-xs tabular-nums">{distanceRemaining}M</div>
              </div>
            </div>
          </div>
        </div>

        {/* Care Menu */}
        <div className="flex justify-center flex-wrap gap-1 mt-2 bg-gray-400 p-2 rounded-xl text-[8px] text-black w-[95%] shadow-inner">
          <button onClick={() => feedMeat('meat')} disabled={isBattling || isSleeping || inventory.meat <= 0 || isLevelingUp} className="bg-white rounded-md p-1 border border-gray-500 shadow-inner flex flex-col items-center justify-center gap-1 min-w-[42px] active:scale-95 disabled:opacity-50">
            <Utensils size={10} />
            <span className="font-bold">x{inventory.meat}</span>
          </button>
          <button onClick={feedVitamin} disabled={isBattling || isSleeping || inventory.vitamin <= 0 || isLevelingUp} className="bg-white rounded-md p-1 border border-gray-500 shadow-inner flex flex-col items-center justify-center gap-1 min-w-[42px] active:scale-95 disabled:opacity-50">
            <Pill size={10} />
            <span className="font-bold">x{inventory.vitamin}</span>
          </button>
          <button onClick={cureInjury} disabled={isBattling || isSleeping || inventory.heal <= 0 || isLevelingUp} className="bg-white rounded-md p-1 border border-gray-500 shadow-inner flex flex-col items-center justify-center gap-1 min-w-[42px] active:scale-95 disabled:opacity-50">
            <Bandage size={10} />
            <span className="font-bold">x{inventory.heal}</span>
          </button>
          <button onClick={handlePlay} disabled={isBattling || isSleeping || isLevelingUp} className="bg-white rounded-md p-1 border border-gray-500 shadow-inner flex flex-col items-center justify-center gap-1 min-w-[42px] active:scale-95 disabled:opacity-50">
            <Heart size={10} className="text-red-500" />
            <span className="font-bold">PLAY</span>
          </button>
          <button onClick={toggleSleep} disabled={isBattling || isLevelingUp} className="bg-white rounded-md p-1 border border-gray-500 shadow-inner flex flex-col items-center justify-center gap-1 min-w-[42px] active:scale-95 disabled:opacity-50">
            {isSleeping ? <Sun size={10} className="text-yellow-600" /> : <Moon size={10} className="text-indigo-600" />}
            <span className="font-bold">{isSleeping ? 'WAKE' : 'SLEEP'}</span>
          </button>
        </div>

        {/* Control Buttons */}
        <div className="w-[85%] flex justify-between mt-4 mb-4 items-start gap-4">
          <div className="flex flex-col items-center gap-2">
            <button onClick={handleActionButton} disabled={isLevelingUp} className="w-14 h-14 bg-red-500 rounded-full border-b-4 border-red-700 active:translate-y-1 active:border-b-0 shadow-md text-white font-bold flex items-center justify-center text-xl transition-all disabled:opacity-50">A</button>
            <div className="text-gray-800 font-bold text-[9px] uppercase tracking-tighter text-center">ATTACK</div>
          </div>
          <div className="flex flex-col items-center gap-2 translate-y-6">
            <button onClick={() => !isBattling && !isSleeping && !isFindingTreasure && !isWarning && !isLevelingUp && addStep()} disabled={isLevelingUp} className="w-14 h-14 bg-blue-500 rounded-full border-b-4 border-blue-700 active:translate-y-1 active:border-b-0 shadow-md text-white font-bold flex items-center justify-center text-xl transition-all disabled:opacity-50">B</button>
            <div className="text-gray-800 font-bold text-[9px] uppercase tracking-tighter text-center">WALK</div>
          </div>
          <div className="flex flex-col items-center gap-2">
            <button onClick={() => setShowStatus(!showStatus)} className="w-14 h-14 bg-green-500 rounded-full border-b-4 border-green-700 active:translate-y-1 active:border-b-0 shadow-md text-white font-bold flex items-center justify-center text-xl transition-all">C</button>
            <div className="text-gray-800 font-bold text-[9px] uppercase tracking-tighter text-center">MENU</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
