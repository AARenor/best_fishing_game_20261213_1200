// Fishing Quest - A complete fishing game
// Catch fish to earn money and reach the $500 goal before time runs out

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Set canvas size to window size
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Game state
const game = {
  gameActive: true,
  gameWon: false,
  timeLeft: 60, // seconds
  catches: [],
  totalValue: 0,
  catchCount: 0,
  targetGoal: 500,
  
  // Fishing line state
  lineCasting: false,
  lineAngle: 45,
  lineLength: 0,
  maxLineLength: 400,
  reelSpeed: 8,
  
  // Fish state
  activeFish: null,
  fishPool: [],
};

// Fish species with different values and depths
const fishSpecies = [
  { name: 'Bass', value: 25, color: '#3d5a1f', size: 25, depth: 'shallow', weight: 1.0 },
  { name: 'Trout', value: 35, color: '#1e5f74', size: 20, depth: 'medium', weight: 0.8 },
  { name: 'Salmon', value: 50, color: '#ff6b35', size: 28, depth: 'deep', weight: 1.3 },
  { name: 'Catfish', value: 40, color: '#8b6f47', size: 30, depth: 'deep', weight: 1.4 },
  { name: 'Pike', value: 60, color: '#2d5a1f', size: 32, depth: 'medium', weight: 1.5 },
];

class Fish {
  constructor(x, y, species) {
    this.x = x;
    this.y = y;
    this.species = species;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 1;
    this.angle = 0;
    this.maxBiteTime = 3; // seconds before fish swims away
    this.bitten = false;
    this.biteTimer = 0;
  }

