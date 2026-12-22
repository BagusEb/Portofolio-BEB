import React, { useEffect, useRef } from 'react';
import {
  SiReact,
  SiDjango,
  SiPython,
  SiPostgresql,
  SiEspressif,
  SiArduino,
  SiRaspberrypi,
  SiMysql,
} from 'react-icons/si';
import { FaMicrochip } from 'react-icons/fa';
import '../assets/css/Home.css';

/*
 * Home — Portfolio Bagas
 * Direction : editorial luxury-tech, satu visual language dengan Navbar
 * Font      : Sora (sudah di-load di Navbar, tidak perlu import ulang)
 * Accent    : abu-abu (--hm-accent), #0a0a0a (dark), #f5f4f1 (warm off-white) — terang & gelap
 * Background: dari SiteBackground (dipasang di App.jsx)
 */

/* ── Icon helpers ── */
const IconArrowDiag = () => (
  <svg width="14" height="14" viewBox="0 0 11 11" fill="none" aria-hidden="true">
    <path d="M1.5 9.5L9.5 1.5M9.5 1.5H3.5M9.5 1.5V7.5"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconArrowDown = () => (
  <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M6 1v10M6 11L2 7M6 11l4-4"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconUser = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

/* ── Static data — ikon teknologi diatur di daftar TECH (bagian Tech Stack di bawah) ── */
// Contoh: [{ num: 10, label: 'Projects' }, { num: 3, label: 'Years' }]
const STATS = [];

/* ════════════════════════════════════════════
 * Tech Stack — ikon digantung di tali
 * ════════════════════════════════════════════ */
/*
 * TechStack — ikon teknologi yang digantung dengan jepitan di tali yang menjuntai.
 * Nama muncul saat kursor diarahkan (atau saat ikon disentuh di HP).
 *
 * CARA MENAMBAH:
 * 1. Cari ikonnya di https://react-icons.github.io/react-icons/ (pilih set "Simple Icons", awalan Si...)
 * 2. Tambahkan nama ikon di import di atas.
 * 3. Tambahkan satu baris di TECH di bawah:
 *    { name: 'Tailwind', icon: SiTailwindcss, color: '#06B6D4' },
 * Urutan baris = urutan tampil. Hapus barisnya untuk menghilangkan.
 */
const TECH = [
  { name: 'React', icon: SiReact, color: '#61DAFB' },
  { name: 'Django', icon: SiDjango, color: '#092E20', dark: '#44B78B' },
  { name: 'Python', icon: SiPython, color: '#3776AB' },
  { name: 'PostgreSQL', icon: SiPostgresql, color: '#4169E1' },
  { name: 'IoT', icon: FaMicrochip, color: '#6b7280', dark: '#9ca3af' },
  { name: 'ESP32', icon: SiEspressif, color: '#E7352C' },
  { name: 'Arduino', icon: SiArduino, color: '#00979D' },
  { name: 'Raspberry Pi', icon: SiRaspberrypi, color: '#A22846' },
  { name: 'MySQL', icon: SiMysql, color: '#00758F' },
];

const TechStack = () => {
  return (
  <div className="ts">
    <span className="ts-label">Tech Stack</span>
    <ul className="ts-list">
      {TECH.map(({ name, icon: Icon, color, dark }, i) => (
        <li
          key={name}
          className="ts-item"
          style={{
            '--c': color,
            '--cd': dark || color,
            '--tilt': `${[-4, 3, -2, 4, -3, 2][i % 6]}deg`,
            '--dur': `${3.4 + (i % 4) * 0.5}s`,
            '--delay': `${-i * 0.7}s`,
          }}
          tabIndex={0}
          aria-label={name}
        >
          {/* tali menjuntai di antara dua titik gantung */}
          <svg className="ts-rope" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 2 Q50 22 100 2" />
          </svg>

          <span className="ts-hang">
            <span className="ts-pin" aria-hidden="true" />
            <span className="ts-icon"><Icon aria-hidden="true" /></span>
            <span className="ts-name">{name}</span>
          </span>
        </li>
      ))}
    </ul>
  </div>
  );
};

/* ════════════════════════════════════════════
 * Photo Lens — foto dengan lensa hitam-putih di bawah kursor
 * ════════════════════════════════════════════ */
/*
 * PhotoLens — foto berwarna dengan "lensa" hitam-putih (gaya cetakan) di bawah kursor.
 * Di HP, lensa muncul di bawah jari saat foto disentuh / digeser.
 * Pengganti <img> di dalam .hm-photo-frame.
 */

const LENS_RADIUS = 0.3; // radius lensa = 30% lebar foto (ubah untuk memperbesar / memperkecil)
const PRESSED_SCALE = 1.35; // lensa membesar saat ditekan
const FOLLOW_SPEED = 0.18; // 0–1, makin besar makin cepat mengikuti kursor

const PhotoLens = ({ src, alt }) => {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lens = { x: 0, y: 0, r: 0 };
    const target = { x: 0, y: 0, r: 0 };
    let pressed = false;
    let frame = 0;

    const render = () => {
      root.style.setProperty('--x', `${lens.x}px`);
      root.style.setProperty('--y', `${lens.y}px`);
      root.style.setProperty('--r', `${lens.r}px`);
    };

    const tick = () => {
      const k = reduceMotion ? 1 : FOLLOW_SPEED;
      lens.x += (target.x - lens.x) * k;
      lens.y += (target.y - lens.y) * k;
      lens.r += (target.r - lens.r) * k;
      render();

      const settled =
        Math.abs(target.x - lens.x) < 0.3 &&
        Math.abs(target.y - lens.y) < 0.3 &&
        Math.abs(target.r - lens.r) < 0.3;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const baseRadius = () => root.clientWidth * LENS_RADIUS;

    const place = (e) => {
      const rect = root.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
    };

    const onEnter = (e) => {
      const wasHidden = lens.r < 1;
      place(e);
      if (wasHidden) {
        lens.x = target.x; // muncul tepat di bawah kursor, tidak meluncur dari pojok
        lens.y = target.y;
      }
      target.r = baseRadius() * (pressed ? PRESSED_SCALE : 1);
      run();
    };

    const onMove = (e) => {
      place(e);
      target.r = baseRadius() * (pressed ? PRESSED_SCALE : 1);
      run();
    };

    const onLeave = () => {
      pressed = false;
      target.r = 0;
      run();
    };

    const onDown = (e) => {
      pressed = true;
      onEnter(e);
    };

    const onUp = (e) => {
      pressed = false;
      if (e.pointerType === 'touch') onLeave();
      else onMove(e);
    };

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onLeave);
    };
  }, []);

  return (
    <div className="pl" ref={rootRef}>
      <img className="pl-base" src={src} alt={alt} draggable="false" />
      <div className="pl-art" aria-hidden="true">
        <img src={src} alt="" draggable="false" />
      </div>
      <span className="pl-ring" aria-hidden="true" />
    </div>
  );
};

