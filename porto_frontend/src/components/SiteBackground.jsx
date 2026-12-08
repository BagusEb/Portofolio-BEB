import { useTheme } from './ThemeContext';
import GhostFibers from './GhostFibers';
import LightRays from './LightRays';

/*
 * SiteBackground — satu background untuk SEMUA page. Pasang sekali di App.jsx.
 *   Tema terang : Ghost Fibers (serat abu-abu)   -> GhostFibers.jsx
 *   Tema gelap  : Light Rays (berkas cahaya)      -> LightRays.jsx
 * Warna dasar halaman (terang / gelap) juga diatur di sini, tidak bergantung pada Tailwind.
 */

const BASE_CSS = `
html[data-theme] .site-root { background-color: #f5f4f1; color: #111827; transition: background-color .5s, color .5s; }
html[data-theme='dark'] .site-root { background-color: #0a0a0a; color: #f3f4f6; }
.site-root main, .site-root section { background: transparent !important; }
`;

const SiteBackground = () => {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  return (
    <>
      <style>{BASE_CSS}</style>
      <div
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }}
      >
        {dark ? (
          <LightRays
            key="rays"
            raysOrigin="top-center"
            raysColor="#e5e7eb"
            raysSpeed={0.8}
            lightSpread={0.6}
            rayLength={2.6}
            rayDensity={1}
            raySharpness={0.35}
            glow={0.6}
            haze={0.3}
            atmosphere={0}
            saturation={0}
            intensity={0.9}
            followMouse
            mouseInfluence={0.1}
            cursorShadow
            clickPulse
          />
        ) : (
          <GhostFibers
            key="fibers"
            lightMode
            glowColor="#6b7280"
            secondaryColor="#9ca3af"
            gradient="along"
            speed={0.5}
            threads={72}
            layers={3}
            thickness={1}
            fiberStyle="dots"
            particles={0.5}
            sparkle={0.4}
            depthOfField={0.85}
            vignette={0.3}
            grain={0.04}
            hoverEffect="focus"
            mouseInteraction
            pulseOnClick
          />
        )}
      </div>
    </>
  );
};

export default SiteBackground;