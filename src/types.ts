export interface Vector2 {
  x: number;
  y: number;
}

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GameObject {
  position: Vector2;
  size: Vector2;
  update(deltaTime: number): void;
  render(ctx: CanvasRenderingContext2D): void;
}

export interface Collectible {
  position: Vector2;
  collected: boolean;
  type: 'apron' | 'hat' | 'umbrella' | 'boots' | 'gloves';
}

export interface Potato {
  position: Vector2;
  type: 'good' | 'rotten' | 'red' | 'yellow' | 'purple' | 'sweet';
  harvested: boolean;
  variety?: string; // For visual variety
  inTractor?: boolean; // If loaded in tractor
}

export interface Tractor {
  position: Vector2;
  capacity: number;
  currentLoad: number;
  potatoes: Potato[];
}

export interface Barn {
  position: Vector2;
  type: 'barn1' | 'barn2';
  capacity: number;
  stored: number;
}

export interface Snail {
  position: Vector2;
  target: Vector2 | null;
  speed: number;
  generation: number; // Track snail waves
  variety: 'normal' | 'garden' | 'slug' | 'fast';
}

export type Scene = 'house' | 'yard' | 'menu' | 'levelComplete';
export type Weather = 'sunny' | 'rain' | 'storm';
export type GameMode = 'menu' | 'playing' | 'paused' | 'gameOver' | 'levelComplete';

export interface MudPatch {
  position: Vector2;
  radius: number;
  active: boolean;
}

export interface PowerUp {
  position: Vector2;
  type: 'speed' | 'freeze' | 'shield' | 'multiplier';
  collected: boolean;
  duration?: number;
}

export interface LevelConfig {
  level: number;
  name: string;
  description: string;
  requiredEquipment: Array<'apron' | 'hat' | 'umbrella' | 'boots' | 'gloves'>;
  forcedWeather?: Weather;
  timeLimit: number;
  potatoCount: number;
  rottenCount: number;
  snailCount: number;
  snailSpeed: number;
  specialRules?: string[];
}

export interface GameState {
  gameMode: GameMode;
  currentScene: Scene;
  currentLevel: number;
  score: number;
  totalScore: number;
  timer: number;
  gameOver: boolean;
  victory: boolean;
  
  // Equipment
  playerHasApron: boolean;
  playerHasHat: boolean;
  playerHasUmbrella: boolean;
  playerHasBoots: boolean;
  playerHasGloves: boolean;
  
  // Difficulty mechanics
  stamina: number;
  isRunning: boolean;
  weather: Weather;
  weatherTimer: number;
  snailWave: number;
  nextSnailSpawn: number;
  comboCount: number;
  lastHarvestTime: number;
  
  // Active effects
  speedBoostTimer: number;
  freezeTimer: number;
  shieldTimer: number;
  multiplierTimer: number;
}