import React, { useEffect, useRef } from 'react';

/*
 * SiteBackground — satu background untuk SEMUA page.
 * Pasang sekali saja di App.jsx.
 * Jaringan node ala IoT, diam di layar saat halaman di-scroll. Tidak butuh file CSS.
 */

const LINK_DIST = 150;
const MOUSE_DIST = 210;
const REPEL_DIST = 110;
const COLORS = ['37,99,235', '37,99,235', '37,99,235', '244,63,94', '22,163,74'];

const SiteBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const mouse = { x: -9999, y: -9999 };
    let nodes = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let lastScroll = window.scrollY;
    let pulses = []; // titik data yang berjalan antar node
    let ripples = []; // gelombang sinyal saat klik / sentuh

    const createNode = () => withDepth({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      z: 0, // kedalaman: 0.25 (jauh) sampai 1 (dekat)
      r: 0,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    });

    const withDepth = (n) => {
      n.z = 0.25 + Math.random() * 0.75;
      n.r = 0.8 + n.z * 2.6;
      return n;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const widthChanged = rect.width !== w;
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Node hanya dibuat ulang bila lebar berubah, supaya tidak "loncat"
      // saat address bar di HP muncul / hilang.
      if (widthChanged) {
        const count = Math.min(90, Math.floor((w * h) / 15000));
        nodes = Array.from({ length: count }, createNode);
        pulses = [];
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // parallax: node ikut scroll, makin dekat makin cepat
      const scrolled = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (scrolled && !reduceMotion) {
        nodes.forEach((n) => {
          n.y = (((n.y - scrolled * n.z * 0.7) % h) + h) % h;
        });
        ripples.forEach((r) => { r.y -= scrolled; });
        pulses = []; // node bisa pindah ke sisi seberang
      }

      // cahaya lembut mengikuti kursor
      if (mouse.x > -9999) {
        const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 240);
        glow.addColorStop(0, 'rgba(37,99,235,0.14)');
        glow.addColorStop(1, 'rgba(37,99,235,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(mouse.x - 240, mouse.y - 240, 480, 480);
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        if (!reduceMotion) {
          // menjauh dari kursor bila terlalu dekat
          const mdx = n.x - mouse.x;
          const mdy = n.y - mouse.y;
          const md = Math.hypot(mdx, mdy);
          if (md < REPEL_DIST && md > 0.01) {
            const f = (1 - md / REPEL_DIST) * 0.6;
            n.vx += (mdx / md) * f * 0.12;
            n.vy += (mdy / md) * f * 0.12;
          }
          // redam kecepatan agar tidak liar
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
          n.x = Math.max(0, Math.min(w, n.x));
          n.y = Math.max(0, Math.min(h, n.y));
        }

        // garis antar node
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < LINK_DIST) {
            ctx.strokeStyle = `rgba(37,99,235,${(1 - d / LINK_DIST) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        // garis ke kursor
        const cd = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        let radius = n.r;
        if (cd < MOUSE_DIST) {
          const k = 1 - cd / MOUSE_DIST;
          ctx.strokeStyle = `rgba(37,99,235,${k * 0.7})`;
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

      if (!reduceMotion) {
        // pulsa data baru antara dua node yang berdekatan
        if (nodes.length > 1 && pulses.length < 14 && Math.random() < 0.08) {
          const a = nodes[Math.floor(Math.random() * nodes.length)];
          const near = nodes.filter((m) => m !== a && Math.hypot(a.x - m.x, a.y - m.y) < LINK_DIST);
          if (near.length) {
            pulses.push({ a, b: near[Math.floor(Math.random() * near.length)], t: 0 });
          }
        }

        pulses = pulses.filter((p) => p.t < 1);
        pulses.forEach((p) => {
          p.t += 0.018;
          const t = Math.min(p.t, 1);
          ctx.fillStyle = `rgba(37,99,235,${Math.sin(t * Math.PI) * 0.9})`;
          ctx.beginPath();
          ctx.arc(p.a.x + (p.b.x - p.a.x) * t, p.a.y + (p.b.y - p.a.y) * t, 2.4, 0, Math.PI * 2);
          ctx.fill();
        });

        ripples = ripples.filter((r) => r.life > 0);
        ripples.forEach((r) => {
          r.radius += 4;
          ctx.strokeStyle = `rgba(37,99,235,${r.life * 0.4})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
          r.life -= 0.018;
        });

        raf = requestAnimationFrame(draw);
      }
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
    const onDown = (e) => {
      onMove(e);
      if (reduceMotion) return;
      ripples.push({ x: mouse.x, y: mouse.y, radius: 6, life: 1 });
      // dorong node di sekitar titik klik
      nodes.forEach((n) => {
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 200 && d > 0.01) {
          n.vx += (dx / d) * (1 - d / 200) * 2.5;
          n.vy += (dy / d) * (1 - d / 200) * 2.5;
        }
      });
    };
    const onUp = (e) => {
      if (e.pointerType === 'touch') onLeave();
    };
    // di HP, pointer event berhenti saat scroll, jadi posisi jari diikuti lewat touch event
    const onTouchMove = (e) => onMove(e.touches[0]);

    const onResize = () => {
      resize();
      if (reduceMotion) draw();
    };

    resize();
    draw();

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onLeave);
    window.addEventListener('touchcancel', onLeave);
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
      window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onLeave);
    window.removeEventListener('touchcancel', onLeave);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Berada di BELAKANG konten (zIndex -1). Pembungkus di App.jsx harus punya
  // class "site-root relative isolate" dan <SiteBackground /> ada di dalamnya.
  return (
    <>
      {/* background section dibuat transparan agar jaringan terlihat */}
      <style>{`.site-root main, .site-root section { background: transparent !important; }`}</style>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      />
    </>
  );
};

export default SiteBackground;