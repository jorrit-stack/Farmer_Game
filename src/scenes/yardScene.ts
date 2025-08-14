import { Potato, Snail, MudPatch, PowerUp, Weather, Tractor, Barn } from '../types';
import { GameConfig } from '../config';
import { Player } from '../player';
import { checkCollision, distance, normalize, randomInt } from '../utils';
import { AssetManager } from '../assetManager';

export class YardScene {
  private potatoes: Potato[] = [];
  private snails: Snail[] = [];
  private mudPatches: MudPatch[] = [];
  private powerUps: PowerUp[] = [];
  private tractor: Tractor;
  private barn: Barn;
  private goodPotatoesRemaining: number = 0;
  private rainDrops: Array<{x: number, y: number, speed: number}> = [];

  constructor(private levelConfig?: any) {
    this.initializePotatoes();
    this.initializeSnails();
    this.initializeMudPatches();
    this.initializeTractor();
    this.initializeBarn();
    this.spawnPowerUp();
  }

  private initializePotatoes(): void {
    this.potatoes = [];
    
    const goodCount = this.levelConfig?.potatoCount || GameConfig.GOOD_POTATO_COUNT;
    const rottenCount = this.levelConfig?.rottenCount || GameConfig.ROTTEN_POTATO_COUNT;
    
    const potatoVarieties: Array<'good' | 'red' | 'yellow' | 'purple' | 'sweet'> = 
      ['good', 'red', 'yellow', 'purple', 'sweet'];
    
    // Generate good potatoes with varieties
    for (let i = 0; i < goodCount; i++) {
      const variety = potatoVarieties[randomInt(0, potatoVarieties.length - 1)];
      this.potatoes.push({
        position: {
          x: randomInt(100, GameConfig.SCREEN_WIDTH - 200), // Leave space for tractor and barn
          y: randomInt(100, GameConfig.SCREEN_HEIGHT - 150)
        },
        type: variety,
        harvested: false,
        variety: variety,
        inTractor: false
      });
    }

    // Generate rotten potatoes
    for (let i = 0; i < rottenCount; i++) {
      this.potatoes.push({
        position: {
          x: randomInt(100, GameConfig.SCREEN_WIDTH - 200),
          y: randomInt(100, GameConfig.SCREEN_HEIGHT - 150)
        },
        type: 'rotten',
        harvested: false,
        inTractor: false
      });
    }

    this.goodPotatoesRemaining = goodCount;
  }

  private initializeSnails(): void {
    this.snails = [];
    
    const snailCount = this.levelConfig?.snailCount || GameConfig.SNAIL_COUNT;
    const snailSpeed = this.levelConfig?.snailSpeed || GameConfig.SNAIL_SPEED;
    const varieties: Array<'normal' | 'garden' | 'slug' | 'fast'> = ['normal', 'garden', 'slug', 'fast'];
    
    for (let i = 0; i < snailCount; i++) {
      const variety = varieties[randomInt(0, varieties.length - 1)];
      this.snails.push({
        position: {
          x: randomInt(0, GameConfig.SCREEN_WIDTH - GameConfig.SNAIL_SIZE),
          y: randomInt(0, GameConfig.SCREEN_HEIGHT - GameConfig.SNAIL_SIZE)
        },
        target: null,
        speed: variety === 'fast' ? snailSpeed * 1.5 : snailSpeed,
        generation: 1,
        variety: variety
      });
    }
  }

  private initializeMudPatches(): void {
    this.mudPatches = [];
    
    // Create some mud patches that appear during storms
    for (let i = 0; i < 4; i++) {
      this.mudPatches.push({
        position: {
          x: randomInt(100, GameConfig.SCREEN_WIDTH - 100),
          y: randomInt(100, GameConfig.SCREEN_HEIGHT - 100)
        },
        radius: randomInt(30, 50),
        active: false
      });
    }
  }

