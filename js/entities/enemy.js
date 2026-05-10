class Enemy extends Tank {
  constructor(x, y) {
    super(x, y, CONFIG.ENEMY);
    this.type = 'enemy';
    this.aiState = 'patrol';
    this.aiTimer = 0;
    this.patrolTarget = null;
    this._wanderSign = Math.random() > 0.5 ? 1 : -1;
  }

  update(dt, player, obstacles, map) {
    super.update(dt);
    if (!player || !player.alive) return null;

    const distance = this.distanceTo(player);
    const targetAngle = this.angleTo(player);
    this.aiState = distance < CONFIG.ENEMY.attackRange ? 'attack'
      : distance < CONFIG.ENEMY.detectionRange ? 'chase'
      : 'patrol';

    if (this.aiState === 'attack') {
      this.rotateTurret(targetAngle, dt);
      this._turnToward(targetAngle, dt, 0.45);
      return Math.abs(Tank._angleDiff(targetAngle, this.turretRotation)) < 0.18 ? this.fire() : null;
    }

    if (this.aiState === 'chase') {
      this.rotateTurret(targetAngle, dt);
      this._turnToward(targetAngle, dt, 1);
      this.move('forward', dt);
      return null;
    }

    this.aiTimer -= dt;
    if (!this.patrolTarget || this.aiTimer <= 0 || this.distanceTo(this.patrolTarget) < 24) {
      this._pickPatrolTarget(map);
      this.aiTimer = 2 + Math.random() * 3;
    }

    if (this.patrolTarget) {
      const angle = this.angleTo(this.patrolTarget);
      this.rotateTurret(angle, dt);
      this._turnToward(angle, dt, 0.8);
      this.move('forward', dt);
    } else {
      this.rotateBody(this._wanderSign > 0 ? 'right' : 'left', dt);
    }

    const avoid = this._avoidObstacles(obstacles);
    if (avoid) this.rotateBody(avoid, dt * 1.8);
    return null;
  }

  _turnToward(angle, dt, factor) {
    const diff = Tank._angleDiff(angle, this.rotation);
    const maxStep = this.rotationSpeed * factor * dt;
    this.rotation += Math.max(-maxStep, Math.min(maxStep, diff));
  }

  _pickPatrolTarget(map) {
    if (!map) {
      this.patrolTarget = {
        x: this.x + (Math.random() - 0.5) * 320,
        y: this.y + (Math.random() - 0.5) * 320,
      };
      return;
    }

    for (let i = 0; i < 24; i++) {
      const col = Math.floor(Math.random() * map.cols);
      const row = Math.floor(Math.random() * map.rows);
      const pos = map.tileToWorld(col, row);
      if (map.isWalkable(pos.x, pos.y)) {
        this.patrolTarget = pos;
        return;
      }
    }
  }

  _avoidObstacles(obstacles) {
    const probe = {
      x: this.x + Math.cos(this.rotation) * (this.radius + 26),
      y: this.y + Math.sin(this.rotation) * (this.radius + 26),
      radius: this.radius * 0.65,
    };

    for (const obstacle of obstacles) {
      if (!obstacle.alive || obstacle.walkable) continue;
      const rect = obstacle.getRect();
      const cx = Math.max(rect.x, Math.min(probe.x, rect.x + rect.w));
      const cy = Math.max(rect.y, Math.min(probe.y, rect.y + rect.h));
      if (Math.hypot(probe.x - cx, probe.y - cy) <= probe.radius) {
        return this._wanderSign > 0 ? 'right' : 'left';
      }
    }
    return null;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Enemy;
}
