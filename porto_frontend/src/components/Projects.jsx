import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import '../assets/css/ProjectsGrid.css';

/**
 * Projects
 *  - Desktop (>= 768px): accordion gallery. Vertical panels, the hovered / clicked one expands.
 *  - Mobile  (<  768px): depth carousel (gsap), pinned on screen.
 *      The section is tall and its content is `position: sticky`, so it stays on
 *      screen while the page scrolls through it. While it is pinned, ONE swipe
 *      moves exactly ONE card (up = next, down = previous). Swiping past the last
 *      (or first) card hands the scroll back to the page, which moves on to the
 *      next (or previous) section.
 *
 * The <section id="projects"> wrapper lives in <Projects> and is always the same
 * element, so the Navbar's section tracking never loses it.
 */

const PER_PAGE = 5; // panels per page (desktop)

const Panel = ({ project, number, active, onActivate }) => {
  const image = project.images?.[0]?.image_url || project.image_url;
  const id = String(number).padStart(2, '0');

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.target === e.currentTarget) {
        e.preventDefault();
        onActivate();
      }
    }
  };

  return (
    <article
      className={`pg-panel${active ? ' is-active' : ''}`}
      onMouseEnter={onActivate}
      onClick={onActivate}
      onFocus={onActivate}
      onKeyDown={onKeyDown}
      tabIndex={0}
      aria-expanded={active}
      aria-label={project.title}
    >
      {image ? (
        <img className="pg-bg" src={image} alt="" loading="lazy" />
      ) : (
        <span className="pg-bg pg-bg-empty" aria-hidden="true" />
      )}
      <span className="pg-shade" aria-hidden="true" />

      {/* Collapsed label */}
      <div className="pg-rest" aria-hidden={active}>
        <span className="pg-num">{id}</span>
        <span className="pg-rest-title">{project.title}</span>
      </div>

      {/* Expanded content */}
      <div className="pg-open">
        <span className="pg-num pg-num-open">{id}</span>
        <h3 className="pg-card-title">{project.title}</h3>
        <p className="pg-desc">{project.summary || project.description}</p>

        {(project.software_stack || project.hardware_stack) && (
          <dl className="pg-stack">
            {project.software_stack && <div><dt>SW</dt><dd>{project.software_stack}</dd></div>}
            {project.hardware_stack && <div><dt>HW</dt><dd>{project.hardware_stack}</dd></div>}
          </dl>
        )}

        <Link to={`/project/${project.id}`} className="pg-more" tabIndex={active ? 0 : -1}>
          View Details <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
};

/* ── Mobile: depth carousel (cards stacked in 3D) ── */
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Finger travel (px) that counts as one swipe */
const SWIPE_PX = 24;

