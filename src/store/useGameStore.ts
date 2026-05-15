import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { evolutionTree } from '../data/evolutionTree';
import type { DigimonPath } from '../data/evolutionTree';
import { enemies, bosses } from '../data/enemies';
import type { Enemy, Boss } from '../data/enemies';
import { areas } from '../data/areas';
import { calcHP, calcATK, calcDEF } from '../data/statFormulas';
import type { Stage } from '../data/statFormulas';

export type StatusEffect = 'NONE' | 'BURN' | 'FREEZE' | 'STUN' | 'SICK';

interface BattleRecord {
  enemyName: string;
  result: 'WIN' | 'LOSE';
  rounds: number;
}

interface GameState {
  // Identity & Growth
  digimonId: string;
  currentPath: DigimonPath;
  currentStage: Stage; // 0-4
  playerLevel: number;
  playerExp: number;
  
  // Dynamic Stats
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  
  // Care & Life
  hunger: number; // 0-10
  mood: number; // 0-100
  discipline: number; // 0-100
  poopCount: number;
  isInjured: boolean;
  isSleeping: boolean;
  isSick: boolean;
  
  // Inventory
  inventory: { meat: number; rareMeat: number; vitamin: number; heal: number; };
  
  // Exploration
  steps: number;
  distanceRemaining: number;
  currentArea: number;
  stepsSinceLastEncounter: number;
  safeZoneSteps: number; 
  
  // Combat State
  isWarning: boolean;
  isBattling: boolean;
  isSlashingPhase: boolean;
  isEvolving: boolean;
  isFindingTreasure: boolean;
  isLevelingUp: boolean;
  isBossBattle: boolean;
  isWalking: boolean;
  
  currentEnemy: Enemy | Boss | null;
  enemyHp: number;
  enemyMaxHp: number;
  battleLog: string;
  battleResult: 'WIN' | 'LOSE' | null;
  battleRound: number;
  isPlayerTurn: boolean;
  
  // Buffs & Risk
  vitaminUsesThisSession: number;
  vitaminBuffMultiplier: number;
  slashBuff: number;
  
  // Record Keeping
  wins: number;
  totalBattles: number;
  consecutiveDefeats: number;
  lastDefeatType: 'NORMAL' | 'BOSS' | null;
  battleLogs: BattleRecord[];
  
  // UI Helpers
  nextFormId: string | null;
  treasureMessage: string;
  lastHungerTime: number;
  playCount: number;
  playCooldownUntil: number | null;
  evolutionBlocked: boolean;
  lastLoginDate: string;

  // Actions
  addStep: () => void;
  startBattleAfterWarning: () => void;
  resolveBattle: (timingMultiplier: number) => void;
  closeBattleResult: () => void;
  playWithDigimon: () => void;
  openTreasure: () => void;
  feedMeat: (type: 'meat' | 'rareMeat') => void;
  feedVitamin: () => void;
  cureInjury: () => void;
  toggleSleep: () => void;
  applyCardSlash: (multiplier: number) => void;
  completeEvolution: () => void;
  scoldDigimon: () => void;
  cleanPoop: () => void;
  checkDailyLogin: () => void;
  recalcStats: () => void;
  checkLevelUp: (expGained: number) => void;
  checkEvolution: () => void;
}

