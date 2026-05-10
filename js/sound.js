class Sound {
  constructor() {
    this._sounds = new globalThis.Map();
    this.volume = CONFIG.SOUND.masterVolume;
    this.enabled = CONFIG.SOUND.enabled;
  }

  load(name, src) {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = this.volume;
    this._sounds.set(name, audio);
  }

  play(name) {
    if (!this.enabled) return;
    const audio = this._sounds.get(name);
    if (!audio) return;
    const instance = audio.cloneNode(true);
    instance.volume = this.volume;
    instance.play().catch(() => {});
  }

  beep(frequency = 180, duration = 0.05) {
    if (!this.enabled || !window.AudioContext && !window.webkitAudioContext) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContextClass();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = 'triangle';
    gain.gain.value = this.volume * 0.25;
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
    oscillator.onended = () => ctx.close();
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    for (const audio of this._sounds.values()) audio.volume = this.volume;
  }

  mute() { this.enabled = false; }
  unmute() { this.enabled = true; }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Sound;
}
