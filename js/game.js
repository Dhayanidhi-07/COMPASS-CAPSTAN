/**
 * Core game state, physics, and rendering for Compass Capstan (G1109).
 */
class CompassCapstanGame {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.elapsed = 0;
    this.isRunning = false;
    this.isPaused = false;

    this.level = 1;
    this.levelData = null;
    this.score = 0;
    this.timer = 0;
    this.timeLimit = 90;
    this.hull = 3;
    this.isSunk = false;
    this.invulnTimer = 0;
    this.shakeTimer = 0;
    this.abilityActiveTimer = 0;
    this.abilityCooldownTimer = 0;
    this.onWin = null;
    this.onLose = null;

    this.harbor = null;
    this.rocks = [];
    this.hazards = [];
    this.buoys = [];
    this.chests = [];
    this.collectedCoins = 0;
    this.bossShots = [];
    if (this.boss) {
      this.boss.hp = this.boss.maxHp;
      this.boss.fireTimer = 1.5;
      this.boss.defeated = false;
      this.strikeOrbs.forEach((o) => {
        o.active = true;
      });
    }
    this.currents = [];
    this.whirlpools = [];
    this.storms = [];
    this.fakeHarbors = [];
    this.boss = null;
    this.bossShots = [];
    this.strikeOrbs = [];
    this.activeMode = 'campaign';
    this.windAngle = 0;
    this.windForce = 28;
    this.lightningTimer = 0;
    this.abilityActiveTimer = 0;
    this.abilityCooldownTimer = 0;
    this.onWin = null;
    this.onLose = null;
    this.onTip = null;
    this.onHit = null;
    this.onCollect = null;

    this.world = {
      width: 2400,
      height: 1600,
    };

    this.arena = {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    };

    this.camera = {
      x: 0,
      y: 0,
    };

    this.shipConfig = {
      id: 'classic-explorer',
      hull: 3,
      maxSpeed: 125,
      turnSpeed: 2.4,
      color: '#f8fafc',
      accent: '#e63946',
    };
    this.upgrades = { hull: 0, engine: 0, rudder: 0, ability: 0 };
    this.ship = {
      x: this.world.width * 0.5,
      y: this.world.height * 0.5,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2, // Facing North (up)
      targetAngle: -Math.PI / 2,
      angularVelocity: 0,
      speed: 0,
      speedMode: 'half',
      maxSpeed: 120,
      thrust: 150,
      drag: 0.92, // Water drag per frame-normalized second
      wakeTimer: 0,
    };

    this.input = {
      steer: 0, // -1 (left) to 1 (right)
      throttle: 0, // -1 to 1
    };