  private spawnPowerUp(): void {
    if (this.powerUps.filter(p => !p.collected).length < 2) {
      const types: Array<'speed' | 'freeze' | 'shield' | 'multiplier'> = ['speed', 'freeze', 'shield', 'multiplier'];
      this.powerUps.push({
        position: {
          x: randomInt(50, GameConfig.SCREEN_WIDTH - 50),
          y: randomInt(50, GameConfig.SCREEN_HEIGHT - 50)
        },
        type: types[randomInt(0, types.length - 1)],
        collected: false,
        duration: 8 // 8 seconds duration
      });
    }
  }

  private initializeTractor(): void {
    this.tractor = {
      position: { x: 50, y: GameConfig.SCREEN_HEIGHT - 100 },
      capacity: 5,
      currentLoad: 0,
      potatoes: []
    };
  }

  private initializeBarn(): void {
    this.barn = {
      position: { x: GameConfig.SCREEN_WIDTH - 150, y: GameConfig.SCREEN_HEIGHT - 120 },
      type: Math.random() > 0.5 ? 'barn1' : 'barn2',
      capacity: 50,
      stored: 0
    };
  }

  private spawnSnail(generation: number): void {
    if (this.snails.length < GameConfig.MAX_SNAILS) {
      const speed = GameConfig.SNAIL_SPEED + (generation - 1) * GameConfig.SNAIL_SPEED_INCREASE;
      const varieties: Array<'normal' | 'garden' | 'slug' | 'fast'> = ['normal', 'garden', 'slug', 'fast'];
      const variety = varieties[randomInt(0, varieties.length - 1)];
      
      this.snails.push({
        position: {
          x: randomInt(0, GameConfig.SCREEN_WIDTH - GameConfig.SNAIL_SIZE),
          y: randomInt(0, GameConfig.SCREEN_HEIGHT - GameConfig.SNAIL_SIZE)
        },
        target: null,
        speed: variety === 'fast' ? speed * 1.5 : speed,
        generation: generation,
        variety: variety
      });
    }
  }

  update(deltaTime: number, player: Player, gameState: any): { scoreChange: number } {
    let scoreChange = 0;
    const playerBounds = player.getBounds();
    const currentTime = Date.now();

    // Update weather effects
    this.updateWeatherEffects(deltaTime, gameState);
    
    // Update stamina
    this.updateStamina(deltaTime, gameState, player);
    
    // Spawn new snails over time
    if (currentTime - gameState.nextSnailSpawn > GameConfig.SNAIL_SPAWN_INTERVAL * 1000) {
      gameState.snailWave++;
      this.spawnSnail(gameState.snailWave);
      gameState.nextSnailSpawn = currentTime;
    }

    // Check potato collection with enhanced mechanics
    this.potatoes.forEach(potato => {
      if (!potato.harvested) {
        const potatoBounds = {
          x: potato.position.x,
          y: potato.position.y,
          width: GameConfig.POTATO_SIZE,
          height: GameConfig.POTATO_SIZE
        };

        if (checkCollision(playerBounds, potatoBounds)) {
          potato.harvested = true;
          
          if (potato.type === 'good') {
            let points = GameConfig.GOOD_POTATO_POINTS;
            
            // Combo system
            if (currentTime - gameState.lastHarvestTime < 2000) { // Within 2 seconds
              gameState.comboCount++;
              if (gameState.comboCount > 1) {
                points = Math.floor(points * (1 + gameState.comboCount * 0.2));
              }
            } else {
              gameState.comboCount = 1;
            }
            
            // Speed bonus
            if (currentTime - gameState.lastHarvestTime < 1000) {
              points += GameConfig.SPEED_BONUS_THRESHOLD;
            }
            
            // Multiplier power-up
            if (gameState.multiplierTimer > 0) {
              points = Math.floor(points * GameConfig.COMBO_MULTIPLIER);
            }
            
            scoreChange += points;
            this.goodPotatoesRemaining--;
            gameState.lastHarvestTime = currentTime;
            
          } else {
            scoreChange -= GameConfig.ROTTEN_POTATO_PENALTY;
            gameState.comboCount = 0; // Break combo on rotten potato
            
            // Shield protects from penalty
            if (gameState.shieldTimer > 0) {
              scoreChange += GameConfig.ROTTEN_POTATO_PENALTY; // Negate penalty
            }
          }
        }
      }
    });

    // Check power-up collection
    this.powerUps.forEach(powerUp => {
      if (!powerUp.collected) {
        const powerUpBounds = {
          x: powerUp.position.x,
          y: powerUp.position.y,
          width: 30,
          height: 30
        };

        if (checkCollision(playerBounds, powerUpBounds)) {
          powerUp.collected = true;
          this.activatePowerUp(powerUp.type, gameState);
        }
      }
    });

    // Update snails
    this.updateSnails(deltaTime, gameState);
    
    // Spawn new power-ups occasionally
    if (Math.random() < 0.002) { // 0.2% chance per frame
      this.spawnPowerUp();
    }

    return { scoreChange };
  }

