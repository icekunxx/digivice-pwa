export type Path = 'physical' | 'magic' | 'defense' | 'none';
export type Stage = 0 | 1 | 2 | 3 | 4; // 0=Baby, 1=InTraining, 2=Rookie, 3=Champion, 4=Mega

export const STAGE_MULT: Record<Stage, number> = {
  0: 1.0,
  1: 1.2,
  2: 1.6,
  3: 2.5,
  4: 4.0
};

interface BaseStats {
  hpBase: number;
  atkBase: number;
  defBase: number;
  hpGrowth: number;
  atkGrowth: number;
  defGrowth: number;
}

const PATH_STATS: Record<Exclude<Path, 'none'>, BaseStats> = {
  physical: {
    hpBase: 22, atkBase: 10, defBase: 1,
    hpGrowth: 4.0, atkGrowth: 3.5, defGrowth: 0.5
  },
  magic: {
    hpBase: 16, atkBase: 14, defBase: 1,
    hpGrowth: 3.0, atkGrowth: 5.0, defGrowth: 0.3
  },
  defense: {
    hpBase: 20, atkBase: 7, defBase: 4,
    hpGrowth: 3.5, atkGrowth: 2.0, defGrowth: 2.0
  }
};

export function calcHP(path: Path, stage: Stage, level: number): number {
  if (path === 'none') {
    // Stage 0 (Baby) is always 'none' path in evolutionTree but behaves like a balanced start
    // Using Physical as base for Baby but with lower growth? 
    // Actually bluep.txt says: "Botamon... Tutorial stage, very weak"
    // Let's use a default if path is none
    return Math.round(22 * STAGE_MULT[stage] + level * 4.0 * STAGE_MULT[stage]);
  }
  const base = PATH_STATS[path];
  return Math.round(base.hpBase * STAGE_MULT[stage] + level * base.hpGrowth * STAGE_MULT[stage]);
}

export function calcATK(path: Path, stage: Stage, level: number): number {
  if (path === 'none') {
    return Math.round(10 * STAGE_MULT[stage] + level * 3.5 * STAGE_MULT[stage]);
  }
  const base = PATH_STATS[path];
  return Math.round(base.atkBase * STAGE_MULT[stage] + level * base.atkGrowth * STAGE_MULT[stage]);
}

export function calcDEF(path: Path, stage: Stage, level: number): number {
  if (path === 'none') {
    return Math.round(1 * STAGE_MULT[stage] + level * 0.5 * STAGE_MULT[stage]);
  }
  const base = PATH_STATS[path];
  return Math.round(base.defBase * STAGE_MULT[stage] + level * base.defGrowth * STAGE_MULT[stage]);
}
