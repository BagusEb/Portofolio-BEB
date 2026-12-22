import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/*
  Preloader — "Threads"

  A black screen filled with dozens of thin threads. The entrance runs in
  three steps:
    1. The threads start out tangled, then straighten and hum gently.
    2. A wave sweeps from left to right; the threads in its path light up and
       "weave" the word Beb. (the dot is a blue square). The letters always
       stay as threads and never turn into solid text.
    3. A small light travels along one thread as the loading indicator.

  Interaction: touch / move the cursor to pull the threads (let go and they
  spring back), click / tap to send out a ripple.

  When isLoading is false (and MIN_DURATION has passed) the curtain lifts.
  The only text on screen is "Beb.", woven directly on the canvas.
*/

/* ── Colors (RGB triplets, used inside rgba()) ── */
const WORD_COLOR = '245,244,241'; // #f5f4f1 — letters and idle threads
const DOT_COLOR = '37,99,235';    // #2563eb — the square dot

/* ── Threads ── */
const GAP_Y = { desktop: 10, mobile: 7 }; // vertical gap between threads (px); smaller = denser
const GAP_X = 14;                         // horizontal gap between points on a thread (px)

/* ── Physics ── */
const REACH = 150;       // how far the cursor pulls (px)
const STIFFNESS = 0.045; // how fast a thread returns to straight
const DAMPING = 0.9;     // friction (smaller = settles faster)
const SPREAD = 0.22;     // how strongly vibration travels to neighbouring points

/* ── Entrance timing (seconds) ── */
const WEAVE_START = 0.45; // when the weaving wave starts sweeping
const WEAVE_TIME = 1.2;   // how long the wave takes to cross the screen

/* ── Minimum display time (ms) ── */
const MIN_DURATION = 3600; // the preloader stays at least this long, even if data is ready sooner

const clamp = (n) => Math.min(Math.max(n, 0), 1);

/* Height of a thread at horizontal position x (interpolated between its two nearest points) */
const yAt = (y, x) => {
  const p = x / GAP_X;
  const i = Math.min(Math.floor(p), y.length - 1);
  const j = Math.min(i + 1, y.length - 1);
  return y[i] + (y[j] - y[i]) * (p - i);
};

/* Word layout: "Beb" comes from the font, while the dot is drawn as a square
   so its shape never depends on which font has loaded */
const layoutWord = (c, size, cx, cy) => {
  const font = `800 ${size}px Sora, system-ui, sans-serif`;
  c.font = font;
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';

  const bebWidth = c.measureText('Beb').width;
  const capHeight = c.measureText('B').actualBoundingBoxAscent || size * 0.7;
  const side = size * 0.16; // side length of the square dot
  const gap = size * 0.06;  // space between the last "b" and the dot
  const x0 = cx - (bebWidth + gap + side) / 2;

  return { size, font, x0, baseline: cy + capHeight / 2, dotX: x0 + bebWidth + gap, side };
};

/* Draws the word onto the hidden scan canvas, which tells each thread
   which parts of it belong to a letter */
const drawWord = (c, word, bebStyle, dotStyle) => {
  c.font = word.font;
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.fillStyle = bebStyle;
  c.fillText('Beb', word.x0, word.baseline);
  c.fillStyle = dotStyle;
  c.fillRect(word.dotX, word.baseline - word.side, word.side, word.side);
};

