// Rendering system for the fishing game

export class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }
  
  renderMenu(game) {
    // Draw background
    this.drawWaterBackground(0.5);
    
    // Draw title
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 60px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('🎣 FISHING', this.width / 2, 80);
    
    // Draw subtitle
    this.ctx.font = '24px Arial, sans-serif';
    this.ctx.fillStyle = '#aaa';
    this.ctx.fillText('Catch fish and earn money', this.width / 2, 130);
    
    // Draw instructions
    this.ctx.font = '18px Arial, sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('Press SPACE to cast • Click to hook', this.width / 2, this.height / 2);
    this.ctx.fillText('Complete challenges in 2 minutes', this.width / 2, this.height / 2 + 40);
    
    // Draw start button
    this.drawButton(this.width / 2 - 100, this.height - 150, 200, 60, 'Press ENTER to Start');
  }
  
  renderLocationSelect(game) {
    // Draw background
    this.drawWaterBackground(0.3);
    
    // Draw title
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 48px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Select Fishing Location', this.width / 2, 80);
    
    // Draw location buttons
    game.locations.forEach((location, index) => {
      const y = 150 + index * 100;
      const x = this.width / 2 - 150;
      const width = 300;
      const height = 60;
      
      // Highlight selected
      const isSelected = index === game.currentLocationIndex;
      this.ctx.fillStyle = isSelected ? '#FF6B6B' : '#4A5A6A';
      this.ctx.fillRect(x, y, width, height);
      
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(x, y, width, height);
      
      // Draw location name and info
      this.ctx.fillStyle = '#fff';
      this.ctx.font = 'bold 20px Arial, sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(location.name, x + 20, y + 40);
      
      this.ctx.font = '14px Arial, sans-serif';
      this.ctx.fillStyle = '#ccc';
      this.ctx.fillText(`Difficulty: ${location.difficulty}`, x + 160, y + 25);
      this.ctx.fillText(`Fish: ${location.availableFishTypes.length}`, x + 160, y + 45);
    });
    
    this.ctx.fillStyle = '#aaa';
    this.ctx.font = '14px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Click location or press UP/DOWN then ENTER', this.width / 2, this.height - 50);
  }
  
  renderFishing(game) {
    const loc = game.currentLocation;
    
    // Draw water background
    this.drawWaterBackground(0.6 + Math.sin(Date.now() / 1000) * 0.1);
    
    // Draw location name and info
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '20px Arial, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(loc.name, 20, 40);
    
    // Draw money
    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = 'bold 24px Arial, sans-serif';
    this.ctx.fillText(`$${game.money}`, 20, 80);
    
    // Draw timer
    const timeRemaining = Math.ceil(game.getTimeRemaining() / 1000);
    this.ctx.fillStyle = timeRemaining < 20 ? '#FF6B6B' : '#fff';
    this.ctx.font = 'bold 28px Arial, sans-serif';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`${timeRemaining}s`, this.width - 20, 50);
    
    // Draw progress bar
    this.drawProgressBar(this.width - 200, 70, 180, 20, game.getTimePercentage(), '#4CAF50');
    
    // Draw the fishing rod and line
    this.drawFishingRod(game);
    
    // Draw bite indicator
    if (loc.currentFish && !loc.isReeling) {
      if (loc.fishBitingIn <= 0 && loc.biteFlash > 0) {
        this.drawBiteIndicator();
      }
    }
    
    // Draw reel progress
    if (loc.isReeling) {
      this.drawReelBar(game);
    }
    
    // Draw instructions
    this.ctx.fillStyle = '#aaa';
    this.ctx.font = '14px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    if (loc.isCasting) {
      this.ctx.fillText('Casting...', this.width / 2, this.height - 30);
    } else if (loc.currentFish && !loc.isReeling) {
      if (loc.fishBitingIn > 0) {
        this.ctx.fillText('Waiting for bite...', this.width / 2, this.height - 30);
      } else {
        this.ctx.fillStyle = '#FF6B6B';
        this.ctx.fillText('BITE! Click or press SPACE to hook!', this.width / 2, this.height - 30);
      }
    } else if (loc.lineLength === 0) {
      this.ctx.fillStyle = '#fff';
      this.ctx.fillText('Press SPACE or click to cast', this.width / 2, this.height - 30);
    } else {
      this.ctx.fillText('Waiting for a fish...', this.width / 2, this.height - 30);
    }
    
    // Draw catch log
    this.drawCatchLog(game);
  }
  
  renderResults(game) {
    // Draw background
    this.drawWaterBackground(0.5);
    
    // Draw title
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 48px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Fishing Complete!', this.width / 2, 80);
    
    // Calculate stats
    let totalEarnings = 0;
    game.catches.forEach(fish => {
      totalEarnings += fish.value;
    });
    
    // Draw stats
    this.ctx.font = '24px Arial, sans-serif';
    this.ctx.fillStyle = '#FFD700';
    this.ctx.fillText(`Total Caught: ${game.catches.length} fish`, this.width / 2, 180);
    this.ctx.fillText(`Total Earnings: $${game.money}`, this.width / 2, 230);
    
    // Draw catch breakdown
    this.ctx.font = '16px Arial, sans-serif';
    this.ctx.fillStyle = '#fff';
    let y = 300;
    const catchCounts = {};
    game.catches.forEach(fish => {
      catchCounts[fish.name] = (catchCounts[fish.name] || 0) + 1;
    });
    
    Object.entries(catchCounts).forEach(([name, count]) => {
      this.ctx.fillText(`${name}: ${count}`, this.width / 2 - 100, y);
      y += 30;
    });
    
    // Draw restart button
    this.drawButton(this.width / 2 - 100, this.height - 100, 200, 60, 'Press ENTER to Restart');
  }
  
  drawWaterBackground(waveHeight) {
    // Sky gradient
    const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.height / 2);
    skyGradient.addColorStop(0, '#87CEEB');
    skyGradient.addColorStop(1, '#E0F6FF');
    this.ctx.fillStyle = skyGradient;
    this.ctx.fillRect(0, 0, this.width, this.height / 2);
    
    // Water
    const waterGradient = this.ctx.createLinearGradient(0, this.height / 2, 0, this.height);
    waterGradient.addColorStop(0, '#1E88E5');
    waterGradient.addColorStop(1, '#0D47A1');
    this.ctx.fillStyle = waterGradient;
    this.ctx.fillRect(0, this.height / 2, this.width, this.height / 2);
    
    // Water waves
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.lineWidth = 2;
    for (let i = 0; i < this.width; i += 60) {
      const y = this.height / 2 + Math.sin(i / 40 + Date.now() / 500) * waveHeight;
      this.ctx.beginPath();
      this.ctx.arc(i, y, 20, 0, Math.PI);
      this.ctx.stroke();
    }
  }
  
  drawFishingRod(game) {
    const loc = game.currentLocation;
    const rodX = this.width * 0.75;
    const rodY = this.height * 0.4;
    
    // Rod
    this.ctx.strokeStyle = '#8B7355';
    this.ctx.lineWidth = 8;
    this.ctx.beginPath();
    this.ctx.moveTo(rodX, rodY);
    const angle = loc.lineAngle - 0.3;
    const rodEnd = {
      x: rodX + Math.cos(angle) * 80,
      y: rodY + Math.sin(angle) * 80,
    };
    this.ctx.lineTo(rodEnd.x, rodEnd.y);
    this.ctx.stroke();
    
    // Handle
    this.ctx.fillStyle = '#654321';
    this.ctx.beginPath();
    this.ctx.arc(rodX - 10, rodY + 10, 8, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Line
    this.ctx.strokeStyle = '#DDD';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(rodEnd.x, rodEnd.y);
    
    if (loc.lineLength > 0) {
      const lineEnd = {
        x: rodEnd.x + Math.cos(angle) * loc.lineLength,
        y: rodEnd.y + Math.sin(angle) * loc.lineLength,
      };
      this.ctx.lineTo(lineEnd.x, lineEnd.y);
      
      // Draw hook
      this.ctx.strokeStyle = '#AAA';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      
      this.ctx.fillStyle = '#AAA';
      this.ctx.beginPath();
      this.ctx.arc(lineEnd.x, lineEnd.y, 4, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Draw fish on line if caught
      if (loc.currentFish) {
        this.drawFish(lineEnd.x, lineEnd.y, loc.currentFish);
      }
    } else {
      this.ctx.stroke();
    }
  }
  
  drawFish(x, y, fish) {
    // Draw simple fish shape
    this.ctx.fillStyle = fish.type.color;
    
    // Body
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, 15, 10, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Eye
    this.ctx.fillStyle = '#fff';
    this.ctx.beginPath();
    this.ctx.arc(x + 10, y - 3, 3, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Pupil
    this.ctx.fillStyle = '#000';
    this.ctx.beginPath();
    this.ctx.arc(x + 10, y - 3, 1.5, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Tail
    this.ctx.strokeStyle = fish.type.color;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 15, y);
    this.ctx.lineTo(x - 25, y - 8);
    this.ctx.lineTo(x - 20, y);
    this.ctx.lineTo(x - 25, y + 8);
    this.ctx.stroke();
  }
  
  drawBiteIndicator() {
    // Flash circle indicating bite
    this.ctx.fillStyle = 'rgba(255, 107, 107, 0.5)';
    this.ctx.beginPath();
    this.ctx.arc(this.width * 0.75, this.height * 0.4, 60, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.strokeStyle = '#FF6B6B';
    this.ctx.lineWidth = 3;
    this.ctx.stroke();
  }
  
  drawReelBar(game) {
    const loc = game.currentLocation;
    const x = this.width / 2 - 150;
    const y = this.height / 2;
    const width = 300;
    const height = 40;
    
    // Background
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(x, y, width, height);
    
    // Progress
    const progress = loc.reelProgress / 100;
    const gradient = this.ctx.createLinearGradient(x, y, x + width * progress, y);
    gradient.addColorStop(0, '#4CAF50');
    gradient.addColorStop(1, '#45a049');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(x, y, width * progress, height);
    
    // Border
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x, y, width, height);
    
    // Text
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 16px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Reeling...', this.width / 2, y - 20);
  }
  
  drawProgressBar(x, y, width, height, percentage, color) {
    this.ctx.fillStyle = '#333';
    this.ctx.fillRect(x, y, width, height);
    
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, width * percentage, height);
    
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x, y, width, height);
  }
  
  drawButton(x, y, width, height, text) {
    this.ctx.fillStyle = '#FF6B6B';
    this.ctx.fillRect(x, y, width, height);
    
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x, y, width, height);
    
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 16px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x + width / 2, y + height / 2);
  }
  
  drawCatchLog(game) {
    const loc = game.currentLocation;
    
    // Show recent catches in corner
    const x = 20;
    let y = this.height - 150;
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(x - 10, y - 30, 200, 140);
    
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 14px Arial, sans-serif';
    this.ctx.fillText('Catches:', x, y);
    
    this.ctx.font = '12px Arial, sans-serif';
    y += 20;
    const recentCatches = loc.caughtFishes.slice(-5);
    recentCatches.forEach(fish => {
      this.ctx.fillText(`${fish.name} +$${fish.value}`, x, y);
      y += 18;
    });
    
    this.ctx.fillStyle = '#FFD700';
    this.ctx.font = 'bold 12px Arial, sans-serif';
    this.ctx.fillText(`Total: ${loc.caughtFishes.length}`, x, y);
  }
}

// UI class for overlay elements
export class UI {
  constructor(game) {
    this.game = game;
  }
}
