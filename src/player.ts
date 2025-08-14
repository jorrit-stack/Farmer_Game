import { Vector2, GameObject } from './types';
import { GameConfig } from './config';
import { clamp } from './utils';
import { InputManager } from './input';
import { AssetManager } from './assetManager';

export class Player implements GameObject {
  position: Vector2;
  size: Vector2;
  hasApron: boolean = false;
  hasHat: boolean = false;
  hasUmbrella: boolean = false;
  hasBoots: boolean = false;
  hasGloves: boolean = false;

  constructor(x: number, y: number) {
    this.position = { x, y };
    this.size = { x: GameConfig.PLAYER_SIZE.width, y: GameConfig.PLAYER_SIZE.height };
  }

  update(deltaTime: number, input: InputManager, gameState: any): void {
    const movement = input.getMovementVector();
    
    // Check if player is trying to run (shift key)
    const isRunning = input.isPressed('ShiftLeft') || input.isPressed('ShiftRight');
    
    // Calculate speed based on running, stamina, weather, and power-ups
    let speed = GameConfig.PLAYER_SPEED;
    
    if (isRunning && gameState.stamina > 0) {
      speed *= 1.8; // 80% speed boost when running
      gameState.isRunning = true;
    } else {
      gameState.isRunning = false;
    }
    
    // Weather effects
    if (gameState.weather === 'rain') {
      speed *= GameConfig.RAIN_SLOW_FACTOR;
    } else if (gameState.weather === 'storm') {
      speed *= GameConfig.MUD_SLOW_FACTOR;
    }
    
    // Power-up effects
    if (gameState.speedBoostTimer > 0) {
      speed *= 1.5;
    }
    
    // Apply movement with calculated speed
    if (movement.x !== 0 || movement.y !== 0) {
      this.position.x += movement.x * speed;
      this.position.y += movement.y * speed;
    }

    // Keep player within screen bounds
    this.position.x = clamp(this.position.x, 0, GameConfig.SCREEN_WIDTH - this.size.x);
    this.position.y = clamp(this.position.y, 0, GameConfig.SCREEN_HEIGHT - this.size.y);
  }

  render(ctx: CanvasRenderingContext2D, assetManager: AssetManager): void {
    // Use appropriate farmer sprite based on equipment
    let farmerImage: HTMLImageElement | null = null;
    
    if (this.hasApron && this.hasHat) {
      farmerImage = assetManager.getImage('farmerEquipped');
    } else {
      farmerImage = assetManager.getImage('farmer');
    }

    if (farmerImage) {
      ctx.drawImage(
        farmerImage,
        this.position.x,
        this.position.y,
        this.size.x,
        this.size.y
      );
    } else {
      // Fallback to colored rectangle if image not available
      let color = GameConfig.BLUE;
      
      if (this.hasApron && this.hasHat) {
        color = GameConfig.GREEN;
      } else if (this.hasApron || this.hasHat) {
        color = GameConfig.YELLOW;
      }

      ctx.fillStyle = color;
      ctx.fillRect(this.position.x, this.position.y, this.size.x, this.size.y);
      
      // Draw a simple face
      ctx.fillStyle = GameConfig.BLACK;
      ctx.fillRect(this.position.x + 20, this.position.y + 20, 8, 8);
      ctx.fillRect(this.position.x + 52, this.position.y + 20, 8, 8);
      ctx.fillRect(this.position.x + 30, this.position.y + 40, 20, 4);
    }
  }

  getBounds() {
    return {
      x: this.position.x,
      y: this.position.y,
      width: this.size.x,
      height: this.size.y
    };
  }



  collectItem(itemType: 'apron' | 'hat' | 'umbrella' | 'boots' | 'gloves'): void {
    switch (itemType) {
      case 'apron':
        this.hasApron = true;
        break;
      case 'hat':
        this.hasHat = true;
        break;
      case 'umbrella':
        this.hasUmbrella = true;
        break;
      case 'boots':
        this.hasBoots = true;
        break;
      case 'gloves':
        this.hasGloves = true;
        break;
    }
  }

  canAccessYard(requiredEquipment: string[]): boolean {
    const hasEquipment = {
      apron: this.hasApron,
      hat: this.hasHat,
      umbrella: this.hasUmbrella,
      boots: this.hasBoots,
      gloves: this.hasGloves
    };

    return requiredEquipment.every(equipment => hasEquipment[equipment as keyof typeof hasEquipment]);
  }
}