const Threads = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();

    let w = 0;
    let h = 0;
    let raf = 0;
    let rows = [];
    let loaderRow = -1; // the thread the loading light travels along
    let word = null;
    let gapY = 10;
    const pointer = { x: -9999, y: -9999, active: 0 };

    /* ── Rebuild the canvas, the threads and the letter paths ── */
    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      gapY = w < 640 ? GAP_Y.mobile : GAP_Y.desktop;

      // word size: about 70% of the screen width, capped at 520px
      const size = Math.min(w * 0.7, 520) / 2.2;

      // draw the word once on a hidden canvas, then scan it to find
      // which part of each thread forms a letter
      const mask = document.createElement('canvas');
      mask.width = Math.round(w);
      mask.height = Math.round(h);
      const mctx = mask.getContext('2d', { willReadFrequently: true });
      word = layoutWord(mctx, size, w / 2, h / 2);
      drawWord(mctx, word, '#fff', '#fff');
      const px = mctx.getImageData(0, 0, mask.width, mask.height).data;

      const count = Math.ceil(h / gapY) + 1;
      const cols = Math.ceil(w / GAP_X) + 1;
      const tangled = !reduce && performance.now() - t0 < 800; // only tangled at the very start

      rows = Array.from({ length: count }, (_, r) => {
        const base = r * gapY;
        const py = Math.min(Math.round(base), mask.height - 1);

        // [x0, x1] stretches of this thread that belong to a letter
        const runs = [];
        let start = -1;
        for (let x = 0; x < mask.width; x += 2) {
          const on = px[(py * mask.width + x) * 4 + 3] > 128;
          if (on && start < 0) start = x;
          if (!on && start >= 0) {
            runs.push([start, x]);
            start = -1;
          }
        }
        if (start >= 0) runs.push([start, mask.width]);

        const y = new Float32Array(cols);
        if (tangled) {
          for (let i = 0; i < cols; i++) {
            y[i] = Math.sin(i * 0.4 + r * 1.7) * 46 + (Math.random() - 0.5) * 26;
          }
        }
        return { base, phase: r * 0.45, runs, y, v: new Float32Array(cols) };
      });

      // loading thread: the first one below the word
      loaderRow = rows.findIndex((row) => row.base > word.baseline + word.size * 0.3);
    };

    /* ── One animation frame ── */
    const frame = (t) => {
      if (!word) {
        raf = requestAnimationFrame(frame);
        return;
      }

      const time = (t - t0) / 1000;
      const weave = reduce ? 1 : clamp((time - WEAVE_START) / WEAVE_TIME);
      const front = weave * (w + 120) - 60; // x position of the weaving wave front (px)

      ctx.clearRect(0, 0, w, h);
      pointer.active += ((pointer.x > -9000 ? 1 : 0) - pointer.active) * 0.08;

      rows.forEach((row, r) => {
        const { y, v, base } = row;
        const n = y.length;

        // weaving wave: a small "pluck" at the points the front is passing
        if (!reduce && weave > 0 && weave < 1) {
          const c = Math.round(front / GAP_X);
          for (let k = -2; k <= 2; k++) {
            const i = c + k;
            if (i >= 0 && i < n) v[i] += Math.sin(r * 0.9);
          }
        }

        // physics: idle hum + cursor pull + springs to neighbouring points
        for (let i = 0; i < n; i++) {
          const x = i * GAP_X;
          const idle = reduce
            ? 0
            : Math.sin(x * 0.012 + time * 0.9 + row.phase) * 5 +
              Math.sin(x * 0.005 - time * 0.5 + r * 0.2) * 4;
          let target = idle;

          const dx = x - pointer.x;
          const dy = base - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < REACH * REACH * 4) {
            const f = Math.exp(-d2 / (REACH * REACH)) * pointer.active;
            target += (pointer.y - base) * f * 0.85;
          }

          const left = i > 0 ? y[i - 1] : y[i];
          const right = i < n - 1 ? y[i + 1] : y[i];
          v[i] += (target - y[i]) * STIFFNESS + (left + right - 2 * y[i]) * SPREAD;
          v[i] *= DAMPING;
        }
        for (let i = 0; i < n; i++) y[i] += v[i];

        // base thread: the more it bends, the brighter it gets
        let bend = 0;
        for (let i = 0; i < n; i += 4) bend += Math.abs(y[i]);
        const glow = Math.min(bend / (n / 4) / 28, 1);
        ctx.strokeStyle = `rgba(${WORD_COLOR},${0.07 + glow * 0.4})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, base + y[0]);
        for (let i = 1; i < n - 1; i++) {
          const mx = (i * GAP_X + (i + 1) * GAP_X) / 2;
          const my = base + (y[i] + y[i + 1]) / 2;
          ctx.quadraticCurveTo(i * GAP_X, base + y[i], mx, my);
        }
        ctx.lineTo((n - 1) * GAP_X, base + y[n - 1]);
        ctx.stroke();

        // weaving threads: brighter and thicker, drawn only up to the wave front
        // (letters in light color, the square dot in blue)
        if (weave > 0 && row.runs.length > 0) {
          ctx.lineWidth = Math.max(1.6, gapY * 0.2);
          [false, true].forEach((isDot) => {
            ctx.strokeStyle = isDot ? `rgba(${DOT_COLOR},1)` : `rgba(${WORD_COLOR},0.95)`;
            ctx.beginPath();
            row.runs.forEach(([x0, x1]) => {
              // this pass draws either the letters or the dot, never both
              if ((x0 >= word.dotX - 2) !== isDot || x0 > front) return;
              const end = Math.min(x1, front);
              for (let x = x0; x <= end; x += 3) {
                const py = base + yAt(y, x);
                if (x === x0) ctx.moveTo(x, py);
                else ctx.lineTo(x, py);
              }
            });
            ctx.stroke();
          });
        }
      });

      // loading indicator: a small light travelling along one thread below the word
      if (!reduce && weave >= 1 && loaderRow >= 0) {
        const row = rows[loaderRow];
        const len = Math.min(w * 0.22, 160);
        const pos = ((time * 0.55) % 1.35) * (w + len) - len;
        ctx.lineWidth = 2;
        for (let x = Math.max(pos, 0); x < Math.min(pos + len, w); x += 4) {
          const k = (x - pos) / len;
          ctx.strokeStyle = `rgba(${WORD_COLOR},${Math.sin(k * Math.PI) * 0.9})`;
          ctx.beginPath();
          ctx.moveTo(x, row.base + yAt(row.y, x));
          ctx.lineTo(x + 4, row.base + yAt(row.y, Math.min(x + 4, w)));
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(frame);
    };

    /* ── Interaction ── */
    const move = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const leave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const press = (e) => {
      move(e);
      // ripple spreading out from the touch point
      rows.forEach((row) => {
        for (let i = 0; i < row.v.length; i++) {
          const dx = i * GAP_X - pointer.x;
          const dy = row.base - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 260) row.v[i] += (dy >= 0 ? 1 : -1) * (1 - d / 260) * 14;
        }
      });
    };
    const up = (e) => {
      if (e.pointerType !== 'mouse') leave();
    };

    /* ── Start ── */
    build();
    // rebuild once the Sora font is ready so the letter shapes are accurate
    document.fonts?.load('800 100px Sora').then(build).catch(() => {});
    raf = requestAnimationFrame(frame);

    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
};

const Preloader = ({ isLoading }) => {
  // stay visible until MIN_DURATION has passed, then follow isLoading
  const [minDone, setMinDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinDone(true), MIN_DURATION);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {(isLoading || !minDone) && (
        <motion.div
          key="preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: '-100%',
            opacity: 0,
            transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] }, // the curtain lifts
          }}
          role="status"
          aria-label="Loading Beb."
          style={{ touchAction: 'none' }}
          className="fixed inset-0 z-[99999] overflow-hidden bg-[#0a0a0a]"
        >
          <Threads />

          {/* Vignette: threads fade out towards the edges */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at center, transparent 35%, #0a0a0a 95%)' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;