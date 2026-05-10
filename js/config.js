const CONFIG = {
  CANVAS_WIDTH: 1200,
  CANVAS_HEIGHT: 800,

  FRICTION: 0.92,

  PLAYER: {
    speed: 210,
    rotationSpeed: 3.2,
    maxHp: 100,
    size: 26,
    fireCooldown: 0.32,
  },

  ENEMY: {
    speed: 125,
    rotationSpeed: 2.1,
    maxHp: 80,
    size: 25,
    fireCooldown: 0.9,
    detectionRange: 520,
    attackRange: 430,
  },

  BULLET: {
    speed: 520,
    size: 5,
    damage: 25,
    lifetime: 1.8,
  },

  MAP: {
    tileSize: 64,
    cols: 30,
    rows: 20,
  },

  SOUND: {
    masterVolume: 0.35,
    enabled: true,
  },

  DEBUG: false,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
