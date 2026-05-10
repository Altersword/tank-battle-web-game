(function () {
  'use strict';

  function resizeCanvas(canvas) {
    const ratio = CONFIG.CANVAS_WIDTH / CONFIG.CANVAS_HEIGHT;
    const viewportRatio = window.innerWidth / window.innerHeight;
    let width = window.innerWidth;
    let height = window.innerHeight;

    if (viewportRatio > ratio) {
      width = Math.round(height * ratio);
    } else {
      height = Math.round(width / ratio);
    }

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.left = `${Math.round((window.innerWidth - width) / 2)}px`;
    canvas.style.top = `${Math.round((window.innerHeight - height) / 2)}px`;
  }

  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
      console.error('未找到 #gameCanvas 元素');
      return;
    }

    canvas.width = CONFIG.CANVAS_WIDTH;
    canvas.height = CONFIG.CANVAS_HEIGHT;
    resizeCanvas(canvas);
    window.addEventListener('resize', () => resizeCanvas(canvas));

    const game = new Game(canvas);
    game.start();
    window.__game = game;
  });
})();
