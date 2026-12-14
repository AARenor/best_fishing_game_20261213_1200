import { Game } from './game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

// Handle keyboard input
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    game.cast();
  }
});

// Handle mouse input
canvas.addEventListener('click', () => game.cast());

// Handle touch input
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  game.cast();
});

// Start the game loop
game.start();
