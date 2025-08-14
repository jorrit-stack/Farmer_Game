import { GameConfig } from '../config';
import { InputManager } from '../input';

export class MenuScene {
  private selectedOption: number = 0;
  private options = ['Start Game', 'Instructions', 'Credits'];

  update(input: InputManager): { action: string; data?: any } {
    // Handle menu navigation
    if (input.isPressed('ArrowUp') || input.isPressed('KeyW')) {
      this.selectedOption = Math.max(0, this.selectedOption - 1);
    }
    if (input.isPressed('ArrowDown') || input.isPressed('KeyS')) {
      this.selectedOption = Math.min(this.options.length - 1, this.selectedOption + 1);
    }
    
    if (input.isPressed('Enter') || input.isPressed('Space')) {
      switch (this.selectedOption) {
        case 0:
          return { action: 'startGame' };
        case 1:
          return { action: 'showInstructions' };
        case 2:
          return { action: 'showCredits' };
      }
    }

    return { action: 'none' };
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, GameConfig.SCREEN_HEIGHT);
    gradient.addColorStop(0, '#2c3e50');
    gradient.addColorStop(1, '#34495e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);

    // Title
    ctx.fillStyle = '#f39c12';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🥔 POTATO HARVEST 🥔', GameConfig.SCREEN_WIDTH / 2, 150);

    ctx.fillStyle = '#ecf0f1';
    ctx.font = '24px Arial';
    ctx.fillText('Racing Game', GameConfig.SCREEN_WIDTH / 2, 190);

    // Menu options
    this.options.forEach((option, index) => {
      const y = 280 + index * 60;
      const isSelected = index === this.selectedOption;

      // Selection highlight
      if (isSelected) {
        ctx.fillStyle = 'rgba(52, 152, 219, 0.3)';
        ctx.fillRect(GameConfig.SCREEN_WIDTH / 2 - 150, y - 35, 300, 50);
        
        ctx.strokeStyle = '#3498db';
        ctx.lineWidth = 2;
        ctx.strokeRect(GameConfig.SCREEN_WIDTH / 2 - 150, y - 35, 300, 50);
      }

      // Option text
      ctx.fillStyle = isSelected ? '#3498db' : '#ecf0f1';
      ctx.font = isSelected ? 'bold 28px Arial' : '24px Arial';
      ctx.fillText(option, GameConfig.SCREEN_WIDTH / 2, y);
    });

    // Instructions
    ctx.fillStyle = '#95a5a6';
    ctx.font = '16px Arial';
    ctx.fillText('Use WASD/Arrow Keys to navigate, ENTER to select', GameConfig.SCREEN_WIDTH / 2, 500);
    ctx.fillText('Hold SHIFT to run in game', GameConfig.SCREEN_WIDTH / 2, 525);

    ctx.textAlign = 'left';
  }
}