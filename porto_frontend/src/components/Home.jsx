import React from 'react';
import '../assets/css/Home.css';

/*
 * Home — Portfolio Bagas
 * Direction : editorial luxury-tech, satu visual language dengan Navbar
 * Font      : Sora (sudah di-load di Navbar, tidak perlu import ulang)
 * Accent    : #2563eb (biru), #0a0a0a (dark), #f5f4f1 (warm off-white)
 */

/* ── Icon helpers ── */
const IconArrowDiag = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
    <path d="M1.5 9.5L9.5 1.5M9.5 1.5H3.5M9.5 1.5V7.5"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconArrowDown = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M6 1v10M6 11L2 7M6 11l4-4"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconUser = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none"
    stroke="rgba(10,10,10,0.2)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

/* ── Static data — sesuaikan atau ambil dari DB ── */
const TECH_TAGS   = ['React', 'Django', 'Python', 'IoT', 'PostgreSQL', 'ESP32', 'Arduino Uno', 'Rapsberry Pi'];
const STATS       = [
];

/* ════════════════════════════════════════════ */
const HomeSkeleton = () => (
  <>
    <section className="hm-section">
      <div className="hm-inner">
        <div className="hm-left">
          <div className="hm-skeleton" style={{ width: '200px', height: '28px', borderRadius: '100px', marginBottom: '2rem' }} />
          <div className="hm-skeleton" style={{ width: '100px', height: '18px', marginBottom: '0.4rem' }} />
          <div className="hm-skeleton" style={{ width: '85%', maxWidth: '400px', height: '64px', marginBottom: '1.6rem' }} />
          <div className="hm-skeleton" style={{ width: '280px', height: '20px', marginBottom: '1.5rem' }} />
          <div className="hm-skeleton" style={{ width: '100%', maxWidth: '30rem', height: '80px', marginBottom: '2rem' }} />
          <div style={{ display: 'flex', gap: '7px', marginBottom: '2.5rem' }}>
             {[1, 2, 3, 4, 5].map(i => <div key={i} className="hm-skeleton" style={{ width: '70px', height: '24px', borderRadius: '100px' }} />)}
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div className="hm-skeleton" style={{ width: '120px', height: '42px', borderRadius: '100px' }} />
            <div className="hm-skeleton" style={{ width: '120px', height: '42px' }} />
          </div>
        </div>
        <div className="hm-right">
           <div className="hm-skeleton" style={{ width: '100%', maxWidth: '360px', aspectRatio: '3/4', borderRadius: '2rem' }} />
        </div>
      </div>
    </section>
  </>
);

const Home = ({ profile }) => {
  if (!profile) {
    return <HomeSkeleton />;
  }

  const bio = profile.about
    || 'Passionate about building authentic products — elegantly bridging hardware and software into scalable, real-world solutions.';

  return (
    <>
      <section id="home" className="hm-section">
        {/* Ambient orbs */}
        <div className="hm-orb" style={{ width: 520, height: 520, background: 'radial-gradient(circle, #bfdbfe 0%, transparent 68%)', top: '-140px', right: '-100px', opacity: 0.5 }} />
        <div className="hm-orb" style={{ width: 380, height: 380, background: 'radial-gradient(circle, #fecdd3 0%, transparent 68%)', bottom: '-80px', left: '-80px', opacity: 0.38 }} />
        <div className="hm-orb" style={{ width: 260, height: 260, background: 'radial-gradient(circle, #bbf7d0 0%, transparent 68%)', top: '45%', left: '38%', opacity: 0.28 }} />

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
                Fullstack Developer <b>&amp;</b> IoT Engineer
              </span>
            </div>

            <p className="hm-bio">{bio}</p>

            <div className="hm-tags">
              {TECH_TAGS.map(tag => (
                <span key={tag} className="hm-tag">{tag}</span>
              ))}
            </div>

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
                Download CV <IconArrowDown />
              </a>
            </div>

            <div className="hm-stats">
              {STATS.map(s => (
                <div key={s.label}>
                  <div className="hm-stat-num">{s.num}<sup>+</sup></div>
                  <div className="hm-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT ── */}
          <div className="hm-right">
            <div className="hm-photo-wrap">
              <div className="hm-corner" />
              <div className="hm-corner-bl" />
              <div className="hm-photo-shadow" />

              <div className="hm-photo-frame">
                {profile.profile_picture_url ? (
                  <img src={profile.profile_picture_url} alt={profile.name} />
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
                <div className="hm-fc-value" style={{ color: '#15803d' }}>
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
    </>
  );
};

export default Home;