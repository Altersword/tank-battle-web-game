class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
    this.target = null;
    this.smoothness = 0.12;
    this.bounds = { width: CONFIG.MAP.cols * CONFIG.MAP.tileSize, height: CONFIG.MAP.rows * CONFIG.MAP.tileSize };
  }

  setBounds(width, height) {
    this.bounds.width = width;
    this.bounds.height = height;
  }

  follow(target) {
    this.target = target;
    this.x = target.x;
    this.y = target.y;
  }

  update() {
    if (this.target) {
      this.x += (this.target.x - this.x) * this.smoothness;
      this.y += (this.target.y - this.y) * this.smoothness;
    }

    const halfW = this.canvas.width / (2 * this.zoom);
    const halfH = this.canvas.height / (2 * this.zoom);
    if (this.bounds.width > halfW * 2) {
      this.x = Math.max(halfW, Math.min(this.bounds.width - halfW, this.x));
    }
    if (this.bounds.height > halfH * 2) {
      this.y = Math.max(halfH, Math.min(this.bounds.height - halfH, this.y));
    }
  }

  worldToScreen(wx, wy) {
    return {
      sx: (wx - this.x) * this.zoom + this.canvas.width / 2,
      sy: (wy - this.y) * this.zoom + this.canvas.height / 2,
    };
  }

  screenToWorld(sx, sy) {
    return {
      wx: (sx - this.canvas.width / 2) / this.zoom + this.x,
      wy: (sy - this.canvas.height / 2) / this.zoom + this.y,
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Camera;
}
