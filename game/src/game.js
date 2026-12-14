import { Renderer } from './renderer.js';
import { FishPool } from './fish.js';
import { Rod } from './rod.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.renderer = new Renderer(this.ctx, canvas);
    this.fishPool = new FishPool();
    this.rod = new Rod();
    
    this.gameTime = 6; // 6 AM start
    this.caught = [];
    this.earnings = 0;
    this.targetCatch = 5;
    this.isGameOver = false;
    this.isCasting = false;
    this.castReadyTime = 0;
    
    this.updateUI();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  cast() {
    if (this.isGameOver || this.isCasting) return;
    if (Date.now() - this.castReadyTime < 500) return; // Debounce
    
    this.isCasting = true;
    this.castReadyTime = Date.now();
    this.rod.cast();
    
    // Try to catch a fish
    setTimeout(() => this.attemptCatch(), 1500);
  }

  attemptCatch() {
    const fish = this.fishPool.getRandomFish(this.gameTime);
    if (fish && Math.random() > 0.3) { // 70% catch rate when casting
      this.caught.push(fish);
      this.earnings += fish.value;
      this.showMessage(`Caught a ${fish.name}! +$${fish.value}`);
      this.rod.catchFish();
      
      this.updateUI();
      
      if (this.caught.length >= this.targetCatch) {
        this.endGame(true);
      }
    } else {
      this.showMessage('No bite...');
    }
    
    this.isCasting = false;
  }

  showMessage(text) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.classList.add('show');
    setTimeout(() => msg.classList.remove('show'), 1500);
    
    const status = document.getElementById('status');
    status.textContent = text;
  }

  updateUI() {
    const hour = Math.floor(this.gameTime);
    const min = Math.round((this.gameTime - hour) * 60);
    const timeStr = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    
    document.getElementById('time').textContent = timeStr;
    document.getElementById('caught').textContent = this.caught.length;
    document.getElementById('earnings').textContent = this.earnings;
    
    const logEntries = document.getElementById('log-entries');
    logEntries.innerHTML = this.caught
      .map(f => `<div>🐟 <span class="fish-name">${f.name}</span> <span class="fish-value">+$${f.value}</span></div>`)
      .join('');
  }

  endGame(won) {
    this.isGameOver = true;
    if (won) {
      this.showMessage(`Day Complete! Total: $${this.earnings}`);
    }
  }

  start() {
    const gameLoop = () => {
      // Update game time (1 second = 1 game minute)
      this.gameTime += 0.1; // ~6 seconds per hour
      
      // End game at 18:00 (6 PM)
      if (this.gameTime >= 18 && !this.isGameOver) {
        this.endGame(false);
      }
      
      // Render
      this.renderer.render(this);
      
      requestAnimationFrame(gameLoop);
    };
    
    gameLoop();
  }
}