  private updateSnails(deltaTime: number, gameState: any): void {
    this.snails.forEach(snail => {
      // Snails are frozen during freeze power-up
      if (gameState.freezeTimer > 0) return;
      
      // Find nearest good potato
      let nearestPotato: Potato | null = null;
      let nearestDistance = Infinity;

      this.potatoes.forEach(potato => {
        if (!potato.harvested && potato.type === 'good') {
          const dist = distance(snail.position, potato.position);
          if (dist < nearestDistance) {
            nearestDistance = dist;
            nearestPotato = potato;
          }
        }
      });

      // Move towards target
      if (nearestPotato) {
        snail.target = nearestPotato.position;
        const direction = normalize({
          x: snail.target.x - snail.position.x,
          y: snail.target.y - snail.position.y
        });

        // Weather affects snail speed too
        let effectiveSpeed = snail.speed;
        if (gameState.weather === 'rain') {
          effectiveSpeed *= 0.8; // Snails slower in rain
        } else if (gameState.weather === 'storm') {
          effectiveSpeed *= 1.2; // But faster in storms!
        }

        snail.position.x += direction.x * effectiveSpeed;
        snail.position.y += direction.y * effectiveSpeed;

        // Check if snail reached potato
        if (distance(snail.position, nearestPotato.position) < GameConfig.SNAIL_SIZE) {
          nearestPotato.harvested = true;
          this.goodPotatoesRemaining--;
        }
      }
    });
  }

  private updateWeatherEffects(deltaTime: number, gameState: any): void {
    gameState.weatherTimer -= deltaTime;
    
    if (gameState.weatherTimer <= 0) {
      // Change weather
      const weathers: Array<'sunny' | 'rain' | 'storm'> = ['sunny', 'sunny', 'rain', 'storm']; // Sunny more likely
      gameState.weather = weathers[randomInt(0, weathers.length - 1)];
      gameState.weatherTimer = GameConfig.WEATHER_CHANGE_INTERVAL;
      
      // Activate/deactivate mud patches during storms
      this.mudPatches.forEach(mud => {
        mud.active = gameState.weather === 'storm';
      });
    }

    // Update rain drops for visual effect
    if (gameState.weather === 'rain' || gameState.weather === 'storm') {
      // Add new rain drops
      if (Math.random() < 0.3) {
        this.rainDrops.push({
          x: Math.random() * GameConfig.SCREEN_WIDTH,
          y: -10,
          speed: 200 + Math.random() * 100
        });
      }
      
      // Update existing rain drops
      this.rainDrops = this.rainDrops.filter(drop => {
        drop.y += drop.speed * deltaTime;
        return drop.y < GameConfig.SCREEN_HEIGHT + 10;
      });
    } else {
      this.rainDrops = [];
    }
  }

  private updateStamina(deltaTime: number, gameState: any, player: Player): void {
    if (gameState.isRunning) {
      gameState.stamina -= GameConfig.STAMINA_DRAIN_RATE * deltaTime;
      if (gameState.stamina < 0) gameState.stamina = 0;
    } else {
      gameState.stamina += GameConfig.STAMINA_REGEN_RATE * deltaTime;
      if (gameState.stamina > GameConfig.STAMINA_MAX) gameState.stamina = GameConfig.STAMINA_MAX;
    }
  }

  private activatePowerUp(type: string, gameState: any): void {
    switch (type) {
      case 'speed':
        gameState.speedBoostTimer = 8;
        break;
      case 'freeze':
        gameState.freezeTimer = 5;
        break;
      case 'shield':
        gameState.shieldTimer = 10;
        break;
      case 'multiplier':
        gameState.multiplierTimer = 12;
        break;
    }
  }

