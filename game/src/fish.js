export class Fish {
  constructor(name, value, minHour, maxHour, rarity = 0.5) {
    this.name = name;
    this.value = value;
    this.minHour = minHour;
    this.maxHour = maxHour;
    this.rarity = rarity; // 0 = very rare, 1 = very common
  }
}

export class FishPool {
  constructor() {
    this.fish = [
      // Early morning fish (6-9 AM)
      new Fish('Trout', 15, 6, 9, 0.7),
      new Fish('Perch', 10, 6, 10, 0.6),
      
      // Mid-day fish (9 AM - 3 PM)
      new Fish('Bass', 25, 9, 15, 0.5),
      new Fish('Catfish', 20, 9, 18, 0.4),
      new Fish('Bluegill', 8, 9, 15, 0.8),
      
      // Afternoon fish (3-6 PM)
      new Fish('Walleye', 30, 15, 18, 0.3),
      new Fish('Pike', 35, 15, 18, 0.2),
      new Fish('Carp', 12, 12, 18, 0.5),
    ];
  }

  getRandomFish(hour) {
    const availableFish = this.fish.filter(f => hour >= f.minHour && hour < f.maxHour);
    
    if (availableFish.length === 0) {
      // Fallback to any fish if none are specifically available
      return this.fish[Math.floor(Math.random() * this.fish.length)];
    }
    
    // Weight by rarity
    let weights = availableFish.map(f => f.rarity);
    let totalWeight = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * totalWeight;
    
    for (let i = 0; i < availableFish.length; i++) {
      rand -= weights[i];
      if (rand <= 0) {
        return availableFish[i];
      }
    }
    
    return availableFish[Math.floor(Math.random() * availableFish.length)];
  }
}
