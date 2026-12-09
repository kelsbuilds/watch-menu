// Calm touch games for the Show Menu: Bubbles, Letters (tracing) and Paint.
// Each game draws on one full-screen <canvas> and returns { stop(), next? }.
(() => {
  // ---------- Soft sounds ----------
  // iPads have no vibration motor, so "feedback" here is gentle sound + visuals.
  const Sound = {
    enabled: true,
    ctx: null,
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    tone(freq, dur = 0.4, vol = 0.06) {
      if (!this.enabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    },
    say(text) {
      if (!this.enabled || !window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.8;
      u.volume = 0.8;
      speechSynthesis.speak(u);
    },
  };

  // Notes that always sound nice together (C major pentatonic).
  const NOTES = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3];
  const note = () => NOTES[Math.floor(Math.random() * NOTES.length)];
  const PALETTE = ['#c98a7a', '#8fae8b', '#8a9ec4', '#d4b483', '#a891b8', '#7fb0ad'];
  const BG = '#3a3d42';

  function setupCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return { ctx, w, h };
  }
  function pos(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // ---------- Bubbles: tap a bubble to pop it, tap anywhere else to blow one ----------
  function bubbles(canvas, signal) {
    const { ctx, w, h } = setupCanvas(canvas);
    const list = [];
    const pops = [];
    let last = performance.now();
    let spawnTimer = 0;
    let raf;

    function add(x, y) {
      if (list.length >= 12) list.shift();
      list.push({
        x, y, dx: x,
        r: Math.min(w, h) * (0.07 + Math.random() * 0.05),
        c: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        vy: 15 + Math.random() * 15,
        ph: Math.random() * 6.28,
        born: performance.now(),
      });
    }
    for (let i = 0; i < 4; i++) add(w * (0.15 + Math.random() * 0.7), h * (0.35 + Math.random() * 0.5));

    canvas.addEventListener('pointerdown', (e) => {
      const p = pos(canvas, e);
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        // Generous hit area: small fingers miss a lot.
        if (Math.hypot(p.x - b.dx, p.y - b.y) < b.r * 1.35) {
          list.splice(i, 1);
          pops.push({ x: b.dx, y: b.y, r: b.r, c: b.c, t: 0 });
          Sound.tone(note() * 2, 0.35);
          return;
        }
      }
      add(p.x, p.y);
      Sound.tone(note(), 0.5, 0.035);
    }, { signal });

    function frame() {
      const now = performance.now();
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      spawnTimer += dt;
      if (spawnTimer > 2.5 && list.length < 5) {
        spawnTimer = 0;
        add(w * (0.1 + Math.random() * 0.8), h + 60);
      }
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        b.y -= b.vy * dt;
        b.ph += dt * 0.8;
        b.dx = b.x + Math.sin(b.ph) * 12;
        if (b.y < -b.r * 2) { list.splice(i, 1); continue; }
        // Clamp to 0–1: a negative size would make the drawing call throw and stop the game.
        const grow = Math.max(0.05, Math.min(1, (now - b.born) / 400));
        const r = b.r * grow;
        ctx.beginPath();
        ctx.arc(b.dx, b.y, r, 0, Math.PI * 2);
        ctx.fillStyle = b.c + 'aa';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255,255,255,.3)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.dx - r * 0.35, b.y - r * 0.35, r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fill();
      }
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.t += dt;
        if (p.t > 0.5) { pops.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + p.t * 1.2), 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = `rgba(255,255,255,${0.45 * (1 - p.t / 0.5)})`;
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { stop() { cancelAnimationFrame(raf); } };
  }

  // ---------- Paint: finger painting that slowly fades away ----------
  function paint(canvas, signal) {
    const { ctx, w, h } = setupCanvas(canvas);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    const fingers = new Map();
    let colorIdx = 0;
    const width = Math.min(w, h) * 0.045;

    canvas.addEventListener('pointerdown', (e) => {
      const p = pos(canvas, e);
      const c = PALETTE[colorIdx++ % PALETTE.length];
      fingers.set(e.pointerId, { ...p, c });
      ctx.beginPath();
      ctx.arc(p.x, p.y, width / 2, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
      Sound.tone(note(), 0.6, 0.03);
    }, { signal });
    canvas.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      const p = pos(canvas, e);
      ctx.strokeStyle = f.c;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      f.x = p.x;
      f.y = p.y;
    }, { signal });
    const end = (e) => fingers.delete(e.pointerId);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => canvas.addEventListener(ev, end, { signal }));

    // Gently fade old paint so the screen never fills up completely.
    const fader = setInterval(() => {
      ctx.fillStyle = 'rgba(58,61,66,0.06)';
      ctx.fillRect(0, 0, w, h);
    }, 250);
    return { stop() { clearInterval(fader); } };
  }

  // ---------- Letters: trace a big letter with your finger ----------
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  let letterIdx = 0; // remembered while the menu is open

  function letters(canvas, signal) {
    const { ctx, w, h } = setupCanvas(canvas);
    const CELL = 10;
    const fingers = new Map();
    let target, covered, size, font, brush, done, timer, raf;

    function center() { return { x: w / 2, y: h / 2 + size * 0.04 }; }

    function setup() {
      done = false;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      const L = LETTERS[letterIdx];
      size = Math.min(h * 0.72, w * 0.62);
      font = `800 ${size}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
      brush = size * 0.075;
      const c = center();

      // Work out which spots on screen are "inside" the letter.
      const m = document.createElement('canvas');
      m.width = Math.ceil(w);
      m.height = Math.ceil(h);
      const mc = m.getContext('2d');
      mc.font = font;
      mc.textAlign = 'center';
      mc.textBaseline = 'middle';
      mc.fillText(L, c.x, c.y);
      const data = mc.getImageData(0, 0, m.width, m.height).data;
      target = new Set();
      for (let y = 0; y < m.height; y += CELL) {
        for (let x = 0; x < m.width; x += CELL) {
          if (data[(y * m.width + x) * 4 + 3] > 128) target.add(`${x / CELL},${y / CELL}`);
        }
      }
      covered = new Set();

      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Dashed outline first, then a solid fill on top. The fill hides the
      // font's internal seams, so only the outer edge of the letter shows.
      ctx.setLineDash([size * 0.025, size * 0.03]);
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.strokeText(L, c.x, c.y);
      ctx.setLineDash([]);
      ctx.fillStyle = '#4b4e54';
      ctx.fillText(L, c.x, c.y);
      Sound.say(L);
    }

    function mark(x, y) {
      const r = brush;
      for (let gx = Math.ceil((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++) {
        for (let gy = Math.ceil((y - r) / CELL); gy <= Math.floor((y + r) / CELL); gy++) {
          const k = `${gx},${gy}`;
          if (target.has(k) && Math.hypot(gx * CELL - x, gy * CELL - y) <= r) covered.add(k);
        }
      }
    }

    function stroke(from, to, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = brush * 2;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (CELL / 2)));
      for (let i = 0; i <= steps; i++) {
        mark(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps);
      }
      // A 3-year-old won't trace perfectly: 60% of the letter counts as done.
      if (!done && target.size && covered.size / target.size >= 0.6) celebrate();
    }

    function celebrate() {
      done = true;
      const L = LETTERS[letterIdx];
      const color = PALETTE[letterIdx % PALETTE.length];
      const c = center();
      [0, 120, 240].forEach((d, i) => setTimeout(() => Sound.tone([392, 493.9, 587.3][i], 0.7, 0.05), d));
      setTimeout(() => Sound.say(L), 400);
      const start = performance.now();
      (function fill(now) {
        const t = Math.min(1, (now - start) / 700);
        ctx.globalAlpha = 0.12;
        ctx.font = font;
        ctx.fillStyle = color;
        ctx.fillText(L, c.x, c.y);
        ctx.globalAlpha = 1;
        if (t < 1) raf = requestAnimationFrame(fill);
      })(start);
      timer = setTimeout(() => { letterIdx = (letterIdx + 1) % LETTERS.length; setup(); }, 2600);
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (done) return;
      const p = pos(canvas, e);
      const f = { ...p, c: PALETTE[letterIdx % PALETTE.length] };
      fingers.set(e.pointerId, f);
      stroke(p, p, f.c);
    }, { signal });
    canvas.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (!f || done) return;
      const p = pos(canvas, e);
      stroke(f, p, f.c);
      f.x = p.x;
      f.y = p.y;
    }, { signal });
    const end = (e) => fingers.delete(e.pointerId);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => canvas.addEventListener(ev, end, { signal }));

    setup();
    return {
      stop() { clearTimeout(timer); cancelAnimationFrame(raf); if (window.speechSynthesis) speechSynthesis.cancel(); },
      next() { letterIdx = (letterIdx + 1) % LETTERS.length; setup(); },
      // For testing: how much of the letter is traced (0–1).
      progress() { return target.size ? covered.size / target.size : 0; },
    };
  }

  const GAMES = { bubbles, paint, letters };
  let running = null;
  let abort = null;

  window.Games = {
    Sound,
    start(name, canvas) {
      this.stop();
      abort = new AbortController();
      running = GAMES[name](canvas, abort.signal);
      this.current = running;
      return running;
    },
    stop() {
      if (running) running.stop();
      if (abort) abort.abort();
      running = null;
      abort = null;
    },
  };
})();
