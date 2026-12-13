// Fishing location with fish spawning and catching mechanics

import { Fish } from './fish.js';

export class FishingLocation {
  constructor(name, id, options = {}) {
    this.name = name;
    this.id = id;
    this.maxCast = options.maxCast || 200;
    this.difficulty = options.difficulty || 'medium';
    
    // Define fish types available at this location
    this.availableFishTypes = this.getFishTypesForLocation();
    
    // Fishing state
    this.lineLength = 0; // How far the line is cast
    this.lineAngle = Math.PI / 4; // 45 degrees
    this.isCasting = false;
    this.isReeling = false;
    this.currentFish = null;
    this.caughtFish = null;
    this.fishBitingIn = 0;
    this.hookTiming = 0; // Time since bite to hook attempt
    this.reelProgress = 0; // 0-100%
    this.caughtFishes = [];
    
    // Visual feedback
    this.biteFlash = 0;
    this.reelTension = 0;
  }
  
  getFishTypesForLocation() {
    const allFishTypes = {
      trout: { name: 'Trout', value: 100, weight: 1.2, difficulty: 1, color: '#8B6914' },
      bass: { name: 'Bass', value: 150, weight: 2.1, difficulty: 2, color: '#556B2F' },
      carp: { name: 'Carp', value: 200, weight: 3.5, difficulty: 3, color: '#DAA520' },
      pike: { name: 'Pike', value: 250, weight: 2.8, difficulty: 3, color: '#654321' },
      salmon: { name: 'Salmon', value: 300, weight: 2.5, difficulty: 2, color: '#FF6347' },
      catfish: { name: 'Catfish', value: 120, weight: 2.0, difficulty: 2, color: '#8B4513' },
      perch: { name: 'Perch', value: 80, weight: 0.8, difficulty: 1, color: '#FF8C00' },
      eel: { name: 'Eel', value: 180, weight: 1.5, difficulty: 2, color: '#2F4F4F' },
    };
    
    // Different locations have different fish
    const locationFish = {
      0: ['trout', 'perch', 'pike'], // River
      1: ['bass', 'carp', 'catfish', 'pike'], // Lake
      2: ['salmon', 'carp', 'eel'], // Ocean
      3: ['trout', 'perch', 'bass'], // Creek
    };
    
    return (locationFish[this.id] || ['trout', 'bass']).map(key => ({
      key,
      ...allFishTypes[key]
    }));
  }
  
  reset() {
    this.lineLength = 0;
    this.isReeling = false;
    this.isCasting = false;
    this.currentFish = null;
    this.caughtFish = null;
    this.fishBitingIn = 0;
    this.hookTiming = 0;
    this.reelProgress = 0;
    this.biteFlash = 0;
    this.reelTension = 0;
  }
  
  update(keysPressed, equipment) {
    // Handle casting
    if (!this.isCasting && !this.isReeling && !this.currentFish) {
      if (keysPressed[' '] || keysPressed['space']) {
        this.cast(equipment);
      }
    }
    
    // Handle casting progress
    if (this.isCasting) {
      this.lineLength += 10;
      if (this.lineLength >= this.maxCast) {
        this.lineLength = this.maxCast;
        this.isCasting = false;
        this.fishBitingIn = 180; // Set initial waiting time
      }
    }
    
    // Spawn fish while waiting
    if (!this.isCasting && !this.isReeling && !this.currentFish && this.lineLength > 0) {
      if (Math.random() < 0.01) { // Chance to get a bite
        this.spawnFish();
      }
    }
    
    // Handle waiting for bite
    if (this.currentFish && !this.isReeling) {
      this.fishBitingIn--;
      if (this.fishBitingIn <= 0) {
        // Fish is biting!
        this.biteFlash = 10;
      }
      
      // Flash effect
      if (this.biteFlash > 0) {
        this.biteFlash -= 1;
      }
      
      // Auto-hook if waiting too long
      if (this.fishBitingIn < -60) {
        this.startReeling();
      }
    }
    
    // Handle reeling
    if (this.isReeling && this.currentFish) {
      // Speed up reeling if key is pressed
      let reelSpeed = 1.5;
      if (keysPressed[' '] || keysPressed['space'] || keysPressed['arrowup'] || keysPressed['w']) {
        reelSpeed = 3;
      }
      this.reelProgress += reelSpeed;
      this.reelTension = Math.sin(this.reelProgress / 10) * 50 + 50;
      
      if (this.reelProgress >= 100) {
        this.catchFish();
      }
    }
  }
  
  cast(equipment) {
    this.isCasting = true;
    this.lineLength = 50;
    this.isReeling = false;
    this.currentFish = null;
  }
  
  spawnFish() {
    const fishType = this.availableFishTypes[
      Math.floor(Math.random() * this.availableFishTypes.length)
    ];
    this.currentFish = new Fish(fishType);
    this.fishBitingIn = 60 + Math.random() * 40; // 1-2 seconds
  }
  
  handleClick(x, y) {
    // Check if clicking on the rod/line to hook
    if (this.currentFish && !this.isReeling && this.fishBitingIn <= 0) {
      this.startReeling();
    }
  }
  
  startReeling() {
    if (this.currentFish && !this.isReeling) {
      this.isReeling = true;
      this.reelProgress = 0;
      this.hookTiming = 0;
    }
  }
  
  catchFish() {
    if (this.currentFish) {
      this.caughtFish = {
        name: this.currentFish.type.name,
        value: this.currentFish.type.value,
        weight: this.currentFish.type.weight.toFixed(1),
      };
      this.caughtFishes.push(this.caughtFish);
      
      // Reset for next cast
      this.currentFish = null;
      this.isReeling = false;
      this.lineLength = 0;
      this.reelProgress = 0;
      this.reelTension = 0;
    }
  }
  
  getCaughtFish() {
    const fish = this.caughtFish;
    this.caughtFish = null;
    return fish;
  }
  
  getLocationStats() {
    return {
      name: this.name,
      totalCatches: this.caughtFishes.length,
      totalEarnings: this.caughtFishes.reduce((sum, f) => sum + f.value, 0),
      fishes: this.caughtFishes,
    };
  }
}
