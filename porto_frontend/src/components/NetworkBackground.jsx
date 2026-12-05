import React, { useEffect, useRef } from 'react';

/*
 * NetworkBackground — jaringan node interaktif (komponen bersama)
 * Pakai di section mana pun yang punya `position: relative`.
 * Node terhubung ke kursor/jari dan menjauh bila terlalu dekat.
 * Animasi otomatis berhenti saat section tidak terlihat (hemat baterai),
 * dan menjadi statis bila pengguna memilih "reduce motion".
 */
const NetworkBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const LINK_DIST = 150;
    const MOUSE_DIST = 210;
    const REPEL_DIST = 110;
    const COLORS = ['37,99,235', '37,99,235', '37,99,235', '244,63,94', '22,163,74'];

    const mouse = { x: -9999, y: -9999 };
    let nodes = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = false;

    const init = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(90, Math.floor((w * h) / 15000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1.3,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        if (!reduceMotion) {
          const mdx = n.x - mouse.x;
          const mdy = n.y - mouse.y;
          const md = Math.hypot(mdx, mdy);
          if (md < REPEL_DIST && md > 0.01) {
            const f = (1 - md / REPEL_DIST) * 0.6;
            n.vx += (mdx / md) * f * 0.12;
            n.vy += (mdy / md) * f * 0.12;
          }
          n.vx *= 0.985;
          n.vy *= 0.985;
          if (Math.hypot(n.vx, n.vy) < 0.12) {
            n.vx += (Math.random() - 0.5) * 0.02;
            n.vy += (Math.random() - 0.5) * 0.02;
          }
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < LINK_DIST) {
            ctx.strokeStyle = `rgba(37,99,235,${(1 - d / LINK_DIST) * 0.2})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const cd = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        let radius = n.r;
        if (cd < MOUSE_DIST) {
          const k = 1 - cd / MOUSE_DIST;
          ctx.strokeStyle = `rgba(37,99,235,${k * 0.55})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
          radius = n.r + k * 2.2;
        }

        ctx.fillStyle = `rgba(${n.c},0.55)`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      draw();
      if (running) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    init();
    draw();

    const ro = new ResizeObserver(() => {
      init();
      draw();
    });
    ro.observe(canvas.parentElement);

    // jalan hanya saat section terlihat di layar
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    });
    io.observe(canvas.parentElement);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
};

export default NetworkBackground;