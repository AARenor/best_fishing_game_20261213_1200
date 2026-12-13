// Fish class representing a fish on the line

export class Fish {
  constructor(type) {
    this.type = type;
    this.thrashAmount = 0;
    this.resistance = type.difficulty * 15;
    this.line = new FishingLine();
  }
  
  update() {
    // Simulate fish thrashing
    this.thrashAmount = Math.sin(Date.now() / 100) * this.resistance;
  }
  
  getThrash() {
    return this.thrashAmount;
  }
}

class FishingLine {
  constructor() {
    this.tension = 0;
    this.maxTension = 100;
  }
  
  update(progress) {
    // Tension increases as you reel in
    this.tension = progress * 1.2;
  }
}
