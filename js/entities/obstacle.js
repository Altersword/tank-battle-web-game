class Obstacle extends Entity {
  constructor(x, y, type, w = 64, h = 64) {
    super(x, y);
    this.type = 'obstacle';
    this.obstacleType = type;
    this.w = w;
    this.h = h;
    this.penetrable = type === 'bush';
    this.walkable = type === 'bush';
    this.destructible = type === 'crate';
    this.hp = type === 'crate' ? 50 : Infinity;
    this.radius = Math.max(w, h) / 2;
  }

  takeDamage(damage) {
    if (!this.destructible) return;
    this.hp -= damage;
    if (this.hp <= 0) this.destroy();
  }

  getRect() {
    return { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Obstacle;
}
