// Starfall Salvage — keyboard + mouse input. Arrows or A/D steer the skiff,
// the mouse steers it too, Enter starts/restarts, P pauses, M mutes.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.mouseActive = false;
    this.pressed = new Set();
    this.canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.pressed.add(event.code);
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.left = true;
      if (event.code === 'ArrowRight' || event.code === 'KeyD') this.right = true;
      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.left = false;
      if (event.code === 'ArrowRight' || event.code === 'KeyD') this.right = false;
    });
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      this.mouseX = (event.clientX - rect.left) * scale;
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      this.mouseX = (event.clientX - rect.left) * scale;
      this.mouseActive = true;
      this.pressed.add('PointerDown');
    });
    window.addEventListener('blur', () => {
      this.left = false;
      this.right = false;
    });
  }

  // One-shot key: true only on the frame the key went down.
  take(code) {
    if (this.pressed.has(code)) {
      this.pressed.delete(code);
      return true;
    }
    return false;
  }

  // Steering: -1 left, +1 right, 0 none. Mouse overrides keys when it moved.
  steer(skiffX, skiffWidth) {
    if (this.mouseActive && this.mouseX !== null) {
      const centre = skiffX + skiffWidth / 2;
      const diff = this.mouseX - centre;
      if (Math.abs(diff) < 4) return 0;
      return Math.max(-1, Math.min(1, diff / 90));
    }
    if (this.left && !this.right) return -1;
    if (this.right && !this.left) return 1;
    return 0;
  }
}
