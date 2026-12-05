import React from 'react';
import ScrollReveal from './ScrollReveal';
import '../assets/css/About.css';

/*
 * About — Portfolio Bagas
 * Satu bahasa visual dengan Home: Sora, #2563eb / #0a0a0a / #f5f4f1,
 * kartu kaca putih, sudut biru.
 * Background: dari SiteBackground (sama dengan Home, dipasang di App.jsx).
 */

const AboutSkeleton = () => (
  <div className="ab-skel-wrap" aria-hidden="true">
    {[100, 92, 100, 78, 96, 60].map((w, i) => (
      <div key={i} className="ab-skeleton" style={{ width: `${w}%` }} />
    ))}
  </div>
);

const About = ({ profile }) => {
  const paragraphs = (profile?.about_me || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const hasLead = paragraphs.length > 1;

  return (
    <section id="about" className="ab-section">
      <div className="ab-inner">

        {/* ── Judul ── */}
        <div className="ab-top">
          <ScrollReveal className="ab-head">
            <div className="ab-label-row">
              <span className="ab-label-line" />
              <span className="ab-label">About me</span>
            </div>

            <h2 className="ab-title">
              My Story<span>.</span>
            </h2>
          </ScrollReveal>

          {/* ── Cerita ── */}
          <ScrollReveal delay={0.2} className="ab-story-col">
            <div className="ab-story">
              <span className="ab-corner" aria-hidden="true" />

              {profile ? (
                paragraphs.map((p, i) => (
                  <p key={i} className={hasLead && i === 0 ? 'ab-lead' : 'ab-text'}>
                    {p}
                  </p>
                ))
              ) : (
                <AboutSkeleton />
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default About;