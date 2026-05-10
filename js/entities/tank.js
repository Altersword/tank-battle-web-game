class Tank extends Entity {
  constructor(x, y, config) {
    super(x, y);
    this.speed = config.speed || 160;
    this.rotationSpeed = config.rotationSpeed || 2.5;
    this.hp = config.maxHp || 100;
    this.maxHp = config.maxHp || 100;
    this.fireCooldown = config.fireCooldown || 0.5;
    this._cooldownTimer = 0;
    this.turretRotation = this.rotation;
    this.width = 38;
    this.height = 48;
    this.type = 'tank';
    this.radius = config.size || 26;
  }

  move(direction, dt) {
    const sign = direction === 'forward' ? 1 : -0.65;
    this.x += Math.cos(this.rotation) * this.speed * sign * dt;
    this.y += Math.sin(this.rotation) * this.speed * sign * dt;
  }

  rotateBody(direction, dt) {
    const sign = direction === 'left' ? -1 : 1;
    this.rotation += this.rotationSpeed * sign * dt;
  }

  rotateTurret(targetAngle, dt) {
    const diff = Tank._angleDiff(targetAngle, this.turretRotation);
    const maxStep = this.rotationSpeed * 1.8 * dt;
    this.turretRotation += Math.max(-maxStep, Math.min(maxStep, diff));
  }

  fire() {
    if (this._cooldownTimer > 0 || !this.alive) return null;
    const muzzle = this.getMuzzlePosition();
    this._cooldownTimer = this.fireCooldown;
    return new Bullet(muzzle.x, muzzle.y, this.turretRotation, this);
  }

  takeDamage(damage) {
    this.hp = Math.max(0, this.hp - damage);
    if (this.hp <= 0) this.destroy();
  }

  update(dt) {
    if (this._cooldownTimer > 0) {
      this._cooldownTimer = Math.max(0, this._cooldownTimer - dt);
    }
  }

  getMuzzlePosition() {
    const length = this.height * 0.75;
    return {
      x: this.x + Math.cos(this.turretRotation) * length,
      y: this.y + Math.sin(this.turretRotation) * length,
    };
  }

  static _angleDiff(target, current) {
    return Math.atan2(Math.sin(target - current), Math.cos(target - current));
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Tank;
}
