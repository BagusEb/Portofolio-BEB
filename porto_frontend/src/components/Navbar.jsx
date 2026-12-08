import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import '../assets/css/Navbar.css';
import ThemeToggle from './ThemeToggle';

/* Berapa lama dock mobile diam sebelum terlipat (ms) */
const IDLE_MS = 2500;

/* Lama kucing berjalan saat pindah menu (ms) — samakan dengan transisi `left` di CSS */
const WALK_MS = 780;

/* Lama menu yang diketuk "dikunci" saat halaman menggulir ke sana (ms),
   supaya section yang dilewati di tengah jalan tidak menyala bergantian */
const LOCK_MS = 1600;

/* ── Icons (inline SVG, tanpa dependency tambahan) ── */
const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const HomeIcon = () => (
  <svg {...iconProps}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
  </svg>
);
const UserIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);
const BriefcaseIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    <path d="M3 13h18" />
  </svg>
);
const FolderIcon = () => (
  <svg {...iconProps}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);
const MailIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const ArrowIcon = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
    <path
      d="M1.5 9.5L9.5 1.5M9.5 1.5H3.5M9.5 1.5V7.5"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ══════════════ KUCING HITAM ══════════════
   Menghadap kanan. Saat pindah ke kiri, dibalik lewat CSS (scaleX -1).
   Dua pose: duduk (diam, sesekali menjilat kaki) dan berjalan (saat berpindah menu). */
const CAT = 'currentColor'; // warna dari prop `ink` di <Cat>
const EYE = '#fde047';
const COLLAR = '#2563eb';
const BELL = '#facc15';

const SitCat = () => (
  <svg className="nb-svg nb-svg-sit" viewBox="0 0 48 40" preserveAspectRatio="xMidYMax meet">
    {/* ekor panjang: satu lengkungan halus (bentuk J), menyapu lantai lalu naik */}
    <path
      className="nb-tail-sit"
      d="M18 37.5 C 6 40.5, -5 35, -3.5 22"
      fill="none"
      stroke={CAT}
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    {/* badan ramping, posisi duduk sama */}
    <path
      d="M30.5 16 C 23 17.5, 17.5 24, 17.5 31.5 L 17.5 36 Q 17.5 38.5 20 38.5 L 33.5 38.5 Q 35.5 38.5 35.5 36 L 35.5 28 C 35.5 23, 36.5 20, 37.5 16.5 Z"
      fill={CAT}
    />
    {/* kaki depan, ini yang terangkat saat menjilat */}
    <rect
      className="nb-paw"
      style={{ transformOrigin: '34.2px 24.8px' }}
      x="32.6"
      y="23.5"
      width="3.2"
      height="14.5"
      rx="1.6"
      fill={CAT}
    />
    {/* kepala + telinga + mata (satu grup supaya ikut menunduk) */}
    <g className="nb-head">
      <circle cx="36" cy="12" r="6.4" fill={CAT} />
      <path d="M31.2 8.6 L31.8 1.6 L35 5.2 Z" fill={CAT} />
      <path d="M37.4 5 L41.6 1.8 L42.4 8.8 Z" fill={CAT} />
      {/* mata kuning penuh, tanpa pupil */}
      <ellipse className="nb-eye" cx="35.2" cy="11.5" rx="1.4" ry="1.8" fill={EYE} />
      <ellipse className="nb-eye" cx="39.6" cy="11.5" rx="1.4" ry="1.8" fill={EYE} />
    </g>
    {/* kalung biru + lonceng */}
    <path
      d="M30.6 17.4 Q36 21 41.2 17.4"
      fill="none"
      stroke={COLLAR}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="36" cy="20.3" r="1.05" fill={BELL} />
  </svg>
);

const WalkCat = () => (
  <svg className="nb-svg nb-svg-walk" viewBox="0 0 56 36" preserveAspectRatio="xMidYMax meet">
    <g className="nb-bob">
      {/* kaki lebih panjang: dua pasang diagonal bergantian */}
      <rect className="nb-leg nb-leg-a" style={{ transformOrigin: '14.2px 22px' }} x="13" y="21" width="2.4" height="14" rx="1.2" fill={CAT} />
      <rect className="nb-leg nb-leg-b" style={{ transformOrigin: '19.7px 22px' }} x="18.5" y="21" width="2.4" height="14" rx="1.2" fill={CAT} />
      <rect className="nb-leg nb-leg-b" style={{ transformOrigin: '38.7px 22px' }} x="37.5" y="21" width="2.4" height="14" rx="1.2" fill={CAT} />
      <rect className="nb-leg nb-leg-a" style={{ transformOrigin: '44.2px 22px' }} x="43" y="21" width="2.4" height="14" rx="1.2" fill={CAT} />
      {/* ekor sangat panjang, melengkung anggun ke belakang */}
      <path
        className="nb-tail-walk"
        d="M11.5 16 C 2 18, -9 14, -10 6 C -10.5 1, -7 -3, -3 -2"
        fill="none"
        stroke={CAT}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* badan memanjang, punggung sedikit melengkung */}
      <path
        d="M10.5 17 C 10.5 13, 18 11.8, 27 12.4 C 36 11.8, 42 12.8, 44.5 15.5 C 46 19, 43 23, 37 23 L 17 23 C 13 23, 10.5 21, 10.5 17 Z"
        fill={CAT}
      />
      {/* kepala sedikit lebih rendah dan maju, postur berjalan */}
      <circle cx="48" cy="13.5" r="5.8" fill={CAT} />
      <path d="M44 10.4 L44.6 4.2 L47.6 6.8 Z" fill={CAT} />
      <path d="M50.4 6.6 L54 4.2 L54.8 10.8 Z" fill={CAT} />
      {/* mata kuning penuh, tanpa pupil */}
      <ellipse className="nb-eye" cx="46.6" cy="13" rx="1.3" ry="1.65" fill={EYE} />
      <ellipse className="nb-eye" cx="50.4" cy="13" rx="1.3" ry="1.65" fill={EYE} />
      {/* kalung biru + lonceng */}
      <path d="M43.2 17.4 Q48 20.8 52.6 17.4" fill="none" stroke={COLLAR} strokeWidth="2" strokeLinecap="round" />
      <circle cx="48" cy="19.6" r="0.95" fill={BELL} />
    </g>
  </svg>
);

