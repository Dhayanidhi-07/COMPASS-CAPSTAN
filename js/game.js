/**
 * Core game state, physics, and rendering for Compass Capstan (G1109).
 */
export class CompassCapstanGame {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.elapsed = 0;
    this.isRunning = false;

    this.ship = {
      x: 0,
      y: 0,
      angle: -Math.PI / 2, // Facing North (up)
      angularVelocity: 0,
      speed: 0,
      maxSpeed: 220,
      wakeTimer: 0,
    };

    this.input = {
      steer: 0, // -1 (left) to 1 (right)
      throttle: 0, // -1 to 1
    };

    this.wakeParticles = [];
  }

  resize(width, height) {
    const prevW = this.width || width;
    const prevH = this.height || height;
    this.width = width;
    this.height = height;

    if (!this.isRunning) {
      this.ship.x = width * 0.5;
      this.ship.y = height * 0.58;
    } else {
      // Keep ship proportionally positioned on orientation/viewport change
      this.ship.x = (this.ship.x / prevW) * width;
      this.ship.y = (this.ship.y / prevH) * height;
    }
  }

  start() {
    this.isRunning = true;
    this.ship.speed = 90;
  }

  setInput(steer, throttle) {
    this.input.steer = Math.max(-1, Math.min(1, steer));
    this.input.throttle = Math.max(-1, Math.min(1, throttle));
  }

  update(dt) {
    this.elapsed += dt;

    if (!this.isRunning) {
      // Gentle idle bobbing on title screen
      this.ship.angle = -Math.PI / 2 + Math.sin(this.elapsed * 1.2) * 0.05;
      return;
    }

    // Smooth steering & throttle response
    const turnRate = 2.6;
    const targetAngVel = this.input.steer * turnRate;
    this.ship.angularVelocity += (targetAngVel - this.ship.angularVelocity) * Math.min(1, dt * 8);
    this.ship.angle += this.ship.angularVelocity * dt;

    const targetSpeed = 95 + this.input.throttle * 110;
    this.ship.speed += (targetSpeed - this.ship.speed) * Math.min(1, dt * 3.5);
    this.ship.speed = Math.max(25, Math.min(this.ship.maxSpeed, this.ship.speed));

    this.ship.x += Math.cos(this.ship.angle) * this.ship.speed * dt;
    this.ship.y += Math.sin(this.ship.angle) * this.ship.speed * dt;

    // Wrap around viewport edges
    const margin = 36;
    if (this.ship.x < -margin) this.ship.x = this.width + margin;
    if (this.ship.x > this.width + margin) this.ship.x = -margin;
    if (this.ship.y < -margin) this.ship.y = this.height + margin;
    if (this.ship.y > this.height + margin) this.ship.y = -margin;

    // Spawn wake particles
    this.ship.wakeTimer += dt;
    if (this.ship.wakeTimer >= 0.045) {
      this.ship.wakeTimer = 0;
      const sternX = this.ship.x - Math.cos(this.ship.angle) * 22;
      const sternY = this.ship.y - Math.sin(this.ship.angle) * 22;
      this.wakeParticles.push({
        x: sternX,
        y: sternY,
        radius: 3,
        alpha: 0.55,
      });
    }

    for (let i = this.wakeParticles.length - 1; i >= 0; i--) {
      const p = this.wakeParticles[i];
      p.radius += 18 * dt;
      p.alpha -= 0.75 * dt;
      if (p.alpha <= 0) {
        this.wakeParticles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    // Deep navy ocean background
    ctx.fillStyle = '#071122';
    ctx.fillRect(0, 0, this.width, this.height);

    this.renderSeaGrid(ctx);
    this.renderWake(ctx);
    this.renderCompassRose(ctx);
    this.renderShip(ctx);
  }

  renderSeaGrid(ctx) {
    const spacing = 48;
    const drift = (this.elapsed * 14) % spacing;

    ctx.strokeStyle = 'rgba(24, 44, 79, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= this.width; x += spacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }

    for (let y = drift - spacing; y <= this.height; y += spacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }

    ctx.stroke();
  }

  renderCompassRose(ctx) {
    const cx = this.width * 0.5;
    const cy = this.height * 0.58;
    const radius = Math.min(this.width, this.height) * 0.28;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer ring
    ctx.strokeStyle = 'rgba(230, 57, 70, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner ring
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  renderWake(ctx) {
    for (const p of this.wakeParticles) {
      ctx.strokeStyle = `rgba(230, 57, 70, ${p.alpha * 0.65})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  renderShip(ctx) {
    ctx.save();
    ctx.translate(this.ship.x, this.ship.y);
    ctx.rotate(this.ship.angle);

    // Hull shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.moveTo(26, 3);
    ctx.lineTo(-18, -14);
    ctx.lineTo(-12, 3);
    ctx.lineTo(-18, 20);
    ctx.closePath();
    ctx.fill();

    // Main navy hull
    ctx.fillStyle = '#0f1d36';
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(-18, -14);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-18, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red bow accent
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(10, -6);
    ctx.lineTo(10, 6);
    ctx.closePath();
    ctx.fill();

    // Capstan center
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(-2, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  getHeadingDegrees() {
    const deg = ((this.ship.angle + Math.PI / 2) * 180) / Math.PI;
    return ((Math.round(deg) % 360) + 360) % 360;
  }

  getKnots() {
    return (this.ship.speed / 12).toFixed(1);
  }
}