export const getExpRequired = (level: number) => 60 + (level * 40);

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // --- INITIAL STATE ---
      digimonId: 'botamon',
      currentPath: 'none',
      currentStage: 0,
      playerLevel: 1,
      playerExp: 0,
      hp: 26, maxHp: 26, atk: 14, def: 1,
      hunger: 10, mood: 100, discipline: 50, poopCount: 0,
      isInjured: false, isSleeping: false, isSick: false,
      inventory: { meat: 5, rareMeat: 0, vitamin: 2, heal: 1 },
      steps: 0, distanceRemaining: 500, currentArea: 1,
      stepsSinceLastEncounter: 0, safeZoneSteps: 50,
      isWarning: false, isBattling: false, isSlashingPhase: false,
      isEvolving: false, isFindingTreasure: false, isLevelingUp: false,
      isBossBattle: false, isWalking: false,
      currentEnemy: null, enemyHp: 0, enemyMaxHp: 0, 
      battleLog: 'READY', battleResult: null, 
      battleRound: 1, isPlayerTurn: true,
      vitaminUsesThisSession: 0, vitaminBuffMultiplier: 1.0, slashBuff: 1.0,
      wins: 0, totalBattles: 0, consecutiveDefeats: 0,
      lastDefeatType: null, battleLogs: [],
      nextFormId: null, treasureMessage: '', lastHungerTime: Date.now(),
      playCount: 0, playCooldownUntil: null, evolutionBlocked: false,
      lastLoginDate: '',

      // --- CORE ACTIONS ---

      recalcStats: () => {
        const s = get();
        const newMaxHp = calcHP(s.currentPath, s.currentStage, s.playerLevel);
        const newAtk = calcATK(s.currentPath, s.currentStage, s.playerLevel);
        const newDef = calcDEF(s.currentPath, s.currentStage, s.playerLevel);
        set({ maxHp: newMaxHp, hp: Math.min(s.hp, newMaxHp), atk: newAtk, def: newDef });
      },

      addStep: () => {
        const s = get();
        if (s.isSleeping || s.isBattling || s.isEvolving || s.isWarning || s.isInjured || s.isSick) return;

        const newSteps = s.steps + 1;
        const newDistance = Math.max(0, s.distanceRemaining - 1);
        
        // Trigger walk animation
        set({ isWalking: true });
        setTimeout(() => set({ isWalking: false }), 300);

        if (newSteps % 50 === 0) {
          set({ hp: Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.05)) });
        }

        if (newSteps % 150 === 0) {
          set({ hunger: Math.max(0, s.hunger - 1) });
        }

        if (newDistance === 0) {
           const boss = bosses[s.currentArea - 1];
           const eMax = boss.bossHP;
           set({ isWarning: true, currentEnemy: boss, isBossBattle: true, battleLog: 'DANGER!', enemyHp: eMax, enemyMaxHp: eMax, steps: newSteps, distanceRemaining: 0 });
           setTimeout(() => get().startBattleAfterWarning(), 2500);
           return;
        }

        if (Math.random() < 0.02 && s.safeZoneSteps <= 0) {
           set({ isFindingTreasure: true, treasureMessage: 'TREASURE BOX!', steps: newSteps, distanceRemaining: newDistance });
           return;
        }

        let rate = newDistance <= 100 ? 0.105 : 0.07;
        if (s.safeZoneSteps > 0 || s.stepsSinceLastEncounter < 8 || s.hunger === 0) rate = 0;

        if (Math.random() < rate) {
          const area = areas[s.currentArea - 1];
          const [minT, maxT] = area.enemyTiers;
          const pool = enemies.filter(e => e.tier >= minT && e.tier <= maxT);
          const enemy = pool[Math.floor(Math.random() * pool.length)];
          const eMax = enemy.hp;
          
          set({ isWarning: true, currentEnemy: enemy, battleLog: 'ENEMY!', stepsSinceLastEncounter: 0, enemyHp: eMax, enemyMaxHp: eMax, steps: newSteps, distanceRemaining: newDistance });
          setTimeout(() => get().startBattleAfterWarning(), 2500);
          return;
        }

        set({ 
          steps: newSteps, distanceRemaining: newDistance, 
          safeZoneSteps: Math.max(0, s.safeZoneSteps - 1),
          stepsSinceLastEncounter: s.stepsSinceLastEncounter + 1
        });
      },

      startBattleAfterWarning: () => {
        set({ 
          isWarning: false, isBattling: true, 
          isSlashingPhase: !get().isBossBattle,
          battleLog: 'READY?', battleRound: 1, isPlayerTurn: true, battleResult: null
        });
      },

      resolveBattle: (timingMultiplier) => {
        const currentS = get();
        if (!currentS.currentEnemy || !currentS.isPlayerTurn || currentS.battleResult) return;

        // --- PLAYER TURN ---
        let mult = timingMultiplier;
        if (currentS.currentPath === 'magic' && timingMultiplier >= 2.0) mult = 2.6;

        const pAtk = calcATK(currentS.currentPath, currentS.currentStage, currentS.playerLevel);
        const pDef = calcDEF(currentS.currentPath, currentS.currentStage, currentS.playerLevel);
        let moodMult = currentS.mood >= 80 ? 1.2 : currentS.mood <= 20 ? 0.8 : 1.0;

        const pDmg = Math.max(1, Math.round(pAtk * mult * currentS.vitaminBuffMultiplier * currentS.slashBuff * moodMult) - currentS.currentEnemy.def);
        const newEnemyHp = Math.max(0, currentS.enemyHp - pDmg);

        set({ enemyHp: newEnemyHp, isPlayerTurn: false, battleLog: `PLAYER: ${pDmg} DMG` });

        if (newEnemyHp <= 0) {
          setTimeout(() => {
            const cur = get();
            const expGained = cur.currentEnemy!.exp + (cur.isBossBattle ? 300 : 0);
            const hpPlus = Math.round(cur.maxHp * 0.15);
            set({ 
              battleResult: 'WIN', battleLog: `VICTORY! +${expGained} EXP`,
              hp: Math.min(cur.maxHp, cur.hp + hpPlus),
              totalBattles: cur.totalBattles + 1, wins: cur.wins + 1,
              consecutiveDefeats: 0, mood: Math.min(100, cur.mood + 5),
              vitaminUsesThisSession: 0
            });
            get().checkLevelUp(expGained);
          }, 1000);
          return;
        }

        // --- ENEMY TURN ---
        setTimeout(() => {
          const innerS = get();
          if (innerS.battleResult) return; 

          const hitChance = innerS.isBossBattle ? 0.85 : 0.75;
          if (Math.random() < hitChance) {
            const eDmg = Math.max(1, innerS.currentEnemy!.atk - pDef);
            const newHp = Math.max(0, innerS.hp - eDmg);
            set({ hp: newHp, isPlayerTurn: true, battleRound: innerS.battleRound + 1, battleLog: `ENEMY: ${eDmg} DMG` });
            
            if (newHp <= 0) {
              const mLoss = innerS.isBossBattle ? 25 : 15;
              const newConsec = innerS.consecutiveDefeats + 1;
              set({ 
                battleResult: 'LOSE', battleLog: 'DEFEAT...', isInjured: true,
                totalBattles: innerS.totalBattles + 1, consecutiveDefeats: newConsec,
                mood: Math.max(0, innerS.mood - mLoss), hunger: Math.max(0, innerS.hunger - 1),
                lastDefeatType: innerS.isBossBattle ? 'BOSS' : 'NORMAL', vitaminBuffMultiplier: 1.0, vitaminUsesThisSession: 0,
                // FIX: Push back 100M if lost to boss
                distanceRemaining: innerS.isBossBattle ? 100 : innerS.distanceRemaining
              });
              if (newConsec >= 3) {
                const prevStg = Math.max(0, innerS.currentStage - 1) as Stage;
                if (prevStg !== innerS.currentStage) {
                   const forms = Object.values(evolutionTree).filter(f => f.path === innerS.currentPath && f.stage === (prevStg === 0 ? 'BABY' : prevStg === 1 ? 'IN-TRAINING' : prevStg === 2 ? 'ROOKIE' : prevStg === 3 ? 'CHAMPION' : 'MEGA'));
                   const newId = forms[0]?.id || 'botamon';
                   set({ digimonId: newId, currentStage: prevStg, consecutiveDefeats: 0, battleLog: 'DEVOLVED...' });
                   get().recalcStats();
                }
              }
            }
          } else {
            set({ isPlayerTurn: true, battleLog: 'MISS!', battleRound: innerS.battleRound + 1 });
          }
        }, 1200);
      },

      closeBattleResult: () => {
        const s = get();
        if (s.battleResult === 'WIN' && s.isBossBattle) {
           const newArea = Math.min(5, s.currentArea + 1);
           const dist = areas[newArea-1].maxDistance;
           set({ currentArea: newArea, distanceRemaining: dist, safeZoneSteps: 50, inventory: { ...s.inventory, heal: Math.min(9, s.inventory.heal + 1) } });
        }
        // ALWAYS reset boss context
        set({ isBattling: false, battleResult: null, currentEnemy: null, battleLog: 'READY', isBossBattle: false });
        get().checkEvolution();
      },

      checkLevelUp: (exp) => {
        const s = get();
        let cExp = s.playerExp + exp; let cLv = s.playerLevel; let g = 0;
        while (cExp >= getExpRequired(cLv) && g < 3) { cExp -= getExpRequired(cLv); cLv++; g++; }
        if (g > 0) {
          set({ playerLevel: cLv, playerExp: cExp, isLevelingUp: true });
          get().recalcStats();
          setTimeout(() => set({ isLevelingUp: false }), 2000);
        } else { set({ playerExp: cExp }); }
      },

      checkEvolution: () => {
        const s = get();
        const wr = s.wins / Math.max(1, s.totalBattles);
        const gates: Record<number, { lv: number, wr: number }> = { 0: { lv: 3, wr: 0 }, 1: { lv: 8, wr: 0.4 }, 2: { lv: 18, wr: 0.55 }, 3: { lv: 33, wr: 0.7 }, 4: { lv: 999, wr: 1.0 } };
        const g = gates[s.currentStage as number];
        if (s.playerLevel >= g.lv && wr >= g.wr) {
          const req = evolutionTree[s.digimonId].evolution;
          if (!req) return;
          let nId = '';
          if (req.evolvesToId === 'RANDOM_BRANCH') {
             const paths: DigimonPath[] = ['physical', 'magic', 'defense'];
             const p = paths[Math.floor(Math.random() * paths.length)];
             const map = { physical: 'koromon', magic: 'viximon', defense: 'kapurimon' };
             nId = map[p as keyof typeof map];
             set({ currentPath: p });
          } else { nId = req.evolvesToId as string; }
          set({ isEvolving: true, nextFormId: nId, currentStage: (s.currentStage + 1) as Stage });
        }
      },

      completeEvolution: () => {
        const s = get(); if (!s.nextFormId) return;
        set({ digimonId: s.nextFormId, isEvolving: false, nextFormId: null });
        get().recalcStats();
        set({ hp: get().maxHp });
      },

      playWithDigimon: () => {
        const s = get(); if (s.playCooldownUntil && Date.now() < s.playCooldownUntil) return;
        let c = s.playCount + 1; let cd = s.playCooldownUntil;
        if (c >= 3) { cd = Date.now() + 300000; c = 0; }
        set({ mood: Math.min(100, s.mood + 10), playCount: c, playCooldownUntil: cd });
      },

      feedMeat: (t) => {
        const s = get(); if (s.inventory[t] <= 0) return;
        set({ inventory: { ...s.inventory, [t]: s.inventory[t] - 1 }, hunger: Math.min(10, s.hunger + (t === 'meat' ? 3 : 5)), hp: Math.min(s.maxHp, s.hp + Math.round(s.maxHp * (t === 'meat' ? 0.1 : 0.15))) });
        if (Math.random() < 0.25) set({ poopCount: Math.min(3, s.poopCount + 1) });
      },

      feedVitamin: () => {
        const s = get(); if (s.inventory.vitamin <= 0) return;
        const u = s.vitaminUsesThisSession;
        if (Math.random() < (u === 1 ? 0.1 : u >= 2 ? 0.4 : 0)) set({ isSick: true, inventory: { ...s.inventory, vitamin: s.inventory.vitamin - 1 } });
        else set({ inventory: { ...s.inventory, vitamin: s.inventory.vitamin - 1 }, vitaminBuffMultiplier: 1.2, vitaminUsesThisSession: u + 1 });
      },

      cureInjury: () => {
        const s = get(); if (s.inventory.heal <= 0 || (!s.isInjured && !s.isSick)) return;
        set({ inventory: { ...s.inventory, heal: s.inventory.heal - 1 }, isInjured: false, isSick: false, hp: Math.round(s.maxHp * (s.lastDefeatType === 'BOSS' ? 0.3 : 0.5)) });
      },

      toggleSleep: () => set((s) => ({ isSleeping: !s.isSleeping })),
      applyCardSlash: (m) => set({ slashBuff: m, isSlashingPhase: false }),
      scoldDigimon: () => set({ discipline: Math.min(100, get().discipline + 15) }),
      cleanPoop: () => set({ poopCount: 0 }),

      openTreasure: () => {
        const r = Math.random();
        let item: keyof GameState['inventory'] = r < 0.5 ? 'meat' : r < 0.85 ? 'vitamin' : r < 0.95 ? 'rareMeat' : 'heal';
        set((s) => ({ inventory: { ...s.inventory, [item]: Math.min(9, s.inventory[item] + 1) }, treasureMessage: `FOUND ${item.toUpperCase()}!` }));
        setTimeout(() => set({ isFindingTreasure: false }), 1500);
      },

      checkDailyLogin: () => {
        const s = get(); const today = new Date().toISOString().split('T')[0]; const now = Date.now();
        const diff = Math.floor((now - s.lastHungerTime) / 1000);
        let loss = 0; if (s.lastLoginDate && diff > 600) loss = Math.min(Math.floor(diff / 1200), 5);
        if (s.lastLoginDate === today) { if (loss > 0) set({ hunger: Math.max(0, s.hunger - loss), lastHungerTime: now }); return; }
        set({ lastLoginDate: today, hunger: Math.max(0, s.hunger - loss), lastHungerTime: now, vitaminUsesThisSession: 0 });
      }
    }),
    { name: 'digivice-v51-final-logic' }
  )
);