const Cat = ({ className, style, moving, dir, ink }) => (
  <span
    aria-hidden="true"
    className={`nb-cat ${className} ${moving ? 'nb-walk' : 'nb-sit'} nb-face-${dir}`}
    style={{ color: ink, ...style }}
  >
    <span className="nb-cat-flip">
      <SitCat />
      <WalkCat />
    </span>
  </span>
);

/* Di luar komponen supaya referensinya stabil */
const NAV_ITEMS = [
  { name: 'Home',       id: 'home',       icon: <HomeIcon /> },
  { name: 'About',      id: 'about',      icon: <UserIcon /> },
  { name: 'Experience', id: 'experience', icon: <BriefcaseIcon /> },
  { name: 'Projects',   id: 'projects',   icon: <FolderIcon /> },
  { name: 'Contact',    id: 'contact',    icon: <MailIcon /> },
];
const DESKTOP_LINKS = NAV_ITEMS.filter((i) => i.id !== 'contact');

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [folded, setFolded] = useState(false);
  const [moving, setMoving] = useState(false);
  const [ready, setReady] = useState(false);
  const [pill, setPill] = useState({ center: 0, visible: false, dir: 'r' });
  const [dockDir, setDockDir] = useState('r');
  const location = useLocation();
  const ink = '#0a0a0a'; // kucing tetap hitam di semua tema

  const navRef = useRef(null);
  const linkRefs = useRef({});
  const foldTimer = useRef(null);
  const moveTimer = useRef(null);
  const lockRef = useRef(null); // id menu yang baru diketuk (sedang digulir ke sana)
  const lockTimer = useRef(null);
  const firstMove = useRef(true);
  const measuredOnce = useRef(false);
  const prevIdx = useRef(0);

  /* ── Dock mobile: terlipat saat idle, muncul lagi saat layar disentuh ── */
  const wake = useCallback(() => {
    setFolded(false);
    clearTimeout(foldTimer.current);
    foldTimer.current = setTimeout(() => setFolded(true), IDLE_MS);
  }, []);

  useEffect(() => {
    wake();
    const events = ['pointerdown', 'touchstart', 'touchmove', 'scroll', 'keydown'];
    events.forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, wake));
      clearTimeout(foldTimer.current);
    };
  }, [wake]);

  /* Scroll: efek kaca + paksa Home di puncak / Contact di dasar halaman */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      if (y < 50) setActive('home');
      else if (atBottom) setActive('contact');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Section aktif via IntersectionObserver.
     Satu "garis pengamat" tipis di sekitar tengah layar: section mana pun yang
     melewatinya jadi aktif, berapa pun tingginya. (Sebelumnya memakai threshold
     persentase, yang tidak pernah tercapai oleh section yang lebih tinggi dari
     layar, misalnya Experience di HP.) */
  useEffect(() => {
    const seen = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const atBottom =
            window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
          if (window.scrollY < 50 || atBottom) return; // dipegang handler scroll di atas

          const id = entry.target.id;
          if (lockRef.current) {
            if (id !== lockRef.current) return; // abaikan section yang hanya dilewati
            lockRef.current = null;
          }
          setActive(id);
        });
      },
      { rootMargin: '-45% 0px -53% 0px', threshold: 0 }
    );

    // Section yang baru muncul belakangan (data dari API) tetap ikut diamati
    const attach = () => {
      NAV_ITEMS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el && !seen.has(el)) {
          seen.add(el);
          observer.observe(el);
        }
      });
      return seen.size === NAV_ITEMS.length;
    };

    let tries = 0;
    let retry;
    if (!attach()) {
      retry = setInterval(() => {
        tries += 1;
        if (attach() || tries > 10) clearInterval(retry);
      }, 500);
    }

    return () => {
      clearInterval(retry);
      observer.disconnect();
    };
  }, [location.pathname]);

  /* Kucing berjalan selama pindah menu, lalu duduk lagi */
  useEffect(() => {
    if (firstMove.current) {
      firstMove.current = false;
      return;
    }
    setMoving(true);
    clearTimeout(moveTimer.current);
    moveTimer.current = setTimeout(() => setMoving(false), WALK_MS);
  }, [active]);

  useEffect(
    () => () => {
      clearTimeout(moveTimer.current);
      clearTimeout(lockTimer.current);
    },
    []
  );

  /* Posisi kucing di navbar desktop (pusat menu aktif, relatif ke navbar) */
  const measure = useCallback(() => {
    const el = linkRefs.current[active];
    const nav = navRef.current;
    if (!el || !nav || el.offsetWidth === 0) {
      setPill((p) => ({ ...p, visible: false }));
      return;
    }
    const r = el.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    const center = r.left - n.left - nav.clientLeft + r.width / 2;
    setPill((p) => ({
      center,
      visible: true,
      dir: center > p.center ? 'r' : center < p.center ? 'l' : p.dir,
    }));
    // Penempatan pertama tanpa animasi supaya kucing tidak "berlari" dari kiri saat halaman dibuka
    if (!measuredOnce.current) {
      measuredOnce.current = true;
      requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    }
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const goTo = (e, id) => {
    e.preventDefault();
    // kunci menu tujuan selama halaman menggulir, lalu lepas otomatis
    lockRef.current = id;
    clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => {
      lockRef.current = null;
    }, LOCK_MS);

    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setActive(id);
  };

  const activeIndex = NAV_ITEMS.findIndex((i) => i.id === active);

  /* Arah hadap kucing di dock mobile (dihitung sebelum paint) */
  useLayoutEffect(() => {
    if (activeIndex < 0) return;
    if (activeIndex > prevIdx.current) setDockDir('r');
    else if (activeIndex < prevIdx.current) setDockDir('l');
    prevIdx.current = activeIndex;
  }, [activeIndex]);

  // Sembunyikan navbar di halaman detail experience / project
  if (location.pathname.includes('/experience/') || location.pathname.includes('/project/')) {
    return null;
  }

  return (
    <>
      {/* ═══════════ DESKTOP: pill kaca di atas, kucing duduk di tepinya ═══════════ */}
      <div className="nb-root hidden md:flex fixed top-10 left-0 right-0 z-50 justify-center px-4 pointer-events-none">
        <nav
          ref={navRef}
          aria-label="Primary"
          className={`nb-glass nb-desktop w-full max-w-[56rem] py-3 px-6 pointer-events-auto${
            scrolled ? ' nb-scrolled' : ''
          }`}
        >
          <Cat
            className={`nb-cat-desktop${ready ? ' nb-ready' : ''}`}
            style={{ left: pill.center, opacity: pill.visible ? 1 : 0 }}
            moving={moving}
            dir={pill.dir}
            ink={ink}
          />

          <div className="relative z-10 flex items-center justify-between">
            <a href="#home" onClick={(e) => goTo(e, 'home')} className="nb-logo">
              Beb<span className="nb-logo-dot">.</span>
            </a>

            <ul className="nb-links relative flex items-center gap-1 list-none m-0 p-0">
              {DESKTOP_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    ref={(el) => (linkRefs.current[link.id] = el)}
                    href={`#${link.id}`}
                    data-text={link.name}
                    onClick={(e) => goTo(e, link.id)}
                    aria-current={active === link.id ? 'page' : undefined}
                    className={`nb-link${active === link.id ? ' nb-on' : ''}`}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <a
                ref={(el) => (linkRefs.current.contact = el)}
                href="#contact"
                onClick={(e) => goTo(e, 'contact')}
                className="nb-cta"
              >
                Let&apos;s Talk <ArrowIcon />
              </a>
            </div>
          </div>
        </nav>
      </div>

      {/* Tombol tema di HP: pojok kanan atas */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* ═══════════ MOBILE: dock ikon di bawah (terlipat saat idle) ═══════════ */}
      <nav
        aria-label="Primary"
        className={`nb-dock-wrap md:hidden fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pointer-events-none${
          folded ? ' nb-folded' : ''
        }`}
      >
        {/* Gagang kecil saat terlipat — sentuh layar atau ketuk untuk membuka */}
        <button
          type="button"
          onClick={wake}
          aria-label="Show menu"
          tabIndex={folded ? 0 : -1}
          className="nb-handle"
        />

        <div className={`nb-glass nb-dock pointer-events-auto w-full max-w-sm${scrolled ? ' nb-scrolled' : ''}`}>
          <div className="relative z-10 grid grid-cols-5">
            <Cat
              className="nb-cat-mobile"
              style={{ '--i': Math.max(activeIndex, 0) }}
              moving={moving}
              dir={dockDir}
              ink={ink}
            />

            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => goTo(e, item.id)}
                aria-label={item.name}
                aria-current={active === item.id ? 'page' : undefined}
                className={`nb-dock-item${active === item.id ? ' nb-active' : ''}`}
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;