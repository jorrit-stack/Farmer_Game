import { Collectible } from '../types';
import { GameConfig } from '../config';
import { Player } from '../player';
import { checkCollision } from '../utils';
import { AssetManager } from '../assetManager';

export class HouseScene {
  private collectibles: Collectible[] = [];

  constructor(private levelConfig?: any) {
    this.initializeCollectibles();
  }

  private initializeCollectibles(): void {
    const requiredEquipment = this.levelConfig?.requiredEquipment || ['apron', 'hat'];
    
    this.collectibles = [];
    const positions = [
      { x: 200, y: 300 },
      { x: 500, y: 200 },
      { x: 150, y: 450 },
      { x: 550, y: 400 },
      { x: 350, y: 250 }
    ];

    requiredEquipment.forEach((equipment: string, index: number) => {
      if (index < positions.length) {
        this.collectibles.push({
          position: positions[index],
          collected: false,
          type: equipment as any
        });
      }
    });
  }

  update(player: Player): void {
    const playerBounds = player.getBounds();

    this.collectibles.forEach(item => {
      if (!item.collected) {
        const itemBounds = {
          x: item.position.x,
          y: item.position.y,
          width: GameConfig.ITEM_SIZE.width,
          height: GameConfig.ITEM_SIZE.height
        };

        if (checkCollision(playerBounds, itemBounds)) {
          item.collected = true;
          player.collectItem(item.type);
          
          // Update game state
          switch (item.type) {
            case 'apron':
              // This will be handled by the game state update
              break;
            case 'hat':
              break;
            case 'umbrella':
              break;
            case 'boots':
              break;
            case 'gloves':
              break;
          }
        }
      }
    });
  }

  render(ctx: CanvasRenderingContext2D, assetManager: AssetManager): void {
    // Draw house background
    const houseImage = assetManager.getImage('house');
    if (houseImage) {
      ctx.drawImage(houseImage, 0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);
    } else {
      // Fallback house background
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);
      
      // Draw wooden floor
      ctx.fillStyle = '#654321';
      ctx.fillRect(0, GameConfig.SCREEN_HEIGHT - 100, GameConfig.SCREEN_WIDTH, 100);
      
      // Draw walls with wood pattern
      ctx.fillStyle = '#A0522D';
      for (let i = 0; i < GameConfig.SCREEN_WIDTH; i += 40) {
        ctx.fillRect(i, 0, 2, GameConfig.SCREEN_HEIGHT - 100);
      }
    }

    // Draw collectibles
    this.collectibles.forEach(item => {
      if (!item.collected) {
        const itemImage = assetManager.getImage(item.type);
        
        if (itemImage) {
          // Add a subtle glow effect for collectible items
          ctx.shadowColor = item.type === 'apron' ? '#ff6b6b' : 
                           item.type === 'hat' ? '#feca57' :
                           item.type === 'umbrella' ? '#48cae4' :
                           item.type === 'boots' ? '#8b4513' : '#ff9ff3';
          ctx.shadowBlur = 8;
          
          ctx.drawImage(
            itemImage,
            item.position.x,
            item.position.y,
            GameConfig.ITEM_SIZE.width,
            GameConfig.ITEM_SIZE.height
          );
          
          ctx.shadowBlur = 0; // Reset shadow
        } else {
          // Enhanced fallback with better colors for each item type
          const itemColors = {
            apron: '#ff6b6b',
            hat: '#feca57', 
            umbrella: '#48cae4',
            boots: '#8b4513',
            gloves: '#ff9ff3'
          };
          
          ctx.fillStyle = itemColors[item.type] || GameConfig.RED;
          ctx.fillRect(
            item.position.x,
            item.position.y,
            GameConfig.ITEM_SIZE.width,
            GameConfig.ITEM_SIZE.height
          );
          
          // Add item-specific details
          ctx.fillStyle = '#ffffff';
          if (item.type === 'apron') {
            ctx.fillRect(item.position.x + 8, item.position.y + 8, 24, 24);
          } else if (item.type === 'hat') {
            ctx.beginPath();
            ctx.arc(item.position.x + 20, item.position.y + 20, 15, 0, Math.PI * 2);
            ctx.fill();
          } else if (item.type === 'umbrella') {
            ctx.beginPath();
            ctx.arc(item.position.x + 20, item.position.y + 15, 12, 0, Math.PI);
            ctx.fill();
          }
        }

        // Draw item labels with background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(item.position.x - 5, item.position.y - 25, 80, 20);
        ctx.fillStyle = GameConfig.BLACK;
        ctx.font = '14px Arial';
        ctx.fillText(
          item.type.toUpperCase(),
          item.position.x,
          item.position.y - 10
        );
      }
    });

    // Draw door to yard with better styling
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(GameConfig.SCREEN_WIDTH - 80, GameConfig.SCREEN_HEIGHT - 200, 80, 100);
    
    // Door frame
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 3;
    ctx.strokeRect(GameConfig.SCREEN_WIDTH - 80, GameConfig.SCREEN_HEIGHT - 200, 80, 100);
    
    // Door handle
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(GameConfig.SCREEN_WIDTH - 20, GameConfig.SCREEN_HEIGHT - 150, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Door label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(GameConfig.SCREEN_WIDTH - 75, GameConfig.SCREEN_HEIGHT - 165, 50, 15);
    ctx.fillStyle = GameConfig.BLACK;
    ctx.font = '10px Arial';
    ctx.fillText('TO YARD', GameConfig.SCREEN_WIDTH - 70, GameConfig.SCREEN_HEIGHT - 155);

    // Draw dynamic instructions based on level requirements
    const requiredEquipment = this.levelConfig?.requiredEquipment || ['apron', 'hat'];
    const equipmentNames = requiredEquipment.map((eq: string) => 
      eq.charAt(0).toUpperCase() + eq.slice(1)).join(', ');
    
    const instructionText = `Collect: ${equipmentNames} to access the yard!`;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(40, 30, Math.max(400, instructionText.length * 8), 30);
    ctx.fillStyle = GameConfig.BLACK;
    ctx.font = '16px Arial';
    ctx.fillText(instructionText, 50, 50);
  }

  shouldTransitionToYard(player: Player): boolean {
    const requiredEquipment = this.levelConfig?.requiredEquipment || ['apron', 'hat'];
    return player.canAccessYard(requiredEquipment) && 
           player.position.x > GameConfig.SCREEN_WIDTH - 100 &&
           player.position.y > GameConfig.SCREEN_HEIGHT - 200;
  }
}