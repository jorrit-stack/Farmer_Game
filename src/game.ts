import { GameState, Scene, GameMode } from './types';
import { GameConfig } from './config';
import { Player } from './player';
import { InputManager } from './input';
import { HouseScene } from './scenes/houseScene';
import { YardScene } from './scenes/yardScene';
import { MenuScene } from './scenes/menuScene';
import { LevelCompleteScene } from './scenes/levelCompleteScene';
import { AssetManager } from './assetManager';
import { getLevelConfig, LEVELS } from './levels';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gameState: GameState;
  private player: Player;
  private input: InputManager;
  private menuScene: MenuScene;
  private houseScene: HouseScene;
  private yardScene: YardScene | null = null;
  private levelCompleteScene: LevelCompleteScene | null = null;
  private assetManager: AssetManager;
  private lastTime: number = 0;
  private assetsLoaded: boolean = false;
  private keysPressed: Set<string> = new Set();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');
    this.ctx = ctx;

    this.gameState = {
      gameMode: 'menu',
      currentScene: 'menu',
      currentLevel: 1,
      score: 0,
      totalScore: 0,
      timer: GameConfig.GAME_TIMER,
      gameOver: false,
      victory: false,
      
      // Equipment
      playerHasApron: false,
      playerHasHat: false,
      playerHasUmbrella: false,
      playerHasBoots: false,
      playerHasGloves: false,
      
      // Difficulty mechanics
      stamina: GameConfig.STAMINA_MAX,
      isRunning: false,
      weather: 'sunny' as const,
      weatherTimer: GameConfig.WEATHER_CHANGE_INTERVAL,
      snailWave: 1,
      nextSnailSpawn: Date.now() + GameConfig.SNAIL_SPAWN_INTERVAL * 1000,
      comboCount: 0,
      lastHarvestTime: 0,
      
      // Active effects
      speedBoostTimer: 0,
      freezeTimer: 0,
      shieldTimer: 0,
      multiplierTimer: 0
    };

    this.player = new Player(100, 100);
    this.input = new InputManager();
    this.menuScene = new MenuScene();
    this.houseScene = new HouseScene();
    this.assetManager = new AssetManager();
    
    // Setup canvas for input focus
    this.setupCanvasInput();
    this.setupKeyboardListeners();
  }

  async start(): Promise<void> {
    // Load all assets first
    try {
      await this.assetManager.loadAllAssets();
    } catch (error) {
      console.warn('Asset loading failed, using fallbacks:', error);
    }
    
    this.assetsLoaded = true;
    this.gameLoop(0);
  }

  private gameLoop = (currentTime: number): void => {
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    // Always continue the game loop
    requestAnimationFrame(this.gameLoop);
  };

  private setupCanvasInput(): void {
    // Make canvas focusable and focus it
    this.canvas.tabIndex = 0;
    this.canvas.focus();
    
    // Add click handler to refocus canvas and handle game over clicks
    this.canvas.addEventListener('click', (e) => {
      this.canvas.focus();
      
      if (this.gameState.gameOver) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Check if click is in button area
        const panelWidth = 450;
        const panelHeight = 350;
        const panelX = (this.canvas.width - panelWidth) / 2;
        const panelY = (this.canvas.height - panelHeight) / 2;
        
        const buttonStartY = panelY + 230;
        const buttonHeight = 35;
        const buttonSpacing = 45;
        
        // Check each button
        const buttons = [
          { action: 'restart' },
          { action: 'next', visible: this.gameState.victory },
          { action: 'menu' }
        ].filter(btn => btn.visible !== false);
        
        buttons.forEach((button, index) => {
          const buttonY = buttonStartY + index * buttonSpacing;
          if (x >= panelX + 75 && x <= panelX + 375 && 
              y >= buttonY - 18 && y <= buttonY + 17) {
            console.log(`Button clicked: ${button.action}`);
            switch (button.action) {
              case 'restart':
                this.restartLevel();
                break;
              case 'next':
                this.nextLevel();
                break;
              case 'menu':
                this.goToMenu();
                break;
            }
          }
        });
      }
    });
  }

  private setupKeyboardListeners(): void {
    // Add a backup keydown listener directly to canvas
    this.canvas.addEventListener('keydown', (e) => {
      if (this.gameState.gameOver) {
        console.log(`Key pressed in game over: ${e.code}`);
        switch (e.code) {
          case 'KeyR':
            e.preventDefault();
            this.restartLevel();
            break;
          case 'KeyN':
            if (this.gameState.victory) {
              e.preventDefault();
              this.nextLevel();
            }
            break;
          case 'KeyM':
            e.preventDefault();
            this.goToMenu();
            break;
        }
      }
    });
  }

  private restartLevel(): void {
    this.initializeLevel(this.gameState.currentLevel);
  }

  private nextLevel(): void {
    if (this.gameState.currentLevel < LEVELS.length) {
      this.gameState.currentLevel++;
      this.gameState.totalScore += this.gameState.score;
      this.initializeLevel(this.gameState.currentLevel);
    } else {
      // Game completed, go to menu
      this.goToMenu();
    }
  }

  private handleGameOverInput(): void {
    // Check for restart (R key)
    if (this.input.isPressed('KeyR')) {
      console.log('Restart key pressed!');
      this.restartLevel();
      return;
    }
    
    // Check for next level (N key) - only if victory
    if (this.input.isPressed('KeyN') && this.gameState.victory) {
      console.log('Next level key pressed!');
      this.nextLevel();
      return;
    }
    
    // Check for menu (M key)
    if (this.input.isPressed('KeyM')) {
      console.log('Menu key pressed!');
      this.goToMenu();
      return;
    }
  }

  private goToMenu(): void {
    this.gameState.gameMode = 'menu';
    this.gameState.currentScene = 'menu';
    this.gameState.gameOver = false;
    this.gameState.victory = false;
  }

  private initializeLevel(level: number): void {
    const levelConfig = getLevelConfig(level);
    
    // Reset game state for new level
    this.gameState.gameMode = 'playing';
    this.gameState.currentScene = 'house';
    this.gameState.score = 0;
    this.gameState.timer = levelConfig.timeLimit;
    this.gameState.gameOver = false;
    this.gameState.victory = false;
    
    // Reset equipment based on level requirements
    this.gameState.playerHasApron = false;
    this.gameState.playerHasHat = false;
    this.gameState.playerHasUmbrella = false;
    this.gameState.playerHasBoots = false;
    this.gameState.playerHasGloves = false;
    
    // Reset player equipment
    this.player.hasApron = false;
    this.player.hasHat = false;
    this.player.hasUmbrella = false;
    this.player.hasBoots = false;
    this.player.hasGloves = false;
    
    // Reset other mechanics
    this.gameState.stamina = GameConfig.STAMINA_MAX;
    this.gameState.weather = levelConfig.forcedWeather || 'sunny';
    this.gameState.weatherTimer = GameConfig.WEATHER_CHANGE_INTERVAL;
    this.gameState.snailWave = 1;
    this.gameState.nextSnailSpawn = Date.now() + GameConfig.SNAIL_SPAWN_INTERVAL * 1000;
    this.gameState.comboCount = 0;
    this.gameState.lastHarvestTime = 0;
    
    // Reset power-ups
    this.gameState.speedBoostTimer = 0;
    this.gameState.freezeTimer = 0;
    this.gameState.shieldTimer = 0;
    this.gameState.multiplierTimer = 0;
    
    // Reset player position
    this.player.position = { x: 100, y: 100 };
    
    // Initialize scenes for new level
    this.houseScene = new HouseScene(levelConfig);
    this.yardScene = null;
  }

  private update(deltaTime: number): void {
    // Handle menu
    if (this.gameState.gameMode === 'menu') {
      const menuResult = this.menuScene.update(this.input);
      if (menuResult.action === 'startGame') {
        this.initializeLevel(1);
      }
      return;
    }

    // Handle game over screen inputs
    if (this.gameState.gameOver) {
      this.handleGameOverInput();
      return;
    }

    // Update timer
    this.gameState.timer -= deltaTime;
    if (this.gameState.timer <= 0) {
      this.gameState.timer = 0;
      this.gameState.gameOver = true;
      return;
    }

    // Update power-up timers
    this.gameState.speedBoostTimer = Math.max(0, this.gameState.speedBoostTimer - deltaTime);
    this.gameState.freezeTimer = Math.max(0, this.gameState.freezeTimer - deltaTime);
    this.gameState.shieldTimer = Math.max(0, this.gameState.shieldTimer - deltaTime);
    this.gameState.multiplierTimer = Math.max(0, this.gameState.multiplierTimer - deltaTime);

    // Update player
    this.player.update(deltaTime, this.input, this.gameState);

    // Update current scene
    if (this.gameState.currentScene === 'house') {
      this.houseScene.update(this.player);
      
      // Check for scene transition
      if (this.houseScene.shouldTransitionToYard(this.player)) {
        this.switchToYard();
      }
    } else if (this.gameState.currentScene === 'yard' && this.yardScene) {
      const result = this.yardScene.update(deltaTime, this.player, this.gameState);
      this.gameState.score += result.scoreChange;

      // Check win condition
      if (this.yardScene.isComplete()) {
        this.gameState.victory = true;
        this.gameState.gameOver = true;
      }
    }

    // Update game state from player
    this.gameState.playerHasApron = this.player.hasApron;
    this.gameState.playerHasHat = this.player.hasHat;
    this.gameState.playerHasUmbrella = this.player.hasUmbrella;
    this.gameState.playerHasBoots = this.player.hasBoots;
    this.gameState.playerHasGloves = this.player.hasGloves;
  }

  private switchToYard(): void {
    this.gameState.currentScene = 'yard';
    const levelConfig = getLevelConfig(this.gameState.currentLevel);
    this.yardScene = new YardScene(levelConfig);
    // Reset player position for yard
    this.player.position = { x: 50, y: 50 };
  }

  private render(): void {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (!this.assetsLoaded) {
      // Show loading screen
      this.renderLoadingScreen();
      return;
    }

    // Render current scene
    if (this.gameState.gameMode === 'menu') {
      this.menuScene.render(this.ctx);
      return; // Don't render player or UI in menu
    } else if (this.gameState.currentScene === 'house') {
      this.houseScene.render(this.ctx, this.assetManager);
    } else if (this.gameState.currentScene === 'yard' && this.yardScene) {
      this.yardScene.render(this.ctx, this.assetManager, this.gameState);
    }

    // Render player
    this.player.render(this.ctx, this.assetManager);

    // Render UI
    this.renderUI();

    // Render game over screen
    if (this.gameState.gameOver) {
      this.renderGameOver();
    }
  }

  private renderUI(): void {
    // Expanded UI panel for new mechanics
    const gradient = this.ctx.createLinearGradient(0, 5, 0, 160);
    gradient.addColorStop(0, 'rgba(44, 62, 80, 0.95)');
    gradient.addColorStop(1, 'rgba(52, 73, 94, 0.95)');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(10, 10, 350, 150);
    
    // UI border highlight
    this.ctx.strokeStyle = 'rgba(149, 165, 166, 0.8)';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(10, 10, 350, 150);
    
    // Inner highlight
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(11, 11, 348, 148);

    // Score with combo indicator
    this.ctx.fillStyle = '#f39c12';
    this.ctx.font = 'bold 18px Arial';
    this.ctx.fillText('⭐', 20, 30);
    this.ctx.fillStyle = '#ecf0f1';
    this.ctx.fillText(`Score: ${this.gameState.score}`, 45, 30);
    
    if (this.gameState.comboCount > 1) {
      this.ctx.fillStyle = '#e74c3c';
      this.ctx.font = 'bold 14px Arial';
      this.ctx.fillText(`${this.gameState.comboCount}x COMBO!`, 200, 30);
    }

    // Timer
    const timeLeft = Math.ceil(this.gameState.timer);
    this.ctx.fillStyle = timeLeft < 10 ? '#e74c3c' : '#3498db';
    this.ctx.font = 'bold 16px Arial';
    this.ctx.fillText('⏰', 20, 55);
    
    const timePercent = this.gameState.timer / GameConfig.GAME_TIMER;
    const barColor = timeLeft < 10 ? '#e74c3c' : timeLeft < 20 ? '#f39c12' : '#27ae60';
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(45, 47, 120, 8);
    this.ctx.fillStyle = barColor;
    this.ctx.fillRect(45, 47, 120 * timePercent, 8);
    
    this.ctx.fillStyle = '#ecf0f1';
    this.ctx.fillText(`${timeLeft}s`, 175, 55);

    if (this.gameState.currentScene === 'yard') {
      // Stamina bar
      this.ctx.fillStyle = '#3498db';
      this.ctx.fillText('💪', 20, 80);
      
      const staminaPercent = this.gameState.stamina / GameConfig.STAMINA_MAX;
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      this.ctx.fillRect(45, 72, 120, 8);
      
      const staminaColor = staminaPercent > 0.5 ? '#27ae60' : staminaPercent > 0.2 ? '#f39c12' : '#e74c3c';
      this.ctx.fillStyle = staminaColor;
      this.ctx.fillRect(45, 72, 120 * staminaPercent, 8);
      
      this.ctx.fillStyle = '#ecf0f1';
      this.ctx.font = '12px Arial';
      this.ctx.fillText('Hold SHIFT to run', 175, 80);

      // Weather indicator
      const weatherIcons = { sunny: '☀️', rain: '🌧️', storm: '⛈️' };
      this.ctx.font = 'bold 16px Arial';
      this.ctx.fillStyle = '#ecf0f1';
      this.ctx.fillText(weatherIcons[this.gameState.weather], 20, 105);
      this.ctx.fillText(`Weather: ${this.gameState.weather.toUpperCase()}`, 45, 105);

      // Active power-ups
      let powerUpY = 125;
      const powerUps = [
        { timer: this.gameState.speedBoostTimer, icon: '⚡', name: 'SPEED' },
        { timer: this.gameState.freezeTimer, icon: '❄️', name: 'FREEZE' },
        { timer: this.gameState.shieldTimer, icon: '🛡️', name: 'SHIELD' },
        { timer: this.gameState.multiplierTimer, icon: '✨', name: 'MULTI' }
      ];

      let activePowerUps = powerUps.filter(p => p.timer > 0);
      if (activePowerUps.length > 0) {
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillText('Active:', 20, powerUpY);
        
        activePowerUps.forEach((powerUp, index) => {
          this.ctx.fillText(`${powerUp.icon}${Math.ceil(powerUp.timer)}s`, 80 + index * 60, powerUpY);
        });
      }

      // Potato count and snail wave
      if (this.yardScene) {
        const potatoesLeft = this.yardScene.getGoodPotatoesRemaining();
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#f39c12';
        this.ctx.fillText('🥔', 250, 80);
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillText(`${potatoesLeft} left`, 275, 80);
        
        this.ctx.fillStyle = '#e74c3c';
        this.ctx.fillText('🐌', 250, 105);
        this.ctx.fillStyle = '#ecf0f1';
        this.ctx.fillText(`Wave ${this.gameState.snailWave}`, 275, 105);
      }
    } else {
      // Equipment status in house with better layout
      this.ctx.font = '14px Arial';
      let equipmentY = 85;
      const equipmentList = [
        { name: 'Apron', icon: '👕', has: this.gameState.playerHasApron },
        { name: 'Hat', icon: '👒', has: this.gameState.playerHasHat },
        { name: 'Umbrella', icon: '☂️', has: this.gameState.playerHasUmbrella },
        { name: 'Boots', icon: '👢', has: this.gameState.playerHasBoots },
        { name: 'Gloves', icon: '🧤', has: this.gameState.playerHasGloves }
      ];

      // Show required equipment for current level
      const levelConfig = getLevelConfig(this.gameState.currentLevel);
      const requiredEquipment = levelConfig?.requiredEquipment || ['apron', 'hat'];
      
      this.ctx.fillStyle = '#ecf0f1';
      this.ctx.font = '12px Arial';
      this.ctx.fillText('Required Equipment:', 20, equipmentY);
      
      let xOffset = 20;
      requiredEquipment.forEach((equipment: string) => {
        const item = equipmentList.find(e => e.name.toLowerCase() === equipment);
        if (item) {
          this.ctx.fillStyle = item.has ? '#27ae60' : '#e74c3c';
          this.ctx.fillText(`${item.icon}${item.has ? '✓' : '✗'}`, xOffset, equipmentY + 20);
          xOffset += 35;
        }
      });
    }
  }

  private renderGameOver(): void {
    // Animated overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Game over panel
    const panelWidth = 450;
    const panelHeight = 350;
    const panelX = (this.canvas.width - panelWidth) / 2;
    const panelY = (this.canvas.height - panelHeight) / 2;
    
    // Panel background with gradient
    const panelGradient = this.ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelHeight);
    panelGradient.addColorStop(0, 'rgba(52, 73, 94, 0.95)');
    panelGradient.addColorStop(1, 'rgba(44, 62, 80, 0.95)');
    this.ctx.fillStyle = panelGradient;
    this.ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
    
    // Panel border
    this.ctx.strokeStyle = this.gameState.victory ? '#27ae60' : '#e74c3c';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);
    
    // Inner highlight
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(panelX + 2, panelY + 2, panelWidth - 4, panelHeight - 4);

    this.ctx.textAlign = 'center';
    
    // Victory/defeat icon and message
    if (this.gameState.victory) {
      this.ctx.font = '64px Arial';
      this.ctx.fillStyle = '#f39c12';
      this.ctx.fillText('🏆', this.canvas.width / 2, panelY + 70);
      
      this.ctx.font = 'bold 32px Arial';
      this.ctx.fillStyle = '#27ae60';
      this.ctx.fillText('LEVEL COMPLETE!', this.canvas.width / 2, panelY + 110);
      
      this.ctx.font = '16px Arial';
      this.ctx.fillStyle = '#ecf0f1';
      this.ctx.fillText('All potatoes harvested successfully!', this.canvas.width / 2, panelY + 140);
    } else {
      this.ctx.font = '64px Arial';
      this.ctx.fillStyle = '#e74c3c';
      this.ctx.fillText('⏰', this.canvas.width / 2, panelY + 70);
      
      this.ctx.font = 'bold 32px Arial';
      this.ctx.fillStyle = '#e74c3c';
      this.ctx.fillText('GAME OVER!', this.canvas.width / 2, panelY + 110);
      
      this.ctx.font = '16px Arial';
      this.ctx.fillStyle = '#ecf0f1';
      this.ctx.fillText('Time ran out or too many mistakes!', this.canvas.width / 2, panelY + 140);
    }

    // Score display
    this.ctx.font = 'bold 20px Arial';
    this.ctx.fillStyle = '#f39c12';
    this.ctx.fillText(`Level Score: ${this.gameState.score}`, this.canvas.width / 2, panelY + 170);
    this.ctx.fillText(`Total Score: ${this.gameState.totalScore}`, this.canvas.width / 2, panelY + 195);

    // Interactive buttons
    const buttons = [
      { text: 'Restart Level', key: 'R', action: 'restart' },
      { text: 'Next Level', key: 'N', action: 'next', visible: this.gameState.victory },
      { text: 'Main Menu', key: 'M', action: 'menu' }
    ].filter(btn => btn.visible !== false);

    let buttonY = panelY + 230;
    buttons.forEach((button, index) => {
      const currentY = buttonY + index * 45;
      
      // Button background with gradient
      const buttonGradient = this.ctx.createLinearGradient(panelX + 75, currentY - 18, panelX + 75, currentY + 17);
      buttonGradient.addColorStop(0, 'rgba(52, 152, 219, 0.9)');
      buttonGradient.addColorStop(1, 'rgba(41, 128, 185, 0.9)');
      this.ctx.fillStyle = buttonGradient;
      this.ctx.fillRect(panelX + 75, currentY - 18, 300, 35);
      
      // Button border
      this.ctx.strokeStyle = '#3498db';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(panelX + 75, currentY - 18, 300, 35);
      
      // Button highlight
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(panelX + 76, currentY - 17, 298, 33);
      
      // Button text
      this.ctx.font = 'bold 18px Arial';
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillText(`${button.key} - ${button.text}`, this.canvas.width / 2, currentY);
    });

    // Instructions with debugging info
    this.ctx.font = '14px Arial';
    this.ctx.fillStyle = '#95a5a6';
    this.ctx.fillText('Press the keys shown above (R, N, M)', this.canvas.width / 2, panelY + panelHeight - 40);
    this.ctx.fillText('If keys don\'t work, click and try again', this.canvas.width / 2, panelY + panelHeight - 20);

    // Reset text alignment
    this.ctx.textAlign = 'left';
  }

  private renderLoadingScreen(): void {
    this.ctx.fillStyle = GameConfig.BLACK;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.ctx.fillStyle = GameConfig.WHITE;
    this.ctx.font = '32px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Loading Assets...', this.canvas.width / 2, this.canvas.height / 2);
    
    // Loading bar
    const progress = this.assetManager.getLoadProgress();
    const barWidth = 300;
    const barHeight = 20;
    const barX = (this.canvas.width - barWidth) / 2;
    const barY = this.canvas.height / 2 + 50;
    
    this.ctx.fillStyle = GameConfig.GRAY;
    this.ctx.fillRect(barX, barY, barWidth, barHeight);
    
    this.ctx.fillStyle = GameConfig.GREEN;
    this.ctx.fillRect(barX, barY, barWidth * progress, barHeight);
    
    this.ctx.strokeStyle = GameConfig.WHITE;
    this.ctx.strokeRect(barX, barY, barWidth, barHeight);
    
    this.ctx.font = '16px Arial';
    this.ctx.fillStyle = GameConfig.WHITE;
    this.ctx.fillText(`${Math.round(progress * 100)}%`, this.canvas.width / 2, barY + 40);
    
    this.ctx.textAlign = 'left';
  }
}