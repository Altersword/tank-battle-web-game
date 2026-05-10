class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.canvas = ctx.canvas;
  }

  clear() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = '#151815';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  applyCamera(camera) {
    this.ctx.save();
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);
    this.ctx.scale(camera.zoom, camera.zoom);
    this.ctx.translate(-camera.x, -camera.y);
  }

  restoreCamera() {
    this.ctx.restore();
  }

  drawMap(map) {
    const colors = {
      [Map.TILE.EMPTY]: '#334438',
      [Map.TILE.WALL]: '#555b5c',
      [Map.TILE.BRICK]: '#8d5540',
      [Map.TILE.BUSH]: '#2f6f45',
      [Map.TILE.WATER]: '#315d79',
    };

    for (let row = 0; row < map.rows; row++) {
      for (let col = 0; col < map.cols; col++) {
        const tile = map.getTile(col, row);
        const x = col * map.tileSize;
        const y = row * map.tileSize;
        this.ctx.fillStyle = colors[tile] || colors[Map.TILE.EMPTY];
        this.ctx.fillRect(x, y, map.tileSize, map.tileSize);
        this.ctx.strokeStyle = 'rgba(0,0,0,0.12)';
        this.ctx.strokeRect(x, y, map.tileSize, map.tileSize);
        if (tile === Map.TILE.BRICK) {
          this.ctx.strokeStyle = 'rgba(255,230,190,0.14)';
          this.ctx.beginPath();
          this.ctx.moveTo(x + 8, y + 22);
          this.ctx.lineTo(x + map.tileSize - 8, y + 22);
          this.ctx.moveTo(x + 8, y + 42);
          this.ctx.lineTo(x + map.tileSize - 8, y + 42);
          this.ctx.stroke();
        }
      }
    }
  }

  drawTank(tank) {
    if (!tank.alive) return;
    const isPlayer = tank.type === 'player';

    this.ctx.save();
    this.ctx.translate(tank.x, tank.y);
    this.ctx.rotate(tank.rotation);
    this.ctx.fillStyle = isPlayer ? '#49b86a' : '#c84e4e';
    this.ctx.strokeStyle = '#151816';
    this.ctx.lineWidth = 4;
    this._roundRect(-tank.height / 2, -tank.width / 2, tank.height, tank.width, 7);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.fillStyle = 'rgba(0,0,0,0.25)';
    this.ctx.fillRect(-tank.height / 2 + 4, -tank.width / 2 - 4, tank.height - 8, 7);
    this.ctx.fillRect(-tank.height / 2 + 4, tank.width / 2 - 3, tank.height - 8, 7);
    this.ctx.restore();

    this.ctx.save();
    this.ctx.translate(tank.x, tank.y);
    this.ctx.rotate(tank.turretRotation);
    this.ctx.fillStyle = isPlayer ? '#7fe09a' : '#ef7770';
    this.ctx.strokeStyle = '#111';
    this.ctx.lineWidth = 3;
    this.ctx.fillRect(0, -5, tank.height * 0.72, 10);
    this.ctx.strokeRect(0, -5, tank.height * 0.72, 10);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 14, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
    this.ctx.restore();

    this._drawHealthBar(tank);
  }

  drawBullet(bullet) {
    if (!bullet.alive) return;
    this.ctx.save();
    this.ctx.translate(bullet.x, bullet.y);
    this.ctx.rotate(bullet.angle);
    this.ctx.fillStyle = '#ffd36a';
    this.ctx.shadowColor = '#ffc145';
    this.ctx.shadowBlur = 10;
    this.ctx.fillRect(-6, -3, 13, 6);
    this.ctx.restore();
  }

  drawObstacle(obstacle) {
    if (!obstacle.alive) return;
    const rect = obstacle.getRect();
    if (obstacle.obstacleType === 'bush') {
      this.ctx.fillStyle = 'rgba(42, 105, 54, 0.7)';
      this.ctx.beginPath();
      this.ctx.arc(obstacle.x - 10, obstacle.y, obstacle.w * 0.28, 0, Math.PI * 2);
      this.ctx.arc(obstacle.x + 12, obstacle.y + 4, obstacle.w * 0.25, 0, Math.PI * 2);
      this.ctx.arc(obstacle.x + 2, obstacle.y - 12, obstacle.w * 0.23, 0, Math.PI * 2);
      this.ctx.fill();
      return;
    }

    this.ctx.fillStyle = obstacle.obstacleType === 'crate' ? '#b77a42' : '#62686a';
    this.ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    this.ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4);
    if (obstacle.obstacleType === 'crate') {
      this.ctx.beginPath();
      this.ctx.moveTo(rect.x + 8, rect.y + 8);
      this.ctx.lineTo(rect.x + rect.w - 8, rect.y + rect.h - 8);
      this.ctx.moveTo(rect.x + rect.w - 8, rect.y + 8);
      this.ctx.lineTo(rect.x + 8, rect.y + rect.h - 8);
      this.ctx.stroke();
    }
  }

  drawExplosion(x, y, radius) {
    const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, 'rgba(255,230,120,0.9)');
    gradient.addColorStop(0.5, 'rgba(245,105,48,0.45)');
    gradient.addColorStop(1, 'rgba(245,105,48,0)');
    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  debug(entities) {
    this.ctx.save();
    this.ctx.strokeStyle = '#f4ff6a';
    for (const entity of entities) {
      if (!entity.alive) continue;
      this.ctx.beginPath();
      this.ctx.arc(entity.x, entity.y, entity.radius, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    this.ctx.restore();
  }

  _drawHealthBar(tank) {
    const w = 48;
    const pct = Math.max(0, tank.hp / tank.maxHp);
    this.ctx.fillStyle = 'rgba(0,0,0,0.55)';
    this.ctx.fillRect(tank.x - w / 2, tank.y - tank.radius - 15, w, 6);
    this.ctx.fillStyle = pct > 0.45 ? '#60d36f' : '#e66151';
    this.ctx.fillRect(tank.x - w / 2, tank.y - tank.radius - 15, w * pct, 6);
  }

  _roundRect(x, y, w, h, r) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Renderer;
}
