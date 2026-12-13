// Fishing game main entry point

import { Game } from './game.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Set canvas size to window size
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Create and run the game
const game = new Game(canvas, ctx);
game.start();

// Handle keyboard input
document.addEventListener('keydown', (e) => {
  game.handleKeyDown(e.key);
});

document.addEventListener('keyup', (e) => {
  game.handleKeyUp(e.key);
});

// Handle mouse input
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  game.handleClick(x, y);
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  game.handleMouseMove(x, y);
});
