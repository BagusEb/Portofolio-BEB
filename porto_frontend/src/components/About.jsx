import React, { useEffect, useRef } from 'react';
import ScrollReveal from './ScrollReveal';
import puLogo from '../assets/img/President-university.png';
import '../assets/css/About.css';

/*
 * About — Portfolio Bagas
 * Satu bahasa visual dengan Home: Sora, #2563eb / #0a0a0a / #f5f4f1,
 * kartu kaca putih, sudut biru. Background ditangani SiteBackground.jsx.
 */

const IconCap = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 9l10-5 10 5-10 5L2 9z" />
    <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
    <path d="M22 9v6" />
  </svg>
);

/* ── Pendidikan — ISI DENGAN DATAMU ──
 * period : kosongkan ('') bila tidak ingin menampilkan tahun
 * gpa    : mis. '3.75'
 */
const EDUCATION = {
  logo: puLogo,
  school: 'President University',
  degree: 'B.Sc.',
  degreeFull: 'Bachelor of Science',
  major: 'Infomatics',
  period: '2023 — 2026',
  gpa: '3.78',
  gpaScale: '4.00',
  summary:
    'Information Technology graduate with a B.Sc. in Computing, specializing in IoT. Experienced in IoT systems and software development, with an interest in applying technology to real-world problems.',
};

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

const sectionRef = useRef(null);

// Animasi masuk: jalan sekali saat About pertama kali terlihat
useEffect(() => {
  const el = sectionRef.current;
  if (!el) return undefined;
  el.classList.add('ab-ready');
  if (!('IntersectionObserver' in window)) {
    el.classList.add('ab-in');
    return undefined;
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('ab-in');
        observer.disconnect();
      }
    },
    { threshold: 0.15 }
  );
  observer.observe(el);
  return () => observer.disconnect();
}, []);

  return (
    <section id="about" ref={sectionRef} className="ab-section">
      <div className="ab-inner">
        <div className="ab-top">

          {/* ── Judul + Education ── */}
          <ScrollReveal className="ab-head">
            <div className="ab-label-row">
              <span className="ab-label-line" />
              <span className="ab-label">About me</span>
            </div>

            <h2 className="ab-title">
              My Story<span>.</span>
            </h2>

            <div className="ab-edu">
              <div className="ab-edu-heading">
                <IconCap />
                <span>Education</span>
                <span className="ab-edu-rule" />
              </div>

              <div className="ab-edu-row">
                <img
                  className="ab-edu-logo"
                  src={EDUCATION.logo}
                  alt={`${EDUCATION.school} logo`}
                />
                <div className="ab-edu-info">
                  <div className="ab-edu-school">{EDUCATION.school}</div>
                  {EDUCATION.period && (
                    <div className="ab-edu-period">{EDUCATION.period}</div>
                  )}
                </div>
              </div>

              <div className="ab-edu-degree">
                {EDUCATION.degreeFull} <span>({EDUCATION.degree})</span>
                {EDUCATION.major && <> — {EDUCATION.major}</>}
              </div>
              <div className="ab-edu-gpa">
                GPA <b>{EDUCATION.gpa}</b> / {EDUCATION.gpaScale}
              </div>

              <p className="ab-edu-summary">{EDUCATION.summary}</p>
            </div>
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