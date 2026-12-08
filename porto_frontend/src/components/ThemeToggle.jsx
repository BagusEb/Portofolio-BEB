import React from 'react';
import { useTheme } from './ThemeContext';

const Sun = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Moon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

const CSS = `
.theme-btn{display:inline-flex;align-items:center;justify-content:center;width:2.4rem;height:2.4rem;padding:0;border:1px solid rgba(10,10,10,.12);border-radius:50%;background:rgba(255,255,255,.7);color:#0a0a0a;cursor:pointer;transition:transform .3s,background .3s,color .3s,border-color .3s;-webkit-tap-highlight-color:transparent}
.theme-btn:hover{transform:rotate(18deg) scale(1.06);border-color:#2563eb;color:#2563eb}
.theme-btn svg{transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.theme-btn:active svg{transform:rotate(90deg) scale(.8)}
[data-theme='dark'] .theme-btn{border-color:rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#f5f4f1}
[data-theme='dark'] .theme-btn:hover{border-color:#60a5fa;color:#60a5fa}
@media (prefers-reduced-motion:reduce){.theme-btn,.theme-btn svg{transition:none}}
`;

const ThemeToggle = ({ className = '' }) => {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <>
      <style>{CSS}</style>
      <button
        type="button"
        onClick={toggle}
        className={`theme-btn ${className}`}
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={dark ? 'Light theme' : 'Dark theme'}
      >
        {dark ? <Sun /> : <Moon />}
      </button>
    </>
  );
};

export default ThemeToggle;