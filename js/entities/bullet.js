class Bullet extends Entity {
  constructor(x, y, angle, owner) {
    super(x, y);
    this.type = 'bullet';
    this.radius = CONFIG.BULLET.size;
    this.angle = angle;
    this.speed = CONFIG.BULLET.speed;
    this.damage = CONFIG.BULLET.damage;
    this.lifetime = CONFIG.BULLET.lifetime;
    this.owner = owner;
  }

  update(dt) {
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;
    this.lifetime -= dt;
    if (this.lifetime <= 0) this.destroy();
  }

  onHit(target) {
    if (target && typeof target.takeDamage === 'function') {
      target.takeDamage(this.damage);
      if (target.type === 'enemy' && !target.alive && this.owner && this.owner.type === 'player') {
        this.owner.kills += 1;
        this.owner.score += 100;
      }
    }
    this.destroy();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Bullet;
}
