export const GameConfig = {
  // Display settings
  SCREEN_WIDTH: 800,
  SCREEN_HEIGHT: 600,
  FPS: 60,
  
  // Gameplay settings
  PLAYER_SPEED: 4, // Slightly slower for more challenge
  SNAIL_SPEED: 0.8, // Base speed, will increase over time
  GAME_TIMER: 90, // Longer but with more challenges
  
  // Scoring
  GOOD_POTATO_POINTS: 10,
  ROTTEN_POTATO_PENALTY: 8, // Higher penalty
  COMBO_MULTIPLIER: 1.5, // Bonus for consecutive good potatoes
  SPEED_BONUS_THRESHOLD: 5, // Bonus points if harvested quickly
  
  // Object counts
  GOOD_POTATO_COUNT: 15, // More potatoes
  ROTTEN_POTATO_COUNT: 8, // More rotten ones too
  SNAIL_COUNT: 2, // Start with fewer, but they multiply
  
  // Difficulty scaling
  SNAIL_SPAWN_INTERVAL: 15, // New snail every 15 seconds
  MAX_SNAILS: 6,
  SNAIL_SPEED_INCREASE: 0.1, // Speed increase per wave
  WEATHER_CHANGE_INTERVAL: 20, // Weather changes every 20 seconds
  
  // New mechanics
  STAMINA_MAX: 100,
  STAMINA_DRAIN_RATE: 15, // Per second when running
  STAMINA_REGEN_RATE: 25, // Per second when walking
  RAIN_SLOW_FACTOR: 0.6, // Player moves 60% speed in rain
  MUD_SLOW_FACTOR: 0.4, // Player moves 40% speed in mud
  
  // Object sizes
  PLAYER_SIZE: { width: 80, height: 160 },
  POTATO_SIZE: 20,
  SNAIL_SIZE: 30,
  ITEM_SIZE: { width: 40, height: 40 },
  
  // Colors
  WHITE: '#ffffff',
  BLACK: '#000000',
  GREEN: '#00ff00',
  BROWN: '#a52a2a',
  YELLOW: '#ffff00',
  BLUE: '#0000ff',
  RED: '#ff0000',
  GRAY: '#808080',
  DARK_GREEN: '#228b22',
  ORANGE: '#ffa500',
  PURPLE: '#800080',
  CYAN: '#00ffff'
} as const;