  render(ctx: CanvasRenderingContext2D, assetManager: AssetManager, gameState?: any): void {
    // Draw yard background
    const yardImage = assetManager.getImage('yard');
    if (yardImage) {
      ctx.drawImage(yardImage, 0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);
    } else {
      // Fallback yard background with grass pattern
      ctx.fillStyle = '#228B22';
      ctx.fillRect(0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);
      
      // Draw grass texture
      ctx.fillStyle = '#32CD32';
      for (let x = 0; x < GameConfig.SCREEN_WIDTH; x += 20) {
        for (let y = 0; y < GameConfig.SCREEN_HEIGHT; y += 20) {
          if (Math.random() > 0.7) {
            ctx.fillRect(x + Math.random() * 10, y + Math.random() * 10, 3, 8);
          }
        }
      }
      
      // Draw dirt patches
      ctx.fillStyle = '#8B4513';
      for (let i = 0; i < 5; i++) {
        const x = Math.random() * GameConfig.SCREEN_WIDTH;
        const y = Math.random() * GameConfig.SCREEN_HEIGHT;
        ctx.beginPath();
        ctx.arc(x, y, 30 + Math.random() * 20, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw potatoes with varieties
    this.potatoes.forEach(potato => {
      if (!potato.harvested && !potato.inTractor) {
        let imageKey = 'goodPotato';
        
        // Map potato types to image keys
        switch (potato.type) {
          case 'red': imageKey = 'potatoRed'; break;
          case 'yellow': imageKey = 'potatoYellow'; break;
          case 'purple': imageKey = 'potatoPurple'; break;
          case 'sweet': imageKey = 'potatoSweet'; break;
          case 'rotten': imageKey = 'rottenPotato'; break;
          default: imageKey = 'goodPotato'; break;
        }
        
        const potatoImage = assetManager.getImage(imageKey);
        
        if (potatoImage) {
          ctx.drawImage(
            potatoImage,
            potato.position.x,
            potato.position.y,
            GameConfig.POTATO_SIZE,
            GameConfig.POTATO_SIZE
          );
        } else {
          // Fallback rendering based on type
          const colors = {
            good: '#8B4513',
            red: '#cc6666',
            yellow: '#f4d03f',
            purple: '#8e44ad',
            sweet: '#e67e22',
            rotten: '#2F4F2F'
          };
          
          ctx.fillStyle = colors[potato.type] || colors.good;
          ctx.beginPath();
          ctx.arc(
            potato.position.x + GameConfig.POTATO_SIZE / 2,
            potato.position.y + GameConfig.POTATO_SIZE / 2,
            GameConfig.POTATO_SIZE / 2,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    });

    // Draw snails with varieties
    this.snails.forEach(snail => {
      let imageKey = 'snail';
      
      // Map snail varieties to image keys
      switch (snail.variety) {
        case 'garden': imageKey = 'snailGarden'; break;
        case 'slug': imageKey = 'snailSlug'; break;
        case 'fast': imageKey = 'snailFast'; break;
        default: imageKey = 'snail'; break;
      }
      
      const snailImage = assetManager.getImage(imageKey);
      
      if (snailImage) {
        ctx.drawImage(
          snailImage,
          snail.position.x,
          snail.position.y,
          GameConfig.SNAIL_SIZE,
          GameConfig.SNAIL_SIZE
        );
      } else {
        // Fallback with variety colors
        const colors = {
          normal: '#FFA500',
          garden: '#27ae60',
          slug: '#f39c12',
          fast: '#3498db'
        };
        
        ctx.fillStyle = colors[snail.variety] || colors.normal;
        ctx.beginPath();
        ctx.arc(
          snail.position.x + GameConfig.SNAIL_SIZE / 2,
          snail.position.y + GameConfig.SNAIL_SIZE / 2,
          GameConfig.SNAIL_SIZE / 2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    });

    // Render mud patches during storms
    if (gameState?.weather === 'storm') {
      this.mudPatches.forEach(mud => {
        if (mud.active) {
          ctx.fillStyle = 'rgba(101, 67, 33, 0.6)';
          ctx.beginPath();
          ctx.arc(mud.position.x, mud.position.y, mud.radius, 0, Math.PI * 2);
          ctx.fill();
          
          // Mud texture
          ctx.fillStyle = 'rgba(139, 69, 19, 0.4)';
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x = mud.position.x + Math.cos(angle) * (mud.radius * 0.7);
            const y = mud.position.y + Math.sin(angle) * (mud.radius * 0.7);
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
    }

    // Render power-ups
    this.powerUps.forEach(powerUp => {
      if (!powerUp.collected) {
        const colors = {
          speed: '#00ff00',
          freeze: '#00ffff', 
          shield: '#ffff00',
          multiplier: '#ff00ff'
        };
        
        const icons = {
          speed: '⚡',
          freeze: '❄️',
          shield: '🛡️',
          multiplier: '✨'
        };

        // Power-up glow effect
        ctx.shadowColor = colors[powerUp.type];
        ctx.shadowBlur = 10;
        ctx.fillStyle = colors[powerUp.type];
        ctx.beginPath();
        ctx.arc(powerUp.position.x + 15, powerUp.position.y + 15, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Power-up icon
        ctx.font = '20px Arial';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(icons[powerUp.type], powerUp.position.x + 5, powerUp.position.y + 20);
      }
    });

    // Render weather effects
    if (gameState?.weather === 'rain' || gameState?.weather === 'storm') {
      ctx.strokeStyle = gameState.weather === 'storm' ? '#4a90e2' : '#87ceeb';
      ctx.lineWidth = gameState.weather === 'storm' ? 3 : 1;
      
      this.rainDrops.forEach(drop => {
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 2, drop.y - 10);
        ctx.stroke();
      });
    }

    // Weather overlay
    if (gameState?.weather === 'storm') {
      ctx.fillStyle = 'rgba(70, 130, 180, 0.2)';
      ctx.fillRect(0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);
    } else if (gameState?.weather === 'rain') {
      ctx.fillStyle = 'rgba(135, 206, 235, 0.1)';
      ctx.fillRect(0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);
    }

    // Draw tractor
    const tractorImage = assetManager.getImage('tractor');
    if (tractorImage) {
      ctx.drawImage(
        tractorImage,
        this.tractor.position.x,
        this.tractor.position.y,
        80,
        50
      );
    } else {
      // Fallback tractor
      ctx.fillStyle = '#27ae60';
      ctx.fillRect(this.tractor.position.x, this.tractor.position.y, 80, 50);
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(this.tractor.position.x + 10, this.tractor.position.y + 5, 30, 25);
    }

    // Draw tractor load indicator
    if (this.tractor.currentLoad > 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(this.tractor.position.x, this.tractor.position.y - 20, 80, 15);
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Arial';
      ctx.fillText(`Load: ${this.tractor.currentLoad}/${this.tractor.capacity}`, 
                   this.tractor.position.x + 5, this.tractor.position.y - 8);
    }

    // Draw barn
    const barnImage = assetManager.getImage(this.barn.type);
    if (barnImage) {
      ctx.drawImage(
        barnImage,
        this.barn.position.x,
        this.barn.position.y,
        120,
        100
      );
    } else {
      // Fallback barn
      ctx.fillStyle = '#cc0000';
      ctx.fillRect(this.barn.position.x, this.barn.position.y, 120, 100);
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.moveTo(this.barn.position.x, this.barn.position.y);
      ctx.lineTo(this.barn.position.x + 60, this.barn.position.y - 20);
      ctx.lineTo(this.barn.position.x + 120, this.barn.position.y);
      ctx.closePath();
      ctx.fill();
    }

    // Draw barn storage indicator
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(this.barn.position.x, this.barn.position.y - 25, 120, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial';
    ctx.fillText(`Stored: ${this.barn.stored}/${this.barn.capacity}`, 
                 this.barn.position.x + 10, this.barn.position.y - 10);
  }

  getGoodPotatoesRemaining(): number {
    return this.goodPotatoesRemaining;
  }

  isComplete(): boolean {
    return this.goodPotatoesRemaining <= 0;
  }
}