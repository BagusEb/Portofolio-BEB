import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import '../assets/css/Navbar.css';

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

const Navbar = () => {
  const [isOpen, setIsOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive]     = useState('home');
  const location = useLocation();

  const navLinks = [
    { name: 'Home',       href: '#home',       id: 'home'       },
    { name: 'About',      href: '#about',      id: 'about'      },
    { name: 'Experience', href: '#experience', id: 'experience' },
    { name: 'Projects',   href: '#projects',   id: 'projects'   },
  ];

  /* 
    BUG FIX: Scroll detection with Home Fallback 
    Jika user scroll ke paling atas (kurang dari 50px), paksa 'home' menjadi active.
  */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      
      // Paksa 'home' menyala saat layar ada di puncak teratas
      if (window.scrollY < 50) {
        setActive('home');
      }
    };
    
    // Jalankan sekali saat pertama kali render (mencegah bug tidak menyala saat refresh)
    onScroll(); 
    
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Active section via IntersectionObserver */
  useEffect(() => {
    const observers = navLinks.map(({ href, id }) => {
      const el = document.querySelector(href);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => { 
          // Jangan timpa 'home' jika posisi scroll sedang di paling atas
          if (entry.isIntersecting && window.scrollY >= 50) {
            setActive(id); 
          }
        },
        { threshold: 0.35 } // Disesuaikan sedikit agar pergantian lebih responsif
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach(o => o?.disconnect());
  }, [navLinks]);

  /* Close mobile menu on resize to desktop */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setIsOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Sembunyikan navbar saat berada di halaman detail experience atau project
  if (location.pathname.includes('/experience/') || location.pathname.includes('/project/')) {
    return null;
  }

  return (
    <>
      <div
        className="nb-root fixed top-7 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none"
      >
        <nav
          className={`nb-pill w-full max-w-[56rem] rounded-[2rem] py-[0.95rem] px-7 pointer-events-auto relative${scrolled ? ' nb-scrolled' : ''}`}
        >
          {/* Highlight sheen — purely decorative */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[inherit] pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 60%)',
            }}
          />

          {/* ── Top bar ── */}
          <div className="flex items-center justify-between">

            {/* Logo */}
            <a href="#home" className="nb-logo">
              Beb<span className="nb-logo-dot">.</span>
            </a>

            {/* Desktop links */}
            <ul
              className="nb-desktop-ul hidden list-none m-0 p-0 gap-10"
            >
              {navLinks.map(link => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className={`nb-link${active === link.id ? ' nb-active' : ''}`}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>

            {/* Desktop CTA */}
            <a href="#contact" className="nb-cta nb-desktop-only">
              Let&apos;s Talk <ArrowIcon />
            </a>

            {/* Hamburger — mobile only */}
            <button
              onClick={() => setIsOpen(v => !v)}
              className={`nb-hamburger nb-mobile-only${isOpen ? ' nb-open' : ''}`}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
            >
              <span className="nb-hline" />
              <span className="nb-hline" />
              <span className="nb-hline" />
            </button>
          </div>

          {/* ── Mobile dropdown ── */}
          <div className={`nb-mobile${isOpen ? ' nb-open' : ' nb-closed'}`}>
            <div className="border-t border-[rgba(10,10,10,0.07)] pt-2 pb-1">
              {navLinks.map((link, i) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`nb-mobile-link${active === link.id ? ' nb-active' : ''}`}
                  style={{
                    borderBottom:
                      i < navLinks.length - 1
                        ? '1px solid rgba(10,10,10,0.06)'
                        : 'none',
                  }}
                >
                  <span>{link.name}</span>
                  {active === link.id && (
                    <span className="w-[5px] h-[5px] rounded-full bg-[#0a0a0a] inline-block" />
                  )}
                </a>
              ))}

              <a
                href="#contact"
                onClick={() => setIsOpen(false)}
                className="nb-cta flex justify-center w-full mt-4"
              >
                Let&apos;s Talk <ArrowIcon />
              </a>
            </div>
          </div>

          {/* Responsive helpers via inline style tag removed */}
        </nav>
      </div>
    </>
  );
};

export default Navbar;