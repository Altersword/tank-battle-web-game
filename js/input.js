class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this._keysDown = new Set();
    this._keysPressed = new Set();
    this._keysReleased = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, down: false };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
  }

  _normalizeKey(key) {
    return key.length === 1 ? key.toLowerCase() : key;
  }

  _onKeyDown(e) {
    const key = this._normalizeKey(e.key);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) {
      e.preventDefault();
    }
    if (!this._keysDown.has(key)) {
      this._keysPressed.add(key);
    }
    this._keysDown.add(key);
  }

  _onKeyUp(e) {
    const key = this._normalizeKey(e.key);
    this._keysDown.delete(key);
    this._keysReleased.add(key);
  }

  _onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
  }

  _onMouseDown(e) {
    this._onMouseMove(e);
    this.mouse.clicked = true;
    this.mouse.down = true;
  }

  _onMouseUp() {
    this.mouse.down = false;
  }

  isDown(key) {
    return this._keysDown.has(this._normalizeKey(key));
  }

  isPressed(key) {
    return this._keysPressed.has(this._normalizeKey(key));
  }

  endFrame() {
    this._keysPressed.clear();
    this._keysReleased.clear();
    this.mouse.clicked = false;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Input;
}
