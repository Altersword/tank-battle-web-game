class Menu {
  constructor(container, game) {
    this.container = container;
    this.game = game;
    this.container.innerHTML = `
      <section class="menu-screen" data-screen="main">
        <h1>坦克世界</h1>
        <p>WASD / 方向键移动，鼠标瞄准，点击或空格开火。</p>
        <button data-action="start">开始游戏</button>
      </section>
      <section class="menu-screen" data-screen="pause">
        <h2>暂停</h2>
        <button data-action="resume">继续</button>
        <button data-action="restart">重新开始</button>
      </section>
      <section class="menu-screen" data-screen="gameover">
        <h2 data-role="title">战斗结束</h2>
        <p data-role="stats"></p>
        <button data-action="restart">再来一局</button>
      </section>
    `;

    this.container.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      if (action === 'start') this._onStart();
      if (action === 'resume') this._onResume();
      if (action === 'restart') this._onRestart();
    });

    this.show('main');
  }

  show(screen, data = {}) {
    this.container.style.display = 'grid';
    for (const el of this.container.querySelectorAll('.menu-screen')) {
      el.hidden = el.dataset.screen !== screen;
    }
    if (screen === 'gameover') {
      this.container.querySelector('[data-role="title"]').textContent = data.win ? '胜利' : '失败';
      this.container.querySelector('[data-role="stats"]').textContent =
        `得分 ${data.score || 0} / 击毁 ${data.kills || 0}`;
    }
  }

  hide() {
    this.container.style.display = 'none';
  }

  _onStart() {
    this.hide();
    this.game.state = Game.STATE.PLAYING;
  }

  _onResume() {
    this.hide();
    this.game.resume();
  }

  _onRestart() {
    this.hide();
    this.game.restart();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Menu;
}
