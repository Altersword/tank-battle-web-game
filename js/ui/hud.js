class HUD {
  constructor(container, player) {
    this.container = container;
    this.player = player;
    this.elapsed = 0;

    this.container.innerHTML = `
      <div class="hud-panel">
        <div class="hud-label">HP</div>
        <div class="hud-health"><div class="hud-health-bar"></div></div>
        <div class="hud-stat" data-role="hp"></div>
        <div class="hud-stat" data-role="score"></div>
        <div class="hud-stat" data-role="kills"></div>
        <div class="hud-cooldown"><div></div></div>
      </div>
    `;
    this.healthBar = this.container.querySelector('.hud-health-bar');
    this.hpText = this.container.querySelector('[data-role="hp"]');
    this.scoreText = this.container.querySelector('[data-role="score"]');
    this.killsText = this.container.querySelector('[data-role="kills"]');
    this.cooldown = this.container.querySelector('.hud-cooldown div');
  }

  update(dt) {
    this.elapsed += dt;
    const hpPct = Math.max(0, this.player.hp / this.player.maxHp);
    const cdPct = 1 - Math.min(1, this.player._cooldownTimer / this.player.fireCooldown);
    this.healthBar.style.width = `${hpPct * 100}%`;
    this.hpText.textContent = `${Math.ceil(this.player.hp)} / ${this.player.maxHp}`;
    this.scoreText.textContent = `得分 ${this.player.score}`;
    this.killsText.textContent = `击毁 ${this.player.kills}`;
    this.cooldown.style.width = `${cdPct * 100}%`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = HUD;
}
