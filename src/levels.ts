import { LevelConfig } from './types';

export const LEVELS: LevelConfig[] = [
  {
    level: 1,
    name: "Sunny Day Harvest",
    description: "A perfect day for farming! Collect your apron and hat, then harvest 10 potatoes.",
    requiredEquipment: ['apron', 'hat'],
    timeLimit: 90,
    potatoCount: 10,
    rottenCount: 5,
    snailCount: 2,
    snailSpeed: 0.8,
    specialRules: ["Basic tutorial level", "Weather stays sunny"]
  },
  
  {
    level: 2,
    name: "Rainy Season",
    description: "It's starting to rain! You'll need an umbrella to stay dry and move normally.",
    requiredEquipment: ['apron', 'hat', 'umbrella'],
    forcedWeather: 'rain',
    timeLimit: 100,
    potatoCount: 12,
    rottenCount: 6,
    snailCount: 3,
    snailSpeed: 1.0,
    specialRules: ["Rain slows you down without umbrella", "Snails are slower in rain"]
  },
  
  {
    level: 3,
    name: "Storm Warning",
    description: "A storm is brewing! Get boots to avoid mud and an umbrella for the rain.",
    requiredEquipment: ['apron', 'hat', 'umbrella', 'boots'],
    forcedWeather: 'storm',
    timeLimit: 120,
    potatoCount: 15,
    rottenCount: 8,
    snailCount: 3,
    snailSpeed: 1.2,
    specialRules: ["Mud patches slow you down without boots", "Storms make snails faster", "Lightning occasionally stuns you"]
  },
  
  {
    level: 4,
    name: "Winter Harvest",
    description: "The cold makes everything harder. You'll need gloves to harvest efficiently.",
    requiredEquipment: ['apron', 'hat', 'gloves'],
    timeLimit: 110,
    potatoCount: 18,
    rottenCount: 10,
    snailCount: 4,
    snailSpeed: 0.6,
    specialRules: ["Without gloves, harvesting takes longer", "Cold slows snails but spawns more"]
  },
  
  {
    level: 5,
    name: "Master Farmer",
    description: "The ultimate challenge! All equipment needed, changing weather, and lots of snails!",
    requiredEquipment: ['apron', 'hat', 'umbrella', 'boots', 'gloves'],
    timeLimit: 150,
    potatoCount: 25,
    rottenCount: 12,
    snailCount: 2,
    snailSpeed: 1.5,
    specialRules: ["Weather changes every 15 seconds", "Snails get faster each wave", "Power-ups spawn more frequently"]
  }
];

export function getLevelConfig(level: number): LevelConfig {
  return LEVELS[level - 1] || LEVELS[LEVELS.length - 1];
}