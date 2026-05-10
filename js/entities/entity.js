class Entity {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.rotation = 0;
    this.radius = 10;
    this.alive = true;
    this.type = 'entity';
  }

  update() {}

  getCollider() {
    return { x: this.x, y: this.y, radius: this.radius };
  }

  destroy() {
    this.alive = false;
  }

  distanceTo(other) {
    return Math.hypot(this.x - other.x, this.y - other.y);
  }

  angleTo(other) {
    return Math.atan2(other.y - this.y, other.x - this.x);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Entity;
}
