class Player extends Tank {
  constructor(x, y) {
    super(x, y, CONFIG.PLAYER);
    this.type = 'player';
    this.score = 0;
    this.kills = 0;
  }

  update(dt, input, camera) {
    super.update(dt);

    if (input.isDown('w') || input.isDown('ArrowUp')) this.move('forward', dt);
    if (input.isDown('s') || input.isDown('ArrowDown')) this.move('backward', dt);
    if (input.isDown('a') || input.isDown('ArrowLeft')) this.rotateBody('left', dt);
    if (input.isDown('d') || input.isDown('ArrowRight')) this.rotateBody('right', dt);

    const target = camera ? camera.screenToWorld(input.mouse.x, input.mouse.y) : { wx: input.mouse.x, wy: input.mouse.y };
    this.rotateTurret(Math.atan2(target.wy - this.y, target.wx - this.x), dt);

    if (input.mouse.clicked || input.isPressed(' ')) {
      return this.fire();
    }
    return null;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Player;
}
