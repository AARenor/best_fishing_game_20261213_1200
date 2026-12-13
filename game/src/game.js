// Main game controller

import { FishingLocation } from './fishing-location.js';
import { Equipment } from './equipment.js';
import { UI } from './ui.js';
import { Renderer } from './renderer.js';

export class Game {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.width = canvas.width;
    this.height = canvas.height;
    
    // Game state
    this.state = 'menu'; // menu, playing, fishing, results
    this.gameDuration = 120000; // 2 minutes in milliseconds
    this.gameStartTime = 0;
    this.money = 500;
    this.catches = [];
    this.currentRodIndex = 0;
    this.currentLocationIndex = 0;
    
    // Current fishing session
    this.currentLocation = null;
    this.currentEquipment = new Equipment();
    
    // Locations
    this.locations = [
      new FishingLocation('River', 0, { maxCast: 180, difficulty: 'easy' }),
      new FishingLocation('Lake', 1, { maxCast: 220, difficulty: 'medium' }),
      new FishingLocation('Ocean', 2, { maxCast: 250, difficulty: 'hard' }),
      new FishingLocation('Creek', 3, { maxCast: 150, difficulty: 'easy' }),
    ];
    
    // UI
    this.ui = new UI(this);
    this.renderer = new Renderer(this.ctx, this.width, this.height);
    
    // Input
    this.keysPressed = {};
  }
  
  start() {
    this.gameStartTime = Date.now();
    this.state = 'menu';
    this.loop();
  }
  
  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }
  
  update() {
    switch (this.state) {
      case 'menu':
        this.updateMenu();
        break;
      case 'location-select':
        this.updateLocationSelect();
        break;
      case 'fishing':
        this.updateFishing();
        break;
      case 'results':
        this.updateResults();
        break;
    }
  }
  
  updateMenu() {
    // Menu displayed by renderer
  }
  
  updateLocationSelect() {
    // Location selection displayed by renderer
  }
  
  updateFishing() {
    if (!this.currentLocation) {
      this.state = 'location-select';
      return;
    }
    
    const elapsed = Date.now() - this.gameStartTime;
    if (elapsed > this.gameDuration) {
      this.endGame();
      return;
    }
    
    this.currentLocation.update(this.keysPressed, this.currentEquipment);
    
    // Check if a fish was caught
    const caughtFish = this.currentLocation.getCaughtFish();
    if (caughtFish) {
      this.catches.push(caughtFish);
      this.money += caughtFish.value;
    }
  }
  
  updateResults() {
    // Results displayed by renderer
  }
  
  render() {
    // Clear canvas
    this.ctx.fillStyle = '#1a1f2e';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    switch (this.state) {
      case 'menu':
        this.renderer.renderMenu(this);
        break;
      case 'location-select':
        this.renderer.renderLocationSelect(this);
        break;
      case 'fishing':
        this.renderer.renderFishing(this);
        break;
      case 'results':
        this.renderer.renderResults(this);
        break;
    }
  }
  
  startFishing(locationIndex) {
    this.currentLocationIndex = locationIndex;
    this.currentLocation = this.locations[locationIndex];
    this.currentLocation.reset();
    this.state = 'fishing';
  }
  
  endGame() {
    this.state = 'results';
  }
  
  handleKeyDown(key) {
    const lowerKey = key.toLowerCase();
    this.keysPressed[lowerKey] = true;
    
    if (this.state === 'menu' && (key === 'Enter' || lowerKey === ' ')) {
      this.state = 'location-select';
    }
    if (this.state === 'location-select') {
      if (key === 'ArrowUp') {
        this.currentLocationIndex = (this.currentLocationIndex - 1 + this.locations.length) % this.locations.length;
      } else if (key === 'ArrowDown') {
        this.currentLocationIndex = (this.currentLocationIndex + 1) % this.locations.length;
      } else if (key === 'Enter' || lowerKey === ' ') {
        this.startFishing(this.currentLocationIndex);
      }
    }
    if (this.state === 'results' && (key === 'Enter' || lowerKey === ' ')) {
      // Restart game
      this.money = 500;
      this.catches = [];
      this.currentLocationIndex = 0;
      this.gameStartTime = Date.now();
      this.state = 'menu';
    }
  }
  
  handleKeyUp(key) {
    this.keysPressed[key.toLowerCase()] = false;
  }
  
  handleClick(x, y) {
    if (this.state === 'fishing') {
      this.currentLocation.handleClick(x, y);
    } else if (this.state === 'location-select') {
      // Check if clicked on a location button
      for (let i = 0; i < this.locations.length; i++) {
        const loc = this.locations[i];
        const btnY = 150 + i * 100;
        const btnWidth = 300;
        const btnHeight = 60;
        const btnX = this.width / 2 - btnWidth / 2;
        
        if (x > btnX && x < btnX + btnWidth && y > btnY && y < btnY + btnHeight) {
          this.startFishing(i);
          break;
        }
      }
    } else if (this.state === 'menu') {
      this.state = 'location-select';
    }
  }
  
  handleMouseMove(x, y) {
    // Could be used for cursor changes or hover effects
  }
  
  getTimeRemaining() {
    const elapsed = Date.now() - this.gameStartTime;
    return Math.max(0, this.gameDuration - elapsed);
  }
  
  getTimePercentage() {
    const remaining = this.getTimeRemaining();
    return 1 - (remaining / this.gameDuration);
  }
}