/* ════════════════════════════════════════════
 * Tampilan loading — ukuran diatur di Home.css (bagian "Skeleton")
 * ════════════════════════════════════════════ */
const HomeSkeleton = () => (
  <section className="hm-section">
    <div className="hm-inner">
      <div className="hm-left">
        <div className="hm-skeleton hm-sk-badge" />
        <div className="hm-skeleton hm-sk-greeting" />
        <div className="hm-skeleton hm-sk-name" />
        <div className="hm-skeleton hm-sk-role" />
        <div className="hm-skeleton hm-sk-bio" />
        <div className="hm-sk-tech">
          {TECH.map(({ name }) => <div key={name} className="hm-skeleton hm-sk-icon" />)}
        </div>
        <div className="hm-sk-cta">
          <div className="hm-skeleton hm-sk-btn-primary" />
          <div className="hm-skeleton hm-sk-btn-secondary" />
        </div>
      </div>
      <div className="hm-right">
        <div className="hm-skeleton hm-sk-photo" />
      </div>
    </div>
  </section>
);

const Home = ({ profile }) => {
  if (!profile) {
    return <HomeSkeleton />;
  }

  const bio = profile.about
    || 'Passionate about technology, creating efficient and scalable solutions for the real world.';

  return (
    <section id="home" className="hm-section">
      <div className="hm-inner">

        {/* ── LEFT ── */}
        <div className="hm-left">

          <div className="hm-badge">
            <span className="hm-badge-dot" />
            Available for new projects
          </div>

          <p className="hm-greeting">Hello, I'm</p>

          <h1 className="hm-name">{profile.name}</h1>

          <div className="hm-role-row">
            <span className="hm-role-line" />
            <span className="hm-role">
              Software Developer <b>&amp;</b> IoT Engineer
            </span>
          </div>

          <p className="hm-bio">{bio}</p>

          <TechStack />

          <div className="hm-cta-row">
            <a href="#contact" className="hm-btn-primary">
              Let's Talk <IconArrowDiag />
            </a>
            <a
              href={profile.cv_file || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="hm-btn-secondary"
              download
            >
              Curriculum Vitae <IconArrowDown />
            </a>
          </div>

          {STATS.length > 0 && (
            <div className="hm-stats">
              {STATS.map(s => (
                <div key={s.label}>
                  <div className="hm-stat-num">{s.num}<sup>+</sup></div>
                  <div className="hm-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT ── */}
        <div className="hm-right">
          <div className="hm-photo-wrap">
            <div className="hm-corner" />
            <div className="hm-corner-bl" />
            <div className="hm-photo-shadow" />

            <div className="hm-photo-frame">
              {profile.profile_picture_url ? (
                <PhotoLens src={profile.profile_picture_url} alt={profile.name} />
              ) : (
                <div className="hm-photo-placeholder">
                  <IconUser />
                  Upload photo in Admin
                </div>
              )}
            </div>

            {/* Floating card — top-left */}
            <div className="hm-fc hm-fc-tl">
              <div className="hm-fc-label">Location</div>
              <div className="hm-fc-value">Cikarang, ID</div>
            </div>

            {/* Floating card — bottom-right */}
            <div className="hm-fc hm-fc-br">
              <div className="hm-fc-label">Status</div>
              <div className="hm-fc-value" style={{ color: 'var(--hm-ok)' }}>
                <span className="hm-fc-dot" />
                Open to Work
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hm-scroll" aria-hidden="true">
        <span className="hm-scroll-label">Scroll</span>
        <span className="hm-scroll-track" />
      </div>
    </section>
  );
};

export default Home;