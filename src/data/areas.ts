export interface Area {
  id: number;
  name: string;
  maxDistance: number;
  baseEncounterRate: number;
  enemyTiers: [number, number];
}

export const areas: Area[] = [
  {
    id: 1,
    name: "Digital Forest",
    maxDistance: 500,
    baseEncounterRate: 0.07,
    enemyTiers: [1, 2]
  },
  {
    id: 2,
    name: "Ancient Ruins",
    maxDistance: 800,
    baseEncounterRate: 0.07,
    enemyTiers: [2, 3]
  },
  {
    id: 3,
    name: "Data Desert",
    maxDistance: 1200,
    baseEncounterRate: 0.07,
    enemyTiers: [3, 4]
  },
  {
    id: 4,
    name: "Cyber City",
    maxDistance: 1800,
    baseEncounterRate: 0.07,
    enemyTiers: [3, 5]
  },
  {
    id: 5,
    name: "Dark Ocean",
    maxDistance: 2500,
    baseEncounterRate: 0.07,
    enemyTiers: [4, 5]
  }
];
