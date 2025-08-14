import { Game } from './game';

function main() {
  const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
  if (!canvas) {
    console.error('Could not find game canvas');
    return;
  }

  const game = new Game(canvas);
  game.start();
}

// Start the game when the page loads
window.addEventListener('DOMContentLoaded', main);