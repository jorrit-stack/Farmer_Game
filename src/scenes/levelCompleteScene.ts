import { GameConfig } from '../config';
import { InputManager } from '../input';
import { getLevelConfig, LEVELS } from '../levels';

export class LevelCompleteScene {
  private selectedOption: number = 0;
  private options = ['Next Level', 'Restart Level', 'Main Menu'];

  constructor(private level: number, private score: number, private totalScore: number) {}

  update(input: InputManager): { action: string; data?: any } {
    // Handle navigation
    if (input.isPressed('ArrowUp') || input.isPressed('KeyW')) {
      this.selectedOption = Math.max(0, this.selectedOption - 1);
    }
    if (input.isPressed('ArrowDown') || input.isPressed('KeyS')) {
      this.selectedOption = Math.min(this.options.length - 1, this.selectedOption + 1);
    }
    
    if (input.isPressed('Enter') || input.isPressed('Space')) {
      switch (this.selectedOption) {
        case 0:
          if (this.level < LEVELS.length) {
            return { action: 'nextLevel' };
          } else {
            return { action: 'gameComplete' };
          }
        case 1:
          return { action: 'restartLevel' };
        case 2:
          return { action: 'mainMenu' };
      }
    }

    return { action: 'none' };
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Background overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, GameConfig.SCREEN_WIDTH, GameConfig.SCREEN_HEIGHT);

    // Panel
    const panelWidth = 500;
    const panelHeight = 400;
    const panelX = (GameConfig.SCREEN_WIDTH - panelWidth) / 2;
    const panelY = (GameConfig.SCREEN_HEIGHT - panelHeight) / 2;
    
    const panelGradient = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelHeight);
    panelGradient.addColorStop(0, 'rgba(46, 204, 113, 0.95)');
    panelGradient.addColorStop(1, 'rgba(39, 174, 96, 0.95)');
    ctx.fillStyle = panelGradient;
    ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
    
    ctx.strokeStyle = '#27ae60';
    ctx.lineWidth = 4;
    ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

    ctx.textAlign = 'center';

    // Success message
    ctx.font = '48px Arial';
    ctx.fillStyle = '#f39c12';
    ctx.fillText('🏆', GameConfig.SCREEN_WIDTH / 2, panelY + 70);
    
    ctx.font = 'bold 32px Arial';
    ctx.fillStyle = '#ecf0f1';
    ctx.fillText('LEVEL COMPLETE!', GameConfig.SCREEN_WIDTH / 2, panelY + 110);

    // Level info
    const levelConfig = getLevelConfig(this.level);
    ctx.font = '20px Arial';
    ctx.fillText(`${levelConfig.name}`, GameConfig.SCREEN_WIDTH / 2, panelY + 140);

    // Score info
    ctx.font = '18px Arial';
    ctx.fillText(`Level Score: ${this.score}`, GameConfig.SCREEN_WIDTH / 2, panelY + 170);
    ctx.fillText(`Total Score: ${this.totalScore}`, GameConfig.SCREEN_WIDTH / 2, panelY + 195);

    // Next level preview or completion message
    if (this.level < LEVELS.length) {
      const nextLevel = getLevelConfig(this.level + 1);
      ctx.font = '16px Arial';
      ctx.fillStyle = '#f8c471';
      ctx.fillText(`Next: ${nextLevel.name}`, GameConfig.SCREEN_WIDTH / 2, panelY + 225);
      ctx.fillText(`${nextLevel.description}`, GameConfig.SCREEN_WIDTH / 2, panelY + 245);
    } else {
      ctx.font = 'bold 20px Arial';
      ctx.fillStyle = '#f39c12';
      ctx.fillText('🎉 CONGRATULATIONS! 🎉', GameConfig.SCREEN_WIDTH / 2, panelY + 230);
      ctx.font = '16px Arial';
      ctx.fillStyle = '#ecf0f1';
      ctx.fillText('You completed all levels!', GameConfig.SCREEN_WIDTH / 2, panelY + 255);
    }

    // Menu options
    const startY = panelY + 290;
    this.options.forEach((option, index) => {
      const y = startY + index * 35;
      const isSelected = index === this.selectedOption;

      // Adjust first option text if game is complete
      let displayText = option;
      if (index === 0 && this.level >= LEVELS.length) {
        displayText = 'Play Again';
      }

      if (isSelected) {
        ctx.fillStyle = 'rgba(52, 152, 219, 0.5)';
        ctx.fillRect(panelX + 100, y - 20, 300, 30);
      }

      ctx.fillStyle = isSelected ? '#3498db' : '#ecf0f1';
      ctx.font = isSelected ? 'bold 18px Arial' : '16px Arial';
      ctx.fillText(displayText, GameConfig.SCREEN_WIDTH / 2, y);
    });

    ctx.textAlign = 'left';
  }
}