    this.wakeParticles = [];
  }

  resize(width, height) {
    this.width = width;
    this.height = height;

    // Centered landscape sea arena (16:10 aspect) in the middle of the portrait screen
    const padX = Math.min(20, width * 0.05);
    const maxW = width - padX * 2;
    const maxH = height * 0.62;
    const targetAspect = 16 / 10;

    let arenaW = maxW;
    let arenaH = arenaW / targetAspect;
    if (arenaH > maxH) {
      arenaH = maxH;
      arenaW = arenaH * targetAspect;
    }

    this.arena.width = Math.floor(arenaW);
    this.arena.height = Math.floor(arenaH);
    this.arena.x = Math.floor((width - this.arena.width) * 0.5);
    this.arena.y = Math.floor((height - this.arena.height) * 0.5);

    this.updateCamera(1);
  }

  setShip(shipData) {
    this.shipConfig = { ...shipData };
    this.hull = shipData.hull + (this.upgrades?.hull || 0);
  }

  setUpgrades(upgrades) {
    this.upgrades = { hull: 0, engine: 0, rudder: 0, ability: 0, ...upgrades };
    this.hull = this.shipConfig.hull + this.upgrades.hull;
  }

  loadLevel(levelData) {
    this.levelData = levelData;
    this.level = levelData.id;
    this.world.width = levelData.worldWidth;
    this.world.height = levelData.worldHeight;
    this.timeLimit = levelData.timeLimit;
    this.harbor = levelData.harbor;
    this.hazards = levelData.hazards || [];
    this.buoys = (levelData.buoys || []).map((b) => ({ ...b, collected: false }));
    this.chests = (levelData.chests || []).map((c) => ({ ...c, collected: false }));
    this.collectedCoins = 0;
    this.bossShots = [];
    if (this.boss) {
      this.boss.hp = this.boss.maxHp;
      this.boss.fireTimer = 1.5;
      this.boss.defeated = false;
      this.strikeOrbs.forEach((o) => {
        o.active = true;
      });
    }
    this.currents = levelData.currents || [];
    this.whirlpools = levelData.whirlpools || [];
    this.storms = levelData.storms || [];
    this.fakeHarbors = (levelData.fakeHarbors || []).map((f) => ({ ...f, revealed: false }));
    this.bossShots = [];
    if (levelData.boss) {
      this.boss = {
        ...levelData.boss,
        maxHp: levelData.boss.hp,
        fireTimer: 1.5,
        defeated: false,
      };
      this.strikeOrbs = (levelData.boss.strikeOrbs || []).map((o) => ({ ...o, active: true }));
    } else {
      this.boss = null;
      this.strikeOrbs = [];
    }

    // Precompute dark blue polygon vertices for each rock
    this.rocks = (levelData.rocks || []).map((rock, idx) => {
      const sides = 7;
      const vertices = [];
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const jitter = 0.72 + ((Math.sin(idx * 13 + i * 7) + 1) * 0.14);
        vertices.push({
          x: Math.cos(a) * rock.radius * jitter,
          y: Math.sin(a) * rock.radius * jitter,
        });
      }
      return { ...rock, vertices };
    });

    this.resetShipToStart();
  }

  resetShipToStart() {
    const start = this.levelData?.start || { x: this.world.width * 0.5, y: this.world.height * 0.5, angleDeg: 0 };
    this.ship.x = start.x;
    this.ship.y = start.y;
    this.ship.vx = 0;
    this.ship.vy = 0;
    this.setTargetHeadingDegrees(start.angleDeg);
    this.ship.angle = this.ship.targetAngle;
    this.ship.angularVelocity = 0;
    this.wakeParticles = [];
    this.updateCamera(1);
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.setSpeedMode('half');
  }

  triggerAbility() {
    if (!this.isRunning || this.isPaused || this.abilityCooldownTimer > 0) return false;
    const abilityLvl = this.upgrades?.ability || 0;
    const duration = 2.2 + abilityLvl * 0.3;
    const cooldown = Math.max(3.5, 8.0 - abilityLvl * 0.8);
    this.abilityActiveTimer = duration;
    this.abilityCooldownTimer = cooldown;
    this.invulnTimer = Math.max(this.invulnTimer, duration);
    // Immediate emergency boost
    this.ship.vx += Math.cos(this.ship.angle) * 140;
    this.ship.vy += Math.sin(this.ship.angle) * 140;
    return true;
  }

  pause() {
    if (this.isRunning) {
      this.isPaused = true;
    }
  }

  resume() {
    this.isPaused = false;
  }

  setMode(modeId) {
    this.activeMode = modeId || 'campaign';
    if (modeId === 'time-attack') {
      this.timeLimit = 45;
    } else if (modeId === 'endless') {
      this.timeLimit = Infinity;
    } else if (modeId === 'zero-hit') {
      this.hull = 1;
    }
  }

  restart() {
    this.score = 0;
    this.timer = 0;
    this.hull = this.activeMode === 'zero-hit' ? 1 : this.shipConfig.hull + (this.upgrades?.hull || 0);
    this.isSunk = false;
    this.invulnTimer = 0;
    this.shakeTimer = 0;
    this.abilityActiveTimer = 0;
    this.abilityCooldownTimer = 0;
    this.buoys.forEach((b) => {
      b.collected = false;
    });
    this.chests.forEach((c) => {
      c.collected = false;
    });
    this.collectedCoins = 0;
    this.bossShots = [];
    if (this.boss) {
      this.boss.hp = this.boss.maxHp;
      this.boss.fireTimer = 1.5;
      this.boss.defeated = false;
      this.strikeOrbs.forEach((o) => {
        o.active = true;
      });
    }
    this.onWin = null;
    this.onLose = null;
    this.resetShipToStart();
    this.isPaused = false;
    this.isRunning = true;
    this.setSpeedMode('half');
  }

  setSpeedMode(mode) {
    this.ship.speedMode = mode;
    if (mode === 'anchor') {
      this.ship.thrust = 0;
      this.ship.maxSpeed = 0;
    } else if (mode === 'half') {
      this.ship.thrust = 150;
      this.ship.maxSpeed = 120;
    } else if (mode === 'full') {
      this.ship.thrust = 300;
      this.ship.maxSpeed = 260;
    }
  }

  setInput(steer, throttle) {
    this.input.steer = Math.max(-1, Math.min(1, steer));
    this.input.throttle = Math.max(-1, Math.min(1, throttle));
  }

  update(dt) {
    if (this.isPaused) return;

    this.elapsed += dt;

    if (!this.isRunning) {
      // Gentle idle bobbing on title screen
      this.ship.angle = -Math.PI / 2 + Math.sin(this.elapsed * 1.2) * 0.05;
      return;
    }

    this.timer += dt;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.abilityActiveTimer > 0) this.abilityActiveTimer = Math.max(0, this.abilityActiveTimer - dt);
    if (this.abilityCooldownTimer > 0) this.abilityCooldownTimer = Math.max(0, this.abilityCooldownTimer - dt);

    if (this.isSunk) return;

    // Gradual boat-like turning toward chosen targetAngle
    const angleDiff = Math.atan2(
      Math.sin(this.ship.targetAngle - this.ship.angle),
      Math.cos(this.ship.targetAngle - this.ship.angle)
    );
    const speedFactor = 0.4 + 0.6 * Math.min(1, this.ship.speed / 120);
    const maxTurnRate = 2.4 * speedFactor;
    const desiredAngVel = Math.max(-maxTurnRate, Math.min(maxTurnRate, angleDiff * 3.0));
    this.ship.angularVelocity += (desiredAngVel - this.ship.angularVelocity) * Math.min(1, dt * 5.5);
    this.ship.angle += this.ship.angularVelocity * dt;

    // Thrust + current push + water drag
    const accel = this.ship.thrust;
    this.ship.vx += Math.cos(this.ship.angle) * accel * dt;
    this.ship.vy += Math.sin(this.ship.angle) * accel * dt;

    for (const c of this.currents) {
      if (
        this.ship.x >= c.x &&
        this.ship.x <= c.x + c.width &&
        this.ship.y >= c.y &&
        this.ship.y <= c.y + c.height
      ) {
        const rad = (c.angleDeg * Math.PI) / 180 - Math.PI / 2;
        this.ship.vx += Math.cos(rad) * c.force * dt;
        this.ship.vy += Math.sin(rad) * c.force * dt;
      }
    }

    // Shifting winds
    this.windAngle = Math.sin(this.elapsed * 0.25) * Math.PI;
    this.ship.vx += Math.cos(this.windAngle) * this.windForce * dt;
    this.ship.vy += Math.sin(this.windAngle) * this.windForce * dt;

    // Storm lightning warning timer
    this.lightningTimer = (this.lightningTimer + dt) % 5.5;

    // Fake harbors (decoy — must NOT complete the level)
    for (const fh of this.fakeHarbors) {
      if (fh.revealed) continue;
      const d = Math.hypot(this.ship.x - fh.x, this.ship.y - fh.y);
      if (d <= fh.radius) {
        fh.revealed = true;
        if (this.onTip) {
          this.onTip(`${fh.name} IS A MIRAGE! Keep sailing to PORT CAPSTAN.`);
        }
      }
    }

    // Whirlpool pull (stronger near center; FULL speed can escape outer edge)
    for (const w of this.whirlpools) {
      const dx = w.x - this.ship.x;
      const dy = w.y - this.ship.y;
      const dist = Math.hypot(dx, dy);
      if (dist < w.radius && dist > 1) {
        const t = 1 - dist / w.radius;
        const pull = w.pullStrength * (0.2 + 1.4 * t * t);
        const nx = dx / dist;
        const ny = dy / dist;
        this.ship.vx += nx * pull * dt;
        this.ship.vy += ny * pull * dt;
      }
    }

    const dragFactor = Math.exp((this.ship.speedMode === 'anchor' ? -3.2 : -1.45) * dt);
    this.ship.vx *= dragFactor;
    this.ship.vy *= dragFactor;

    this.ship.speed = Math.hypot(this.ship.vx, this.ship.vy);
    if (this.ship.maxSpeed > 0 && this.ship.speed > this.ship.maxSpeed) {
      const scale = this.ship.maxSpeed / this.ship.speed;
      this.ship.vx *= scale;
      this.ship.vy *= scale;
      this.ship.speed = this.ship.maxSpeed;
    } else if (this.ship.speedMode === 'anchor' && this.ship.speed < 3) {
      this.ship.vx = 0;
      this.ship.vy = 0;
      this.ship.speed = 0;
    }

    this.ship.x += this.ship.vx * dt;
    this.ship.y += this.ship.vy * dt;

    // Collide with arena/world edges
    const margin = 18;
    let hitEdge = false;
    if (this.ship.x < margin) {
      this.ship.x = margin;
      this.ship.vx = Math.abs(this.ship.vx) * 0.65 + 45;
      hitEdge = true;
    } else if (this.ship.x > this.world.width - margin) {
      this.ship.x = this.world.width - margin;
      this.ship.vx = -Math.abs(this.ship.vx) * 0.65 - 45;
      hitEdge = true;
    }
    if (this.ship.y < margin) {
      this.ship.y = margin;
      this.ship.vy = Math.abs(this.ship.vy) * 0.65 + 45;
      hitEdge = true;
    } else if (this.ship.y > this.world.height - margin) {
      this.ship.y = this.world.height - margin;
      this.ship.vy = -Math.abs(this.ship.vy) * 0.65 - 45;
      hitEdge = true;
    }
    if (hitEdge) {
      this.registerHit();
    }

    // Collide with rocks
    const shipRadius = 12;
    for (const rock of this.rocks) {
      const dx = this.ship.x - rock.x;
      const dy = this.ship.y - rock.y;
      const dist = Math.hypot(dx, dy);
      const minDist = shipRadius + rock.radius * 0.85;
      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.ship.x = rock.x + nx * minDist;
        this.ship.y = rock.y + ny * minDist;

        const dot = this.ship.vx * nx + this.ship.vy * ny;
        if (dot < 0) {
          this.ship.vx = (this.ship.vx - 2 * dot * nx) * 0.65 + nx * 40;
          this.ship.vy = (this.ship.vy - 2 * dot * ny) * 0.65 + ny * 40;
        }
        this.registerHit();
      }
    }

    // Update patrolling mines & check hazard collisions
    for (const h of this.hazards) {
      if (h.type === 'mine' && h.patrol) {
        const { x1, y1, x2, y2, speed } = h.patrol;
        const dist = Math.hypot(x2 - x1, y2 - y1) || 1;
        const t = (Math.sin((this.elapsed * speed) / dist * Math.PI) + 1) * 0.5;
        h.x = x1 + (x2 - x1) * t;
        h.y = y1 + (y2 - y1) * t;
      }

      if (h.type === 'mine') {
        const dx = this.ship.x - h.x;
        const dy = this.ship.y - h.y;
        const dist = Math.hypot(dx, dy);
        const minDist = shipRadius + h.radius;
        if (dist < minDist && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          this.ship.x = h.x + nx * minDist;
          this.ship.y = h.y + ny * minDist;
          this.ship.vx = nx * 90;
          this.ship.vy = ny * 90;
          this.registerHit();
        }
      } else if (h.type === 'bar' || h.type === 'rotator') {
        const rad =
          h.type === 'rotator'
            ? ((h.initialAngleDeg || 0) * Math.PI) / 180 + this.elapsed * (h.angularSpeed || 1)
            : ((h.angleDeg || 0) * Math.PI) / 180;
        const cos = Math.cos(-rad);
        const sin = Math.sin(-rad);
        const lx = (this.ship.x - h.x) * cos - (this.ship.y - h.y) * sin;
        const ly = (this.ship.x - h.x) * sin + (this.ship.y - h.y) * cos;
        const halfL = h.length * 0.5;
        const halfT = h.thickness * 0.5;
        const closestX = Math.max(-halfL, Math.min(halfL, lx));
        const closestY = Math.max(-halfT, Math.min(halfT, ly));
        const dx = lx - closestX;
        const dy = ly - closestY;
        if (dx * dx + dy * dy < shipRadius * shipRadius) {
          this.registerHit();
        }
      }
    }

    // Collect gold star buoys
    for (const buoy of this.buoys) {
      if (buoy.collected) continue;
      const dist = Math.hypot(this.ship.x - buoy.x, this.ship.y - buoy.y);
      if (dist <= 22) {
        buoy.collected = true;
        this.score += buoy.points || 100;
        if (this.onCollect) this.onCollect();
        if (buoy.tip && this.onTip) {
          this.onTip(buoy.tip);
        }
      }
    }

    // Collect treasure chests
    for (const chest of this.chests) {
      if (chest.collected) continue;
      const dist = Math.hypot(this.ship.x - chest.x, this.ship.y - chest.y);
      if (dist <= 22) {
        chest.collected = true;
        this.collectedCoins += chest.coins || 50;
        this.score += chest.points || 150;
        if (this.onCollect) this.onCollect();
        if (this.onTip) {
          this.onTip(`TREASURE CHEST! +${chest.coins} Coins & +${chest.points} Score`);
        }
      }
    }

    if (this.timer >= this.timeLimit && this.isRunning) {
      this.isRunning = false;
      if (this.onLose) this.onLose('Time limit expired.');
      return;
    }

    // Boss logic: fire rings of red shots & gold STRIKE orbs
    if (this.boss && !this.boss.defeated) {
      this.boss.fireTimer -= dt;
      if (this.boss.fireTimer <= 0) {
        this.boss.fireTimer = this.boss.fireInterval;
        const count = 12;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + this.elapsed * 0.4;
          this.bossShots.push({
            x: this.boss.x,
            y: this.boss.y,
            vx: Math.cos(a) * 145,
            vy: Math.sin(a) * 145,
            radius: 6,
          });
        }
      }

      for (const orb of this.strikeOrbs) {
        if (!orb.active) continue;
        if (Math.hypot(this.ship.x - orb.x, this.ship.y - orb.y) <= 24) {
          orb.active = false;
          this.boss.hp = Math.max(0, this.boss.hp - 1);
          this.shakeTimer = 0.25;
          this.score += 250;
          if (this.boss.hp <= 0) {
            this.boss.defeated = true;
            if (this.onTip) this.onTip('BOSS DEFEATED! The harbor is now UNLOCKED!');
          } else if (this.onTip) {
            this.onTip(`DIRECT STRIKE! Boss HP: ${this.boss.hp}/${this.boss.maxHp}`);
          }
        }
      }
    }

    for (let i = this.bossShots.length - 1; i >= 0; i--) {
      const s = this.bossShots[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 0 || s.x > this.world.width || s.y < 0 || s.y > this.world.height) {
        this.bossShots.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.ship.x - s.x, this.ship.y - s.y) < 16) {
        this.bossShots.splice(i, 1);
        this.registerHit();
      }
    }

    if (this.harbor && this.isRunning) {
      const harborUnlocked = !this.boss || this.boss.defeated;
      const distToHarbor = Math.hypot(this.ship.x - this.harbor.x, this.ship.y - this.harbor.y);
      if (harborUnlocked && distToHarbor <= this.harbor.radius + 12) {
        this.isRunning = false;
        const hullBonus = this.hull * 100;
        const timeBonus = Math.max(0, Math.round((this.timeLimit - this.timer) * 10));
        const totalScore = this.score + hullBonus + timeBonus;
        const stars = this.hull === 3 ? 3 : this.hull === 2 ? 2 : 1;
        if (this.onWin) {
          this.onWin({
            stars,
            bonuses: hullBonus + timeBonus,
            coins: 100 + stars * 25 + this.collectedCoins,
            xp: 80 + stars * 20,
            time: this.timer,
            totalScore,
          });
        }
        return;
      }
    }

    this.updateCamera(Math.min(1, dt * 6));

    // Spawn dotted wake behind stern
    this.ship.wakeTimer += dt;
    if (this.ship.wakeTimer >= 0.055 && this.ship.speed > 18) {
      this.ship.wakeTimer = 0;
      const sternX = this.ship.x - Math.cos(this.ship.angle) * 16;
      const sternY = this.ship.y - Math.sin(this.ship.angle) * 16;
      this.wakeParticles.push({
        x: sternX,
        y: sternY,
        radius: 2.2,
        alpha: 0.75,
      });
    }

    for (let i = this.wakeParticles.length - 1; i >= 0; i--) {
      const p = this.wakeParticles[i];
      p.alpha -= 0.7 * dt;
      if (p.alpha <= 0) {
        this.wakeParticles.splice(i, 1);
      }
    }
  }

  registerHit() {
    if (this.invulnTimer > 0 || this.isSunk) return;
    this.hull = Math.max(0, this.hull - 1);
    this.shakeTimer = 0.28;
    this.invulnTimer = 1.25;
    if (this.onHit) this.onHit();

    if (this.hull <= 0) {
      this.isSunk = true;
      this.isRunning = false;
      this.ship.vx = 0;
      this.ship.vy = 0;
      this.ship.speed = 0;
      if (this.onLose) this.onLose('Hull integrity reached zero.');
    }
  }

  updateCamera(lerp = 1) {
    const targetX = this.ship.x - this.arena.width * 0.5;
    const targetY = this.ship.y - this.arena.height * 0.5;
    const maxCamX = Math.max(0, this.world.width - this.arena.width);
    const maxCamY = Math.max(0, this.world.height - this.arena.height);

    const clampedX = Math.max(0, Math.min(maxCamX, targetX));
    const clampedY = Math.max(0, Math.min(maxCamY, targetY));

    this.camera.x += (clampedX - this.camera.x) * lerp;
    this.camera.y += (clampedY - this.camera.y) * lerp;
  }

  render(ctx) {
    // Outer portrait backdrop
    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, this.width, this.height);

    const { x, y, width, height } = this.arena;

    // Clip to centered landscape sea arena
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();

    // Arena ocean fill
    ctx.fillStyle = '#071122';
    ctx.fillRect(x, y, width, height);

    // World-space scrolling layer (with screen shake)
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.save();
    ctx.translate(x - this.camera.x + shakeX, y - this.camera.y + shakeY);
    this.renderSeaGrid(ctx);
    this.renderWaveLines(ctx);
    this.renderCurrents(ctx);
    this.renderWhirlpools(ctx);
    this.renderStorms(ctx);
    this.renderFakeHarbors(ctx);
    this.renderHarbor(ctx);
    this.renderBuoys(ctx);
    this.renderChests(ctx);
    this.renderBoss(ctx);
    this.renderRocks(ctx);
    this.renderHazards(ctx);
    this.renderWake(ctx);
    this.renderShip(ctx);
    ctx.restore();

    ctx.restore();

    this.renderArenaFrame(ctx);
    this.renderCompassLabels(ctx);
  }

  renderSeaGrid(ctx) {
    const spacing = 56;
    const startX = Math.floor(this.camera.x / spacing) * spacing;
    const endX = this.camera.x + this.arena.width + spacing;
    const startY = Math.floor(this.camera.y / spacing) * spacing;
    const endY = this.camera.y + this.arena.height + spacing;

    ctx.strokeStyle = 'rgba(15, 29, 54, 0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let gx = startX; gx <= endX; gx += spacing) {
      ctx.moveTo(gx, startY);
      ctx.lineTo(gx, endY);
    }

    for (let gy = startY; gy <= endY; gy += spacing) {
      ctx.moveTo(startX, gy);
      ctx.lineTo(endX, gy);
    }

    ctx.stroke();
  }

  renderWaveLines(ctx) {
    const rowSpacing = 72;
    const startX = Math.floor(this.camera.x / 120) * 120 - 120;
    const endX = this.camera.x + this.arena.width + 120;
    const startY = Math.floor(this.camera.y / rowSpacing) * rowSpacing;
    const endY = this.camera.y + this.arena.height + rowSpacing;

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let wy = startY; wy <= endY; wy += rowSpacing) {
      for (let wx = startX; wx <= endX; wx += 140) {
        const offset = Math.sin(this.elapsed * 1.4 + wy * 0.05) * 18;
        const x0 = wx + offset;
        ctx.moveTo(x0, wy);
        ctx.quadraticCurveTo(x0 + 28, wy - 4, x0 + 56, wy);
      }
    }

    ctx.stroke();
  }

  renderArenaFrame(ctx) {
    const { x, y, width, height } = this.arena;
    ctx.strokeStyle = '#d92638';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
  }

  renderCompassLabels(ctx) {
    const { x, y, width, height } = this.arena;
    ctx.save();
    ctx.font = '700 13px Oswald, Arial Narrow, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e63946';

    // N, E, S, W on the arena edges
    ctx.fillText('N', x + width * 0.5, y + 12);
    ctx.fillText('S', x + width * 0.5, y + height - 12);
    ctx.fillText('W', x + 12, y + height * 0.5);
    ctx.fillText('E', x + width - 12, y + height * 0.5);
    ctx.restore();
  }

  renderStorms(ctx) {
    const isWarning = this.lightningTimer > 4.6 && this.lightningTimer < 5.1;
    const isFlash = this.lightningTimer >= 5.1 && this.lightningTimer < 5.3;

    for (const s of this.storms) {
      ctx.save();
      ctx.fillStyle = isFlash
        ? 'rgba(250, 204, 21, 0.22)'
        : isWarning
          ? 'rgba(250, 204, 21, 0.1)'
          : 'rgba(15, 23, 42, 0.45)';
      ctx.strokeStyle = isWarning || isFlash ? '#facc15' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = isWarning || isFlash ? 2 : 1;
      ctx.fillRect(s.x, s.y, s.width, s.height);
      ctx.strokeRect(s.x, s.y, s.width, s.height);

      // Slanted rain streaks
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      const offset = (this.elapsed * 220) % 40;
      for (let rx = s.x + 12; rx < s.x + s.width - 10; rx += 26) {
        for (let ry = s.y + offset; ry < s.y + s.height - 14; ry += 40) {
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 8, ry + 14);
        }
      }
      ctx.stroke();

      if (isWarning) {
        ctx.font = '700 11px Oswald, Arial Narrow, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#facc15';
        ctx.fillText('⚡ LIGHTNING WARNING', s.x + s.width * 0.5, s.y + 18);
      }
      ctx.restore();
    }
  }

  renderFakeHarbors(ctx) {
    for (const fh of this.fakeHarbors) {
      ctx.save();
      ctx.strokeStyle = fh.revealed ? 'rgba(230, 57, 70, 0.45)' : '#22c55e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(fh.x, fh.y, fh.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '700 12px Oswald, Arial Narrow, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = fh.revealed ? '#e63946' : '#4ade80';
      ctx.fillText(fh.revealed ? `${fh.name} (FAKE)` : fh.name, fh.x, fh.y - fh.radius - 8);
      ctx.restore();
    }
  }

  renderWhirlpools(ctx) {
    for (const w of this.whirlpools) {
      ctx.save();
      ctx.translate(w.x, w.y);

      const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, w.radius);
      grad.addColorStop(0, 'rgba(230, 57, 70, 0.55)');
      grad.addColorStop(0.45, 'rgba(168, 85, 247, 0.28)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, w.radius, 0, Math.PI * 2);
      ctx.fill();

      // Rotating swirl rings
      ctx.rotate(this.elapsed * 1.8);
      for (let r = w.radius * 0.85; r >= 20; r -= 24) {
        ctx.strokeStyle = r < w.radius * 0.45 ? 'rgba(230, 57, 70, 0.6)' : 'rgba(192, 132, 252, 0.45)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 1.35);
        ctx.stroke();
      }

      ctx.restore();

      // MAELSTROM label
      ctx.save();
      ctx.font = '700 11px Oswald, Arial Narrow, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#e879f9';
      ctx.fillText('MAELSTROM', w.x, w.y - w.radius * 0.55);
      ctx.restore();
    }
  }

  renderCurrents(ctx) {
    for (const c of this.currents) {
      ctx.save();
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
      ctx.fillStyle = 'rgba(37, 99, 235, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.fillRect(c.x, c.y, c.width, c.height);
      ctx.strokeRect(c.x, c.y, c.width, c.height);
      ctx.setLineDash([]);

      // Directional arrows inside current zone
      const rad = (c.angleDeg * Math.PI) / 180 - Math.PI / 2;
      const cx = c.x + c.width * 0.5;
      const cy = c.y + c.height * 0.5;
      ctx.translate(cx, cy);
      ctx.rotate(rad);
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.8)';
      ctx.lineWidth = 2;
      for (let offset = -24; offset <= 24; offset += 24) {
        ctx.beginPath();
        ctx.moveTo(offset - 8, 0);
        ctx.lineTo(offset + 8, 0);
        ctx.moveTo(offset + 3, -5);
        ctx.lineTo(offset + 8, 0);
        ctx.lineTo(offset + 3, 5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  renderBuoys(ctx) {
    if (!this.buoys.length) return;

    // Dotted route in Level 1
    if (this.levelData?.routeDotted) {
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      const start = this.levelData.start;
      ctx.moveTo(start.x, start.y);
      for (const b of this.buoys) {
        ctx.lineTo(b.x, b.y);
      }
      if (this.harbor) {
        ctx.lineTo(this.harbor.x, this.harbor.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Gold star buoys
    for (const b of this.buoys) {
      if (b.collected) continue;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const spikes = 5;
      const outerR = 10;
      const innerR = 4.5;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  renderChests(ctx) {
    for (const c of this.chests) {
      if (c.collected) continue;
      ctx.save();
      ctx.translate(c.x, c.y);

      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.fillRect(-10, -8, 20, 16);
      ctx.strokeRect(-10, -8, 20, 16);

      ctx.fillStyle = '#facc15';
      ctx.fillRect(-2, -3, 4, 6);
      ctx.restore();
    }
  }

  renderBoss(ctx) {
    // Gold STRIKE orbs
    for (const orb of this.strikeOrbs) {
      if (!orb.active) continue;
      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 10px Oswald, Arial Narrow, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#facc15';
      ctx.fillText('STRIKE', 0, -16);
      ctx.restore();
    }

    // Boss red shots
    for (const s of this.bossShots) {
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!this.boss || this.boss.defeated) return;

    const { x, y, radius, name, hp, maxHp } = this.boss;
    ctx.save();
    ctx.translate(x, y);

    // Crimson Kraken body
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boss HP bar
    const barW = 72;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(-barW * 0.5, -radius - 20, barW, 8);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-barW * 0.5, -radius - 20, barW * (hp / maxHp), 8);

    ctx.font = '700 11px Oswald, Arial Narrow, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(name, 0, -radius - 24);
    ctx.restore();
  }

  renderHarbor(ctx) {
    if (!this.harbor) return;
    const { x, y, radius, name } = this.harbor;
    const locked = this.boss && !this.boss.defeated;

    ctx.save();
    // Named green ring (or locked grey ring until boss is defeated)
    ctx.strokeStyle = locked ? '#64748b' : '#22c55e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = locked ? 'rgba(100, 116, 139, 0.12)' : 'rgba(34, 197, 94, 0.12)';
    ctx.fill();

    ctx.font = '700 12px Oswald, Arial Narrow, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = locked ? '#94a3b8' : '#4ade80';
    ctx.fillText(locked ? `${name} (LOCKED)` : name, x, y - radius - 8);
    ctx.restore();
  }

  renderRocks(ctx) {
    for (const rock of this.rocks) {
      ctx.save();
      ctx.translate(rock.x, rock.y);

      // Faint outer circle
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, rock.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Dark blue rock shape
      ctx.fillStyle = '#0f2547';
      ctx.strokeStyle = '#1e3a66';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      rock.vertices.forEach((v, i) => {
        if (i === 0) ctx.moveTo(v.x, v.y);
        else ctx.lineTo(v.x, v.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  renderHazards(ctx) {
    for (const h of this.hazards) {
      if (h.type === 'mine') {
        if (h.patrol) {
          ctx.save();
          ctx.strokeStyle = 'rgba(230, 57, 70, 0.4)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.moveTo(h.patrol.x1, h.patrol.y1);
          ctx.lineTo(h.patrol.x2, h.patrol.y2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.fillStyle = '#e63946';
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (h.type === 'bar') {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(((h.angleDeg || 0) * Math.PI) / 180);

        const halfL = h.length * 0.5;
        const halfT = h.thickness * 0.5;
        const capW = 10;

        // Red bar body
        ctx.fillStyle = '#e63946';
        ctx.fillRect(-halfL + capW, -halfT, h.length - capW * 2, h.thickness);

        // Grey ends
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-halfL, -halfT, capW, h.thickness);
        ctx.fillRect(halfL - capW, -halfT, capW, h.thickness);

        ctx.restore();
      } else if (h.type === 'rotator') {
        const rad = ((h.initialAngleDeg || 0) * Math.PI) / 180 + this.elapsed * (h.angularSpeed || 1);
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(rad);

        const halfL = h.length * 0.5;
        const halfT = h.thickness * 0.5;

        // Orange rotating barrier
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#fdba74';
        ctx.lineWidth = 1.2;
        ctx.fillRect(-halfL, -halfT, h.length, h.thickness);
        ctx.strokeRect(-halfL, -halfT, h.length, h.thickness);

        // Center pivot
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.restore();
      }
    }
  }

  renderWake(ctx) {
    for (const p of this.wakeParticles) {
      ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderShip(ctx) {
    if (this.isSunk) return;
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.ship.x, this.ship.y);
    ctx.rotate(this.ship.angle);

    // Small ship hull (chosen ship color & accent)
    ctx.fillStyle = this.shipConfig.color || '#f8fafc';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-12, -9);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Accent center
    ctx.fillStyle = this.shipConfig.accent || '#e63946';
    ctx.beginPath();
    ctx.arc(-1, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Emergency shield ring when ability is active
    if (this.abilityActiveTimer > 0) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  setTargetHeadingDegrees(deg) {
    const normalized = ((deg % 360) + 360) % 360;
    this.ship.targetAngle = (normalized * Math.PI) / 180 - Math.PI / 2;
  }

  adjustTargetHeading(deltaDeg) {
    this.setTargetHeadingDegrees(this.getTargetHeadingDegrees() + deltaDeg);
  }

  getTargetHeadingDegrees() {
    let deg = ((this.ship.targetAngle + Math.PI / 2) * 180) / Math.PI;
    // Compass interference inside storm zones
    for (const s of this.storms) {
      if (
        this.ship.x >= s.x &&
        this.ship.x <= s.x + s.width &&
        this.ship.y >= s.y &&
        this.ship.y <= s.y + s.height
      ) {
        deg += Math.sin(this.elapsed * 14) * 12;
        break;
      }
    }
    return ((Math.round(deg) % 360) + 360) % 360;
  }

  getOffCourseDegrees() {
    const diff = Math.atan2(
      Math.sin(this.ship.targetAngle - this.ship.angle),
      Math.cos(this.ship.targetAngle - this.ship.angle)
    );
    return Math.abs((diff * 180) / Math.PI);
  }

  getCardinalDirection(deg) {
    const dirs = [
      'NORTH',
      'NORTHEAST',
      'EAST',
      'SOUTHEAST',
      'SOUTH',
      'SOUTHWEST',
      'WEST',
      'NORTHWEST',
    ];
    return dirs[Math.round(deg / 45) % 8];
  }

  getHeadingDegrees() {
    const deg = ((this.ship.angle + Math.PI / 2) * 180) / Math.PI;
    return ((Math.round(deg) % 360) + 360) % 360;
  }

  getKnots() {
    return (this.ship.speed / 12).toFixed(1);
  }
}
