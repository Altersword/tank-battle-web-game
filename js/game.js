class Game {
  static STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAMEOVER: 'gameover',
  };

  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = Game.STATE.MENU;
    this.frame = 0;
    this.lastTime = 0;
    this.deltaTime = 0;
    this.input = null;
    this.sound = null;
    this.physics = null;
    this.renderer = null;
    this.camera = null;
    this.map = null;
    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.obstacles = [];
    this.explosions = [];
    this.hud = null;
    this.minimap = null;
    this.menu = null;
    this._initialized = false;
  }

  init() {
    this.input = this.input || new Input(this.canvas);
    this.sound = this.sound || new Sound();
    this.physics = new Physics();
    this.renderer = new Renderer(this.ctx);
    this.camera = new Camera(this.canvas);
    this.map = new Map();
    this.camera.setBounds(this.map.width, this.map.height);

    this._spawnWorld();

    this.hud = new HUD(document.getElementById('hud'), this.player);
    this.minimap = new Minimap(document.getElementById('minimap'), this.map, this.player, this.enemies);
    this.menu = this.menu || new Menu(document.getElementById('menu'), this);
    this.menu.show('main');
    this._initialized = true;
  }

  start() {
    this.init();
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loop(timestamp) {
    this.deltaTime = Math.min(0.033, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;
    this.frame++;

    this._update(this.deltaTime);
    this._render();
    this.input.endFrame();

    requestAnimationFrame((t) => this._loop(t));
  }

  _update(dt) {
    if (this.input.isPressed('Escape')) {
      if (this.state === Game.STATE.PLAYING) {
        this.pause();
        this.menu.show('pause');
      } else if (this.state === Game.STATE.PAUSED) {
        this.resume();
        this.menu.hide();
      }
    }

    if (this.state !== Game.STATE.PLAYING) return;

    const before = { x: this.player.x, y: this.player.y };
    const playerBullet = this.player.update(dt, this.input, this.camera);
    this._keepEntityInWorld(this.player, before);
    this.physics.resolveCollision(this.player, this.obstacles);
    if (playerBullet) this.addBullet(playerBullet);

    for (const enemy of this.enemies) {
      const prev = { x: enemy.x, y: enemy.y };
      const bullet = enemy.update(dt, this.player, this.obstacles, this.map);
      this._keepEntityInWorld(enemy, prev);
      this.physics.resolveCollision(enemy, this.obstacles);
      if (bullet) this.addBullet(bullet);
    }

    for (const bullet of this.bullets) {
      bullet.update(dt);
      if (bullet.x < 0 || bullet.y < 0 || bullet.x > this.map.width || bullet.y > this.map.height) {
        bullet.destroy();
      }
    }

    for (const hit of this.physics.bulletHits(this.bullets, this.obstacles, [this.player, ...this.enemies])) {
      if (!hit.bullet.alive) continue;
      hit.bullet.onHit(hit.target);
      this.explosions.push({ x: hit.bullet.x, y: hit.bullet.y, age: 0, radius: 34 });
      this.sound.beep(hit.target.type === 'enemy' ? 120 : 220, 0.035);
    }

    for (const explosion of this.explosions) explosion.age += dt;
    this.explosions = this.explosions.filter((e) => e.age < 0.28);
    this.bullets = this.bullets.filter((b) => b.alive);
    this.obstacles = this.obstacles.filter((o) => o.alive);
    this.enemies = this.enemies.filter((e) => e.alive);

    this.camera.update(dt);
    this.hud.update(dt);
    this.minimap.update(dt);

    if (!this.player.alive) this._finish(false);
    if (this.enemies.length === 0) this._finish(true);
  }

  _render() {
    this.renderer.clear();
    this.renderer.applyCamera(this.camera);
    this.renderer.drawMap(this.map);
    for (const obstacle of this.obstacles) this.renderer.drawObstacle(obstacle);
    for (const bullet of this.bullets) this.renderer.drawBullet(bullet);
    for (const enemy of this.enemies) this.renderer.drawTank(enemy);
    this.renderer.drawTank(this.player);
    for (const explosion of this.explosions) {
      const pct = 1 - explosion.age / 0.28;
      this.renderer.drawExplosion(explosion.x, explosion.y, explosion.radius * pct);
    }
    if (CONFIG.DEBUG) this.renderer.debug([this.player, ...this.enemies, ...this.bullets]);
    this.renderer.restoreCamera();
  }

  pause() {
    if (this.state === Game.STATE.PLAYING) this.state = Game.STATE.PAUSED;
  }

  resume() {
    if (this.state === Game.STATE.PAUSED) this.state = Game.STATE.PLAYING;
  }

  restart() {
    this._spawnWorld();
    this.hud = new HUD(document.getElementById('hud'), this.player);
    this.minimap = new Minimap(document.getElementById('minimap'), this.map, this.player, this.enemies);
    this.state = Game.STATE.PLAYING;
  }

  addBullet(bullet) {
    this.bullets.push(bullet);
    this.sound.beep(bullet.owner.type === 'player' ? 320 : 210, 0.03);
  }

  removeEntity(entity) {
    entity.destroy();
  }

  _spawnWorld() {
    this.bullets = [];
    this.explosions = [];
    this.obstacles = [];

    for (let row = 0; row < this.map.rows; row++) {
      for (let col = 0; col < this.map.cols; col++) {
        const tile = this.map.getTile(col, row);
        if (tile === Map.TILE.EMPTY || tile === Map.TILE.WATER) continue;
        const pos = this.map.tileToWorld(col, row);
        const type = tile === Map.TILE.BUSH ? 'bush' : tile === Map.TILE.BRICK ? 'crate' : 'wall';
        this.obstacles.push(new Obstacle(pos.x, pos.y, type, this.map.tileSize, this.map.tileSize));
      }
    }

    const playerPos = this.map.tileToWorld(this.map.spawns.player[0], this.map.spawns.player[1]);
    this.player = new Player(playerPos.x, playerPos.y);
    this.player.turretRotation = this.player.rotation;

    this.enemies = this.map.spawns.enemies.map(([col, row]) => {
      const pos = this.map.tileToWorld(col, row);
      const enemy = new Enemy(pos.x, pos.y);
      enemy.rotation = Math.PI;
      enemy.turretRotation = Math.PI;
      return enemy;
    });

    this.camera.follow(this.player);
  }

  _keepEntityInWorld(entity, previous) {
    if (!this.map.isWalkable(entity.x, entity.y)) {
      entity.x = previous.x;
      entity.y = previous.y;
    }
    entity.x = Math.max(entity.radius, Math.min(this.map.width - entity.radius, entity.x));
    entity.y = Math.max(entity.radius, Math.min(this.map.height - entity.radius, entity.y));
  }

  _finish(win) {
    this.state = Game.STATE.GAMEOVER;
    this.menu.show('gameover', { win, score: this.player.score, kills: this.player.kills });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Game;
}