const DepthCarousel = ({
  items = [],
  cardWidth = 280, // base size, only the aspect ratio really matters:
  cardHeight = 380, // the stack is scaled to fit the available area
  radius = 18,
  tint = '#05060a',
  depth = 220,
  spread = 90,
  tilt = 22,
  tiltDirection = 'right',
  perspective = 1400,
  visibleCards = 4,
  falloff = 0.2,
  blur = 6,
  duration = 700,
  ease = 'power3.out',
  autoplay = false,
  autoplayDelay = 3200,
  loop = true,
  fitWidth = 0.8, // front card takes at most 80% of the width
  fitHeight = 0.92, // ...and at most 92% of the available height
  scrollTrack = null, // ref to the tall section: turns on the pinned mode
  showIndicators = true,
  onChange,
  onSelect
}) => {
  const data = useMemo(() => (Array.isArray(items) ? items : []), [items]);
  const count = data.length;
  const scrollMode = Boolean(scrollTrack);

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const overlayRefs = useRef([]);

  const posRef = useRef(0);
  const focusRef = useRef(0);
  const tweenRef = useRef(null);
  const scaleRef = useRef(1);
  const cfgRef = useRef({});
  const onChangeRef = useRef(onChange);
  const onSelectRef = useRef(onSelect);

  const dragRef = useRef(null);
  const wheelTimerRef = useRef(null);
  const autoTimerRef = useRef(null);
  const reducedRef = useRef(prefersReducedMotion());

  // true while the section is stuck to the screen (swipes are handled by us)
  const pinnedRef = useRef(false);

  // While the page is scrolling to a card we chose (swipe / dot / tap), the cards
  // animate on their own and scroll events are ignored until the page settles.
  const scrollLockRef = useRef(false);
  const scrollLockTimerRef = useRef(null);

  const [active, setActive] = useState(0);

  onChangeRef.current = onChange;
  onSelectRef.current = onSelect;
  cfgRef.current = {
    count,
    depth,
    spread,
    tilt,
    tiltDirection,
    visibleCards,
    falloff,
    blur,
    duration,
    ease,
    loop,
    cardWidth,
    cardHeight,
    fitWidth,
    fitHeight,
    autoplayDelay
  };

  const layout = useCallback(pos => {
    const cfg = cfgRef.current;
    const n = cfg.count;
    if (!n) return;
    const dir = cfg.tiltDirection === 'left' ? -1 : 1;
    const sc = scaleRef.current;

    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let d = i - pos;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }

      const back = Math.max(0, d);
      const az = Math.abs(d);
      const shown = az <= cfg.visibleCards + 0.5;

      // 3D position: cards behind the focus sit deeper, shifted and tilted
      const tz = -cfg.depth * d;
      const tx = dir * cfg.spread * d;
      const ry = dir * cfg.tilt * clamp(d, 0, 1);

      let opacity = d < 0 ? Math.max(0, 1 + d) : 1;
      if (!shown) opacity = 0;

      // Cards further back get dimmer and blurrier
      const brightness = Math.max(0.15, 1 - back * cfg.falloff);
      const blurPx = cfg.blur > 0 ? Math.min(cfg.blur, (back / Math.max(1, cfg.visibleCards)) * cfg.blur) : 0;
      const zi = Math.round(2000 - d * 20);

      el.style.transform = `translate(-50%, -50%) scale(${sc}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`;
      el.style.zIndex = String(zi);
      el.style.pointerEvents = shown && opacity > 0.05 ? 'auto' : 'none';

      const ov = overlayRefs.current[i];
      if (ov) ov.style.opacity = clamp(back * cfg.falloff * 1.25, 0, 0.86).toFixed(3);
    }
  }, []);

  const notify = useCallback(
    idx => {
      setActive(idx);
      onChangeRef.current?.(idx, data[idx]);
    },
    [data]
  );

  const tweenTo = useCallback(
    (target, animate) => {
      tweenRef.current?.kill();
      const cfg = cfgRef.current;
      const proxy = { p: posRef.current };
      const dur = animate && !reducedRef.current ? cfg.duration / 1000 : 0;
      tweenRef.current = gsap.to(proxy, {
        p: target,
        duration: dur,
        ease: cfg.ease,
        onUpdate: () => {
          posRef.current = proxy.p;
          layout(proxy.p);
        },
        onComplete: () => {
          const n = cfg.count;
          if (cfg.loop && n > 0) posRef.current = ((posRef.current % n) + n) % n;
          layout(posRef.current);
        }
      });
    },
    [layout]
  );

  const setFocus = useCallback(
    (rawIndex, animate = true) => {
      const cfg = cfgRef.current;
      const n = cfg.count;
      if (!n) return;
      const idx = cfg.loop ? ((rawIndex % n) + n) % n : clamp(rawIndex, 0, n - 1);
      let delta = idx - posRef.current;
      if (cfg.loop && n > 1) {
        delta = ((delta % n) + n) % n;
        if (delta > n / 2) delta -= n;
      }
      tweenTo(posRef.current + delta, animate);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        notify(idx);
      }
    },
    [tweenTo, notify]
  );

  /* ── Pinned mode ── */

  // Where the tall section is, and how far the page has scrolled through its pinned part
  const getTrackMetrics = useCallback(() => {
    const track = scrollTrack?.current;
    if (!track) return null;
    const rect = track.getBoundingClientRect();
    const pinned = track.firstElementChild; // the sticky .pg-mobile
    const range = Math.max(track.offsetHeight - (pinned ? pinned.offsetHeight : window.innerHeight), 1);
    return {
      top: rect.top + window.scrollY,
      height: track.offsetHeight,
      range,
      progress: clamp(-rect.top / range, 0, 1)
    };
  }, [scrollTrack]);

  // Follow the page's scroll position (entering / leaving the section, or the wheel)
  const syncFromScroll = useCallback(
    immediate => {
      const m = getTrackMetrics();
      const n = cfgRef.current.count;
      if (!m || !n) return;
      const target = m.progress * (n - 1);

      tweenRef.current?.kill();
      if (immediate || reducedRef.current) {
        posRef.current = target;
        layout(target);
      } else {
        // short glide so the cards ease after the scroll instead of jittering
        const proxy = { p: posRef.current };
        tweenRef.current = gsap.to(proxy, {
          p: target,
          duration: 0.35,
          ease: 'power2.out',
          onUpdate: () => {
            posRef.current = proxy.p;
            layout(proxy.p);
          }
        });
      }

      const idx = Math.round(target);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        notify(idx);
      }
    },
    [getTrackMetrics, layout, notify]
  );

  // Scroll the page to the spot where card `rawIndex` is in front
  // (the section is pinned, so this scroll is invisible: it only keeps things in sync)
  const scrollToIndex = useCallback(
    rawIndex => {
      const m = getTrackMetrics();
      const n = cfgRef.current.count;
      if (!m || !n) return;
      const idx = clamp(Math.round(rawIndex), 0, n - 1);

      scrollLockRef.current = true;
      clearTimeout(scrollLockTimerRef.current);
      scrollLockTimerRef.current = setTimeout(() => {
        scrollLockRef.current = false;
      }, 1200);

      tweenTo(idx, true);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        notify(idx);
      }
      window.scrollTo({
        top: m.top + (n > 1 ? (idx / (n - 1)) * m.range : 0),
        behavior: reducedRef.current ? 'auto' : 'smooth'
      });
    },
    [getTrackMetrics, tweenTo, notify]
  );

  // One entry point for dots, tapping a card, the arrow keys and horizontal swipes
  const goToIndex = useCallback(
    index => (scrollMode ? scrollToIndex(index) : setFocus(index, true)),
    [scrollMode, scrollToIndex, setFocus]
  );

  const navigateBy = useCallback(step => goToIndex(focusRef.current + step), [goToIndex]);

  // One vertical swipe: next / previous card, or hand the scroll back to the page at the ends
  const stepBySwipe = useCallback(
    step => {
      const n = cfgRef.current.count;
      const next = focusRef.current + step;
      if (next >= 0 && next <= n - 1) {
        scrollToIndex(next);
        return;
      }
      const m = getTrackMetrics();
      if (!m) return;
      window.scrollTo({
        // past the last card: top of the next section; before the first: the previous section
        top: step > 0 ? m.top + m.height : Math.max(m.top - window.innerHeight, 0),
        behavior: reducedRef.current ? 'auto' : 'smooth'
      });
    },
    [getTrackMetrics, scrollToIndex]
  );

  useEffect(() => {
    if (!scrollMode) return;
    let raf = 0;

    // While pinned, vertical swipes on the carousel are ours (touch-action: none);
    // otherwise the page scrolls normally.
    const updatePinned = () => {
      const track = scrollTrack.current;
      const root = rootRef.current;
      const stuck = track?.firstElementChild;
      if (!track || !root || !stuck) return;
      const t = track.getBoundingClientRect();
      const s = stuck.getBoundingClientRect();
      const pinned = t.top <= 1 && Math.abs(s.top) <= 1;
      pinnedRef.current = pinned;
      root.style.touchAction = pinned ? 'none' : '';
    };

    const onScroll = () => {
      updatePinned();
      if (scrollLockRef.current) {
        // page is still scrolling to the card we picked: release 150 ms after it stops
        clearTimeout(scrollLockTimerRef.current);
        scrollLockTimerRef.current = setTimeout(() => {
          scrollLockRef.current = false;
        }, 150);
        return;
      }
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncFromScroll(false);
      });
    };
    // The user takes over the scroll again
    const unlock = () => {
      scrollLockRef.current = false;
    };

    updatePinned();
    syncFromScroll(true);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('wheel', unlock, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('wheel', unlock);
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(scrollLockTimerRef.current);
      if (rootRef.current) rootRef.current.style.touchAction = '';
    };
  }, [scrollMode, scrollTrack, syncFromScroll, count]);

  /* ── Size: scale the stack to fit the area (width AND height) ── */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      const cfg = cfgRef.current;
      const byWidth = (width * cfg.fitWidth) / cfg.cardWidth;
      const byHeight = height > 0 ? (height * cfg.fitHeight) / cfg.cardHeight : byWidth;
      scaleRef.current = clamp(Math.min(byWidth, byHeight), 0.4, 1.6);
      layout(posRef.current);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [layout]);

  /* ── Mouse wheel (only when the carousel is not in pinned mode) ── */
  useEffect(() => {
    if (scrollMode) return; // here the page scroll drives the cards
    const el = rootRef.current;
    if (!el) return;
    const onWheel = e => {
      const cfg = cfgRef.current;
      if (cfg.count < 2) return;
      e.preventDefault();
      tweenRef.current?.kill();
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = e.deltaMode === 1 ? raw * 24 : raw;
      // Wheel / trackpad moves the stack, then snaps to the nearest card
      const step = clamp(delta / (cfg.cardWidth * 0.9), -0.6, 0.6);
      posRef.current += step;
      layout(posRef.current);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = setTimeout(() => setFocus(Math.round(posRef.current), true), 130);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    };
  }, [scrollMode, layout, setFocus]);

  /* ── Swipes: horizontal = drag the stack, vertical (while pinned) = next / previous card ── */
  const onPointerDown = useCallback(e => {
    const cfg = cfgRef.current;
    if (cfg.count < 2) return;
    scrollLockRef.current = false;
    tweenRef.current?.kill();
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPos: posRef.current,
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
      axis: null, // 'x' | 'y', decided after a few pixels of movement
      fired: false, // a vertical swipe moves only one card
      moved: false,
      id: e.pointerId
    };
  }, []);

  const onPointerMove = useCallback(
    e => {
      const drag = dragRef.current;
      if (!drag) return;
      const cfg = cfgRef.current;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;

      if (!drag.axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        drag.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        drag.moved = true;
        rootRef.current?.setPointerCapture(drag.id); // also stops the click on a card after a swipe
      }

      if (drag.axis === 'y') {
        // finger up = next card, finger down = previous card
        if (pinnedRef.current && !drag.fired && Math.abs(dy) > SWIPE_PX) {
          drag.fired = true;
          stepBySwipe(dy < 0 ? 1 : -1);
        }
        return;
      }

      const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
      const now = performance.now();
      const dt = Math.max(now - drag.lastT, 1);
      drag.v = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;
      const raw = drag.startPos - dx / stepPx;
      posRef.current = cfg.loop ? raw : clamp(raw, 0, cfg.count - 1);
      layout(posRef.current);
    },
    [layout, stepBySwipe]
  );

  const onPointerEnd = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved || drag.axis !== 'x') return;
    const cfg = cfgRef.current;
    const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
    // Add swipe velocity so a quick flick travels further
    const projected = posRef.current - (drag.v * 180) / stepPx;
    goToIndex(Math.round(projected));
  }, [goToIndex]);

  // The browser took the gesture (e.g. a vertical page scroll): do not snap anywhere
  const onPointerCancel = useCallback(() => {
    if (!scrollMode) {
      onPointerEnd();
      return;
    }
    dragRef.current = null;
    syncFromScroll(false);
  }, [scrollMode, onPointerEnd, syncFromScroll]);

  const onKeyDown = useCallback(
    e => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateBy(1);
      }
    },
    [navigateBy]
  );

  const onCardClick = useCallback(
    index => {
      if (dragRef.current?.moved) return;
      if (index === focusRef.current) onSelectRef.current?.(index, data[index]);
      else goToIndex(index);
    },
    [goToIndex, data]
  );

  /* ── Autoplay (off by default, not used in pinned mode) ── */
  useEffect(() => {
    reducedRef.current = prefersReducedMotion();
    if (!autoplay || scrollMode || reducedRef.current || count < 2) return;
    const root = rootRef.current;
    let hovered = false;
    let focused = false;
    const stop = () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    };
    const start = () => {
      stop();
      autoTimerRef.current = window.setInterval(
        () => {
          if (!hovered && !focused) navigateBy(1);
        },
        Math.max(cfgRef.current.autoplayDelay, 600)
      );
    };
    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };
    root?.addEventListener('mouseenter', onEnter);
    root?.addEventListener('mouseleave', onLeave);
    root?.addEventListener('focusin', onFocusIn);
    root?.addEventListener('focusout', onFocusOut);
    start();
    return () => {
      stop();
      root?.removeEventListener('mouseenter', onEnter);
      root?.removeEventListener('mouseleave', onLeave);
      root?.removeEventListener('focusin', onFocusIn);
      root?.removeEventListener('focusout', onFocusOut);
    };
  }, [autoplay, autoplayDelay, scrollMode, count, navigateBy]);

  useEffect(() => {
    layout(posRef.current);
  }, [layout, depth, spread, tilt, tiltDirection, visibleCards, falloff, blur, cardWidth, cardHeight, radius, count]);

  useEffect(
    () => () => {
      tweenRef.current?.kill();
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
      clearTimeout(scrollLockTimerRef.current);
    },
    []
  );

  const current = data[active] || data[0];

  return (
    <div className="pg-depth-wrap">
      <div
        ref={rootRef}
        className="pg-depth"
        style={{ perspective: `${perspective}px` }}
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
      >
        <div className="pg-depth-stage" ref={stageRef}>
          {data.map((item, i) => (
            <div
              key={item.id ?? i}
              className="pg-depth-card"
              ref={el => (cardRefs.current[i] = el)}
              style={{ width: cardWidth, height: cardHeight, borderRadius: radius }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={active !== i}
              onClick={() => onCardClick(i)}
            >
              {item.image ? (
                <img src={item.image} alt={item.alt || ''} draggable={false} />
              ) : (
                <span className="pg-depth-empty" />
              )}
              <span className="pg-depth-overlay" ref={el => (overlayRefs.current[i] = el)} style={{ background: tint }} />
            </div>
          ))}
        </div>
      </div>

      {current && (
        <div className="pg-depth-caption" aria-live="polite">
          <span key={active} className="pg-depth-title">{current.title}</span>
          <span className="pg-depth-hint">{scrollMode ? 'Swipe · tap to open' : 'Tap to see detail'}</span>
        </div>
      )}

      {showIndicators && count > 1 && (
        <div className="pg-depth-dots" role="tablist" aria-label="Slides">
          {data.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`Go to slide ${i + 1}`}
              className={active === i ? 'is-on' : ''}
              onClick={() => goToIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/* Mobile content (no <section> here: the wrapper lives in <Projects>) */
const MobileCarousel = ({ projects, trackRef }) => {
  const navigate = useNavigate();
  const items = useMemo(
    () =>
      projects.map((p) => ({
        id: p.id,
        image: p.images?.[0]?.image_url || p.image_url || '',
        alt: p.title,
        title: p.title,
      })),
    [projects]
  );

  return (
    <div className="pg-mobile">
      <header className="pg-header pg-header-slide">
        <div>
          <span className="pg-label">Projects</span>
          <h2 className="pg-title">Featured Work<span>.</span></h2>
        </div>
      </header>
      <DepthCarousel
        items={items}
        loop={false}
        duration={520}
        scrollTrack={trackRef}
        onSelect={(i) => navigate(`/project/${projects[i].id}`)}
      />
    </div>
  );
};

/* Desktop content (no <section> here: the wrapper lives in <Projects>) */
const Gallery = ({ projects }) => {
  const [page, setPage] = useState(0);
  const [active, setActive] = useState(0);

  const totalPages = Math.ceil(projects.length / PER_PAGE);
  const current = Math.min(page, Math.max(0, totalPages - 1));
  const start = current * PER_PAGE;
  const visible = projects.slice(start, start + PER_PAGE);

  useEffect(() => { setActive(0); }, [current]);

  const goTo = (next) => {
    setPage(next);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="pg-header">
        <div>
          <span className="pg-label">Projects</span>
          <h2 className="pg-title">Featured Work<span>.</span></h2>
        </div>
        <p className="pg-sub">Hover or tap a panel to explore each project.</p>
      </header>

      {visible.length === 0 ? (
        <p className="pg-empty">No projects added yet.</p>
      ) : (
        <div className="pg-gallery">
          {visible.map((project, i) => (
            <Panel
              key={project.id}
              project={project}
              number={start + i + 1}
              active={i === active}
              onActivate={() => setActive(i)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="pg-pagination" aria-label="Project pages">
          <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0}>Prev</button>
          <span>{current + 1} / {totalPages}</span>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current === totalPages - 1}>Next</button>
        </nav>
      )}
    </>
  );
};

const MOBILE = '(max-width: 767px)';

const Projects = ({ projects = [] }) => {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE).matches);
  const trackRef = useRef(null);

  useEffect(() => {
    const query = window.matchMedia(MOBILE);
    const update = (e) => setIsMobile(e.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const showCarousel = isMobile && projects.length > 0;

  // One stable <section id="projects">: only its children change between
  // desktop and mobile. On mobile it is tall (CSS uses --pg-steps = number of
  // card changes) so the carousel stays pinned while the page scrolls through it.
  return (
    <section
      id="projects"
      ref={trackRef}
      className={`pg-section${showCarousel ? ' pg-section-slide' : ''}`}
      style={showCarousel ? { '--pg-steps': Math.max(projects.length - 1, 0) } : undefined}
    >
      {showCarousel ? (
        <MobileCarousel projects={projects} trackRef={trackRef} />
      ) : (
        <Gallery projects={projects} />
      )}
    </section>
  );
};

export default Projects;