  update(dt) {
    // Move fish
    this.x += this.vx;
    this.y += this.vy;
    
    // Bounce off edges
    if (this.x < 50) { this.vx = Math.abs(this.vx); }
    if (this.x > canvas.width - 50) { this.vx = -Math.abs(this.vx); }
    if (this.y < 100) { this.vy = Math.abs(this.vy); }
    if (this.y > canvas.height - 50) { this.vy = -Math.abs(this.vy); }
    
    // Update angle based on direction
    if (this.vx !== 0) {
      this.angle = this.vx > 0 ? 0 : Math.PI;
    }
    
    // Handle bite timer
    if (this.bitten) {
      this.biteTimer += dt;
      if (this.biteTimer > this.maxBiteTime) {
        this.bitten = false;
        this.biteTimer = 0;
      }
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Fish body
    ctx.fillStyle = this.species.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.species.size, this.species.size / 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Fish tail
    ctx.fillStyle = this.species.color;
    ctx.beginPath();
    ctx.moveTo(this.species.size, 0);
    ctx.lineTo(this.species.size + 15, -10);
    ctx.lineTo(this.species.size + 15, 10);
    ctx.closePath();
    ctx.fill();
    
    // Fish eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.species.size / 3, -this.species.size / 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(this.species.size / 3, -this.species.size / 4, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Bite indicator
    if (this.bitten) {
      const pulseAlpha = 0.5 + Math.sin(this.biteTimer * 10) * 0.5;
      ctx.strokeStyle = `rgba(255, 200, 0, ${pulseAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.species.size + 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    ctx.restore();
  }
}

// Game functions
function spawnFish() {
  const species = fishSpecies[Math.floor(Math.random() * fishSpecies.length)];
  const x = Math.random() * (canvas.width - 100) + 50;
  const y = Math.random() * (canvas.height - 200) + 150;
  const fish = new Fish(x, y, species);
  game.fishPool.push(fish);
  return fish;
}

function update(dt) {
  if (!game.gameActive) return;

  // Update time
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    endGame();
  }

  // Update fish
  for (let fish of game.fishPool) {
    fish.update(dt);
  }

  // Handle fishing line
  if (game.lineCasting) {
    game.lineLength += game.reelSpeed;
    if (game.lineLength >= game.maxLineLength) {
      game.lineCasting = false;
      game.lineLength = game.maxLineLength;
      
      // Check for fish at line end
      const lineEndX = canvas.width / 2 + Math.cos(game.lineAngle * Math.PI / 180) * game.lineLength;
      const lineEndY = canvas.height - 50 + Math.sin(game.lineAngle * Math.PI / 180) * game.lineLength;
      
      for (let fish of game.fishPool) {
        const dist = Math.hypot(fish.x - lineEndX, fish.y - lineEndY);
        if (dist < 40 && !fish.bitten) {
          fish.bitten = true;
          game.activeFish = fish;
          showMessage('🎣 Fish biting!');
          break;
        }
      }
    }
  } else if (game.activeFish && game.activeFish.bitten) {
    // Reeling in a fish
    game.lineLength -= game.reelSpeed * 1.5;
    if (game.lineLength <= 0) {
      catchFish(game.activeFish);
      game.activeFish = null;
      game.lineLength = 0;
    }
  } else {
    // Return line to base
    if (game.lineLength > 0) {
      game.lineLength -= game.reelSpeed * 2;
      if (game.lineLength < 0) game.lineLength = 0;
    }
  }

  // Spawn new fish occasionally
  if (Math.random() < 0.02 && game.fishPool.length < 8) {
    spawnFish();
  }

  // Remove fish that have escaped or been caught
  game.fishPool = game.fishPool.filter(f => !f.escaped && !f.caught);
}

function catchFish(fish) {
  game.catches.push({ species: fish.species, value: fish.species.value });
  game.totalValue += fish.species.value;
  game.catchCount += 1;
  fish.caught = true;
  
  showMessage(`Caught ${fish.species.name}! +$${fish.species.value}`);
  updateUI();
  
  if (game.totalValue >= game.targetGoal) {
    game.gameWon = true;
    endGame();
  }
}

function showMessage(text) {
  const msgEl = document.getElementById('message');
  msgEl.textContent = text;
  msgEl.classList.add('show');
  setTimeout(() => msgEl.classList.remove('show'), 2500);
}

function updateUI() {
  document.getElementById('catchCount').textContent = game.catchCount;
  document.getElementById('totalValue').textContent = '$' + game.totalValue;
  
  const minutes = Math.floor(game.timeLeft / 60);
  const seconds = Math.floor(game.timeLeft % 60);
  document.getElementById('timeLeft').textContent = 
    `${minutes}:${seconds.toString().padStart(2, '0')}`;
  
  const progress = Math.min(100, (game.totalValue / game.targetGoal) * 100);
  document.getElementById('progressFill').style.width = progress + '%';
}

function endGame() {
  game.gameActive = false;
  
  const gameOverEl = document.getElementById('gameOver');
  const titleEl = document.getElementById('gameOverTitle');
  const statsEl = document.getElementById('gameOverStats');
  
  if (game.gameWon) {
    titleEl.textContent = '🎉 You Won!';
    titleEl.style.color = '#4fc3f7';
    statsEl.innerHTML = `
      <div class="stat-value">Earned: $${game.totalValue}</div>
      <div class="stat-value">Catches: ${game.catchCount}</div>
      <div>Goal: $${game.targetGoal}</div>
    `;
  } else {
    titleEl.textContent = '⏱️ Time\'s Up';
    titleEl.style.color = '#ff9999';
    statsEl.innerHTML = `
      <div class="stat-value">You Earned: $${game.totalValue}</div>
      <div class="stat-value">Catches: ${game.catchCount}</div>
      <div>Goal: $${game.targetGoal} (Need $${Math.max(0, game.targetGoal - game.totalValue)} more)</div>
    `;
  }
  
  gameOverEl.classList.add('show');
}

function draw() {
  // Clear canvas with water gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#6eb5e0');
  gradient.addColorStop(0.5, '#4a90a4');
  gradient.addColorStop(1, '#1a3a4a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw water surface line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - 50);
  ctx.lineTo(canvas.width, canvas.height - 50);
  ctx.stroke();

  // Draw fish
  for (let fish of game.fishPool) {
    fish.draw();
  }

  // Draw fishing line
  if (game.lineLength > 0 || game.activeFish) {
    const lineEndX = canvas.width / 2 + Math.cos(game.lineAngle * Math.PI / 180) * game.lineLength;
    const lineEndY = canvas.height - 50 + Math.sin(game.lineAngle * Math.PI / 180) * game.lineLength;

    // Line color changes when actively fishing
    if (game.activeFish && game.activeFish.bitten) {
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 3;
    } else {
      ctx.strokeStyle = 'rgba(200, 200, 200, 0.6)';
      ctx.lineWidth = 2;
    }

    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, canvas.height - 50);
    ctx.lineTo(lineEndX, lineEndY);
    ctx.stroke();

    // Draw hook
    ctx.fillStyle = '#ccc';
    ctx.beginPath();
    ctx.arc(lineEndX, lineEndY, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw fisher/pole
  ctx.strokeStyle = '#8b6f47';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, canvas.height - 50);
  ctx.lineTo(canvas.width / 2 - 30, canvas.height - 120);
  ctx.stroke();

  // Draw fisher hand
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath();
  ctx.arc(canvas.width / 2 - 25, canvas.height - 125, 8, 0, Math.PI * 2);
  ctx.fill();
}

function gameLoop(currentTime) {
  if (!game.lastTime) game.lastTime = currentTime;
  const dt = Math.min((currentTime - game.lastTime) / 1000, 0.016);
  game.lastTime = currentTime;

  update(dt);
  draw();
  updateUI();
  requestAnimationFrame(gameLoop);
}

// Input handling
document.addEventListener('mousemove', (e) => {
  if (!game.gameActive) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // Calculate angle to mouse for line casting
  const dy = y - (canvas.height - 50);
  const dx = x - (canvas.width / 2);
  game.lineAngle = Math.atan2(dy, dx) * 180 / Math.PI;
});

// Touch support for mobile devices
document.addEventListener('touchmove', (e) => {
  if (!game.gameActive) return;
  const touch = e.touches[0];
  const rect = canvas.getBoundingClientRect();
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;
  
  const dy = y - (canvas.height - 50);
  const dx = x - (canvas.width / 2);
  game.lineAngle = Math.atan2(dy, dx) * 180 / Math.PI;
});

function handleGameClick() {
  if (!game.gameActive) {
    // Restart game
    game.gameActive = true;
    game.gameWon = false;
    game.timeLeft = 60;
    game.catches = [];
    game.totalValue = 0;
    game.catchCount = 0;
    game.lineCasting = false;
    game.lineAngle = 45;
    game.lineLength = 0;
    game.activeFish = null;
    game.fishPool = [];
    game.lastTime = null;
    document.getElementById('gameOver').classList.remove('show');
    requestAnimationFrame(gameLoop);
    return;
  }

  // Cast fishing line
  if (!game.lineCasting && game.lineLength === 0 && !game.activeFish) {
    game.lineCasting = true;
  }
}

canvas.addEventListener('click', handleGameClick);
canvas.addEventListener('touchstart', handleGameClick);

// Initialize and start the game loop
requestAnimationFrame(gameLoop);

// Game is now running - players can click to cast and reel in fish
// The game automatically generates fish spawns and manages the timer
// Victory is achieved by earning $500 or more before time runs out

// Performance optimization: cap frame rate and clean up resources
function optimizePerformance() {
  // Limit fish pool size for performance
  while (game.fishPool.length > 12) {
    game.fishPool.pop();
  }
}

// Add optimization check to main loop
const originalGameLoop = gameLoop;
function improvedGameLoop(currentTime) {
  originalGameLoop(currentTime);
  optimizePerformance();
}
