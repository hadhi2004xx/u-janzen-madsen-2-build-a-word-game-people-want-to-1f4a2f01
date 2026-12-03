// input.js — keyboard + mouse input, translated into game intents.
// The game owns what each intent does; this file only normalises events
// and tracks which screen regions are clickable buttons.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.handlers = {};
    this.buttons = []; // {x,y,w,h,id} in canvas pixels, rebuilt each frame
    this.mouse = { x: 0, y: 0 };
    this._onKey = (e) => this._key(e);
    this._onMouse = (e) => this._mouse(e);
    this._onMove = (e) => this._move(e);
    // Touch taps behave like mouse clicks (buttons + mode select).
    this._onTouch = (e) => {
      if (e.touches.length === 1) {
        e.preventDefault();
        this._mouse(e.touches[0]);
      }
    };
    window.addEventListener('keydown', this._onKey);
    canvas.addEventListener('mousedown', this._onMouse);
    canvas.addEventListener('mousemove', this._onMove);
    canvas.addEventListener('touchstart', this._onTouch, { passive: false });
  }

  on(name, fn) { this.handlers[name] = fn; }
  emit(name, arg) { const fn = this.handlers[name]; if (fn) fn(arg); }

  _key(e) {
    // Ignore keys with modifiers (browser shortcuts stay usable).
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    // Tab is the hint key: it is not a letter, so it can never collide
    // with typing. H/P/R/M are NOT command keys during play: they are
    // letters, and a word game that cannot type FIRE or WORD is broken.
    // P/R/M act only on the paused / game-over screens, routed by main.js.
    if (k === 'Tab') { e.preventDefault(); this.emit('hint'); return; }
    if (k === 'Enter') { e.preventDefault(); this.emit('submit'); return; }
    if (k === 'Backspace') { e.preventDefault(); this.emit('backspace'); return; }
    if (k === 'Escape') { e.preventDefault(); this.emit('escape'); return; }
    if (k === ' ' || k === 'Spacebar') { e.preventDefault(); this.emit('space'); return; }
    if (/^[a-zA-Z]$/.test(k)) {
      e.preventDefault();
      this.emit('letter', k.toUpperCase());
      return;
    }
    if (k === '1' || k === '2' || k === '3') { this.emit('mode', Number(k)); }
  }

  _toCanvas(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (this.canvas.width / r.width),
      y: (e.clientY - r.top) * (this.canvas.height / r.height),
    };
  }

  _mouse(e) {
    const p = this._toCanvas(e);
    for (const b of this.buttons) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        this.emit('button', b.id);
        return;
      }
    }
    this.emit('click', p);
  }

  _move(e) { this.mouse = this._toCanvas(e); }

  setButtons(list) { this.buttons = list; }

  hover(x, y, w, h) {
    return this.mouse.x >= x && this.mouse.x <= x + w &&
      this.mouse.y >= y && this.mouse.y <= y + h;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKey);
    this.canvas.removeEventListener('mousedown', this._onMouse);
    this.canvas.removeEventListener('mousemove', this._onMove);
    this.canvas.removeEventListener('touchstart', this._onTouch);
  }
}
