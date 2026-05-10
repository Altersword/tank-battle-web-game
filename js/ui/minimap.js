class Minimap {
  constructor(container, map, player, enemies) {
    this.container = container;
    this.map = map;
    this.player = player;
    this.enemies = enemies;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 220;
    this.canvas.height = 150;
    this.ctx = this.canvas.getContext('2d');
    this.container.innerHTML = '';
    this.container.appendChild(this.canvas);
    this.scale = Math.min(this.canvas.width / map.width, this.canvas.height / map.height);
  }

  update() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = 'rgba(12, 18, 16, 0.82)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (let row = 0; row < this.map.rows; row++) {
      for (let col = 0; col < this.map.cols; col++) {
        const tile = this.map.getTile(col, row);
        if (tile === Map.TILE.EMPTY) continue;
        ctx.fillStyle = tile === Map.TILE.BUSH ? '#408755' : tile === Map.TILE.WATER ? '#376a8a' : '#8c8f87';
        ctx.fillRect(
          col * this.map.tileSize * this.scale,
          row * this.map.tileSize * this.scale,
          this.map.tileSize * this.scale,
          this.map.tileSize * this.scale
        );
      }
    }

    this._dot(this.player.x, this.player.y, '#6ef28a', 4);
    for (const enemy of this.enemies) {
      if (enemy.alive) this._dot(enemy.x, enemy.y, '#ff6961', 3);
    }
  }

  _dot(x, y, color, radius) {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(x * this.scale, y * this.scale, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Minimap;
}
