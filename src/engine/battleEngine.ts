import { calcATK, calcDEF } from '../data/statFormulas';
import type { Path, Stage } from '../data/statFormulas';
import type { Enemy, Boss } from '../data/enemies';

export interface BattlePlayerState {
  path: Path;
  stage: Stage;
  level: number;
  hp: number;
  maxHp: number;
  mood: number; // 0-100
  vitaminBuff: number; // multiplier e.g. 1.2
}

export type BattleResult = 'VICTORY' | 'DEFEAT';

export interface BattleLogEntry {
  round: number;
  attacker: 'PLAYER' | 'ENEMY';
  damage: number;
  message: string;
  playerHp: number;
  enemyHp: number;
}

export interface BattleOutcome {
  result: BattleResult;
  log: BattleLogEntry[];
  finalPlayerHp: number;
  rounds: number;
}

export function runBattle(
  player: BattlePlayerState,
  enemy: Enemy | Boss,
  timingMultiplier: number // provided by UI component
): BattleOutcome {
  const log: BattleLogEntry[] = [];
  let currentPlayerHp = player.hp;
  let currentEnemyHp = 'bossHP' in enemy ? (enemy as Boss).bossHP : enemy.hp;
  
  const playerAtk = calcATK(player.path, player.stage, player.level);
  const playerDef = calcDEF(player.path, player.stage, player.level);
  
  // Mood multiplier
  let moodMult = 1.0;
  if (player.mood >= 80) moodMult = 1.2;
  else if (player.mood >= 40) moodMult = 1.0;
  else if (player.mood >= 20) moodMult = 0.9;
  else moodMult = 0.8;

  const hitChance = 'bossMechanic' in enemy ? 0.85 : 0.75;
  
  let round = 1;
  const maxRounds = 30;
  
  let enemyStunned = false;
  let enemyBurnTicks = 0;

  while (round <= maxRounds && currentPlayerHp > 0 && currentEnemyHp > 0) {
    // --- PLAYER TURN ---
    let playerDamage = Math.round(playerAtk * timingMultiplier * player.vitaminBuff * moodMult);
    
    // Path Specials on Perfect
    if (timingMultiplier >= 2.0) {
      if (player.path === 'physical' && Math.random() < 0.3) {
        enemyStunned = true;
        log.push({ round, attacker: 'PLAYER', damage: 0, message: 'STUN APPLIED!', playerHp: currentPlayerHp, enemyHp: currentEnemyHp });
      } else if (player.path === 'magic' && Math.random() < 0.4) {
        enemyBurnTicks = 3;
        log.push({ round, attacker: 'PLAYER', damage: 0, message: 'BURN APPLIED!', playerHp: currentPlayerHp, enemyHp: currentEnemyHp });
      }
    }

    const damageToEnemy = Math.max(1, playerDamage - enemy.def);
    currentEnemyHp -= damageToEnemy;
    log.push({
      round, attacker: 'PLAYER', damage: damageToEnemy,
      message: `PLAYER deals ${damageToEnemy} to ${enemy.name}`,
      playerHp: currentPlayerHp, enemyHp: Math.max(0, currentEnemyHp)
    });

    if (currentEnemyHp <= 0) break;

    // --- ENEMY TURN ---
    if (enemyStunned) {
      log.push({ round, attacker: 'ENEMY', damage: 0, message: `${enemy.name} is STUNNED!`, playerHp: currentPlayerHp, enemyHp: currentEnemyHp });
      enemyStunned = false;
    } else {
      if (Math.random() < hitChance) {
        let enemyDamage = Math.max(1, enemy.atk - playerDef);
        
        // Defense Path Reflect
        if (player.path === 'defense' && timingMultiplier >= 2.0) {
          const reflectDmg = Math.round(enemy.atk * 0.1);
          currentEnemyHp -= reflectDmg;
          log.push({ round, attacker: 'PLAYER', damage: reflectDmg, message: `REFLECTED ${reflectDmg} damage!`, playerHp: currentPlayerHp, enemyHp: Math.max(0, currentEnemyHp) });
        }

        currentPlayerHp -= enemyDamage;
        log.push({
          round, attacker: 'ENEMY', damage: enemyDamage,
          message: `${enemy.name} deals ${enemyDamage} to PLAYER`,
          playerHp: Math.max(0, currentPlayerHp), enemyHp: currentEnemyHp
        });
      } else {
        log.push({ round, attacker: 'ENEMY', damage: 0, message: `${enemy.name} MISSED!`, playerHp: currentPlayerHp, enemyHp: currentEnemyHp });
      }
    }

    if (currentPlayerHp <= 0) break;

    // --- DOT EFFECTS ---
    if (enemyBurnTicks > 0) {
      const burnDmg = 5;
      currentEnemyHp -= burnDmg;
      enemyBurnTicks--;
      log.push({ round, attacker: 'PLAYER', damage: burnDmg, message: `BURN deals ${burnDmg} to ${enemy.name}`, playerHp: currentPlayerHp, enemyHp: Math.max(0, currentEnemyHp) });
    }

    if (currentEnemyHp <= 0 || currentPlayerHp <= 0) break;
    round++;
  }

  return {
    result: currentEnemyHp <= 0 ? 'VICTORY' : 'DEFEAT',
    log,
    finalPlayerHp: Math.max(0, currentPlayerHp),
    rounds: round
  };
}
