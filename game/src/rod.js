export class Rod {
  constructor() {
    this.state = 'ready'; // ready, casting, reeling
    this.castTime = 0;
    this.tension = 0;
  }

  cast() {
    this.state = 'casting';
    this.castTime = Date.now();
    this.tension = 0;
  }

  catchFish() {
    this.state = 'reeling';
    this.tension = 1;
  }

  reset() {
    this.state = 'ready';
    this.tension = 0;
  }
}
