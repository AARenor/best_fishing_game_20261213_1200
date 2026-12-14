export class Renderer {
  constructor(ctx, canvas) {
    this.ctx = ctx;
    this.canvas = canvas;
    this.time = 0;
  }

  render(game) {
    this.time++;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    // Clear canvas
    this.ctx.fillStyle = '#0a0e1a';
    this.ctx.fillRect(0, 0, w, h);
    
    // Draw sky and water
    this.drawEnvironment(game, w, h);
    
    // Draw water surface
    this.drawWater(w, h);
    
    // Draw fish in water (if any)
    this.drawFishInWater(game, w, h);
    
    // Draw rod and line
    this.drawRod(game, w, h);
    
    // Draw tension feedback
    if (game.isCasting) {
      this.drawTension(w, h);
    }
  }

  drawEnvironment(game, w, h) {
    const hour = Math.floor(game.gameTime);
    const timePercent = (game.gameTime - 6) / 12; // 0 at 6 AM, 1 at 6 PM
    
    // Sky gradient based on time of day
    let topColor, bottomColor;
    
    if (timePercent < 0.25) {
      // Early morning: dark blue to orange
      const t = timePercent / 0.25;
      topColor = this.lerpColor('#1a2a4a', '#2a4a7a', t);
      bottomColor = this.lerpColor('#3a5a8a', '#5a7aaa', t);
    } else if (timePercent < 0.5) {
      // Morning: blue
      topColor = '#2a5a9a';
      bottomColor = '#5a8aca';
    } else if (timePercent < 0.75) {
      // Afternoon: bright blue
      topColor = '#3a6aaa';
      bottomColor = '#6a9aca';
    } else {
      // Evening: orange to dark
      const t = (timePercent - 0.75) / 0.25;
      topColor = this.lerpColor('#3a6aaa', '#5a3a1a', t);
      bottomColor = this.lerpColor('#6a9aca', '#a a7a3a', t);
    }
    
    // Draw sky
    const gradient = this.ctx.createLinearGradient(0, 0, 0, h * 0.6);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, w, h * 0.6);
    
    // Draw sun/moon
    if (timePercent > 0.1 && timePercent < 0.9) {
      const sunX = w * 0.1 + w * 0.8 * timePercent;
      const sunY = h * 0.1 + Math.sin(timePercent * Math.PI) * h * 0.15;
      this.ctx.fillStyle = timePercent < 0.5 ? '#ffd700' : '#ff8800';
      this.ctx.beginPath();
      this.ctx.arc(sunX, sunY, 40, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawWater(w, h) {
    const waterY = h * 0.6;
    
    // Water gradient
    const gradient = this.ctx.createLinearGradient(0, waterY, 0, h);
    gradient.addColorStop(0, '#1a4a7a');
    gradient.addColorStop(1, '#0a2a5a');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, waterY, w, h * 0.4);
    
    // Water waves
    this.ctx.strokeStyle = '#2a6a9a';
    this.ctx.lineWidth = 2;
    
    for (let i = 0; i < 5; i++) {
      this.ctx.beginPath();
      const y = waterY + i * 15;
      const offset = Math.sin(this.time * 0.02 + i) * 5;
      
      for (let x = 0; x <= w; x += 20) {
        const waveY = y + offset + Math.sin(x * 0.01 + this.time * 0.02) * 3;
        if (x === 0) {
          this.ctx.moveTo(x, waveY);
        } else {
          this.ctx.lineTo(x, waveY);
        }
      }
      this.ctx.stroke();
    }
    
    // Water surface highlights
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const x = (i * w / 8 + this.time * 0.5) % w;
      const y = waterY + 5;
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
      this.ctx.lineTo(x + 20, y + 10);
      this.ctx.stroke();
    }
  }

  drawFishInWater(game, w, h) {
    const waterY = h * 0.6;
    
    // Draw some decorative fish swimming
    this.ctx.fillStyle = 'rgba(100, 150, 200, 0.3)';
    
    for (let i = 0; i < 3; i++) {
      const x = (this.time * (i + 1) * 0.3) % w;
      const y = waterY + 60 + i * 40;
      const size = 15 + i * 5;
      
      // Fish body
      this.ctx.beginPath();
      this.ctx.ellipse(x, y, size, size * 0.6, 0, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Fish tail
      this.ctx.beginPath();
      this.ctx.moveTo(x + size, y);
      this.ctx.lineTo(x + size + 15, y - 10);
      this.ctx.lineTo(x + size + 15, y + 10);
      this.ctx.closePath();
      this.ctx.fill();
    }
  }

  drawRod(game, w, h) {
    const rodX = w * 0.5;
    const rodY = h * 0.55;
    const waterY = h * 0.6;
    
    // Rod
    this.ctx.strokeStyle = '#8b4513';
    this.ctx.lineWidth = 8;
    this.ctx.beginPath();
    this.ctx.moveTo(rodX, rodY);
    
    // Bend rod based on casting
    const bendAngle = game.isCasting ? 0.4 : 0.1;
    const tipX = rodX + Math.sin(bendAngle) * 150;
    const tipY = rodY - Math.cos(bendAngle) * 150;
    this.ctx.quadraticCurveTo(rodX + 50, rodY - 50, tipX, tipY);
    this.ctx.stroke();
    
    // Reel
    this.ctx.fillStyle = '#1a1a1a';
    this.ctx.beginPath();
    this.ctx.arc(rodX - 15, rodY + 20, 20, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#888';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    
    // Handle
    this.ctx.fillStyle = '#4a4a4a';
    this.ctx.fillRect(rodX - 30, rodY + 10, 60, 15);
    
    // Line from rod tip to water
    this.ctx.strokeStyle = '#cccccc';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(tipX, tipY);
    
    const lineX = rodX + 100;
    const lineY = waterY + (game.isCasting ? 80 : 20);
    this.ctx.lineTo(lineX, lineY);
    this.ctx.stroke();
    
    // Hook at end of line
    this.ctx.strokeStyle = '#dddd00';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(lineX, lineY + 15, 5, 0, Math.PI * 2);
    this.ctx.stroke();
    
    // Hook point
    this.ctx.fillStyle = '#dddd00';
    this.ctx.beginPath();
    this.ctx.arc(lineX + 5, lineY + 10, 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawTension(w, h) {
    const waterY = h * 0.6;
    const lineX = w * 0.5 + 100;
    const lineY = waterY + 100;
    
    // Draw tension effect (shaking line)
    const shake = Math.random() * 4 - 2;
    this.ctx.strokeStyle = 'rgba(255, 200, 0, 0.6)';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(lineX + shake, lineY - 20);
    this.ctx.lineTo(lineX + shake, lineY + 20);
    this.ctx.stroke();
    
    // Water splash
    this.ctx.fillStyle = 'rgba(100, 150, 200, 0.4)';
    for (let i = 0; i < 3; i++) {
      const splashX = lineX + (Math.random() - 0.5) * 30;
      const splashY = lineY + (Math.random() - 0.5) * 30;
      this.ctx.beginPath();
      this.ctx.arc(splashX, splashY, 2 + Math.random() * 3, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  lerpColor(a, b, t) {
    const aR = parseInt(a.slice(1, 3), 16);
    const aG = parseInt(a.slice(3, 5), 16);
    const aB = parseInt(a.slice(5, 7), 16);
    
    const bR = parseInt(b.slice(1, 3), 16);
    const bG = parseInt(b.slice(3, 5), 16);
    const bB = parseInt(b.slice(5, 7), 16);
    
    const r = Math.round(aR + (bR - aR) * t);
    const g = Math.round(aG + (bG - aG) * t);
    const bl = Math.round(aB + (bB - aB) * t);
    
    return `#${String(r).padStart(2, '0').padStart(2, '0')}${String(g).padStart(2, '0')}${String(bl).padStart(2, '0')}`;
  }
}
