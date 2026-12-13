// Equipment system: rods, lures, etc.

export class Equipment {
  constructor() {
    this.rods = [
      { name: 'Bamboo Rod', castDistance: 180, reelSpeed: 1.0, cost: 0, owned: true, id: 0 },
      { name: 'Carbon Rod', castDistance: 220, reelSpeed: 1.3, cost: 500, owned: false, id: 1 },
      { name: 'Graphite Rod', castDistance: 280, reelSpeed: 1.6, cost: 1200, owned: false, id: 2 },
    ];
    
    this.lures = [
      { name: 'Hook', catchRate: 1.0, cost: 0, owned: true, id: 0 },
      { name: 'Spinner', catchRate: 1.3, cost: 200, owned: false, id: 1 },
      { name: 'Fly', catchRate: 1.5, cost: 400, owned: false, id: 2 },
    ];
    
    this.selectedRodIndex = 0;
    this.selectedLureIndex = 0;
  }
  
  getSelectedRod() {
    return this.rods[this.selectedRodIndex];
  }
  
  getSelectedLure() {
    return this.lures[this.selectedLureIndex];
  }
  
  selectRod(index) {
    if (index >= 0 && index < this.rods.length && this.rods[index].owned) {
      this.selectedRodIndex = index;
    }
  }
  
  selectLure(index) {
    if (index >= 0 && index < this.lures.length && this.lures[index].owned) {
      this.selectedLureIndex = index;
    }
  }
  
  buyRod(index, money) {
    if (index >= 0 && index < this.rods.length) {
      const rod = this.rods[index];
      if (!rod.owned && money >= rod.cost) {
        rod.owned = true;
        return rod.cost;
      }
    }
    return 0;
  }
  
  buyLure(index, money) {
    if (index >= 0 && index < this.lures.length) {
      const lure = this.lures[index];
      if (!lure.owned && money >= lure.cost) {
        lure.owned = true;
        return lure.cost;
      }
    }
    return 0;
  }
  
  getOwnedRods() {
    return this.rods.filter(r => r.owned);
  }
  
  getOwnedLures() {
    return this.lures.filter(l => l.owned);
  }
}
