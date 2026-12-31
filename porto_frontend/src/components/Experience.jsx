import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ScrollReveal from './ScrollReveal';
import '../assets/css/Experience.css';

/*
 * Experience — Portfolio Bagas
 * Semua gaya ada di Experience.css (tanpa Tailwind), dengan tema terang & gelap
 * yang sama seperti Home: variabel warna di .ex-section + [data-theme='dark'].
 *
 * Di HP ringkasan (summary) disembunyikan; sebagai gantinya kartu menampilkan
 * lama bekerja + tombol panah, dan seluruh kartu bisa diketuk untuk membuka detail.
 */

// Helper to format date to "Mon YYYY" (e.g., "Sep 2025")
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

// Lama bekerja, mis. "1 yr 4 mos" (bulan mulai ikut dihitung). Kosong bila tanggal tidak terbaca.
const formatDuration = (start, end) => {
  const from = new Date(start);
  const to = end ? new Date(end) : new Date();
  if (isNaN(from.getTime()) || isNaN(to.getTime())) return '';

  const months = Math.max((to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth()) + 1, 1);
  const years = Math.floor(months / 12);
  const rest = months % 12;

  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
  return parts.join(' ');
};

// Cahaya mengikuti kursor / jari di dalam kartu
const handlePointerMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

const ClockIcon = () => (
  <svg
    className="ex-clock"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

// Logo perusahaan — mengikuti bentuk gambar aslinya (tanpa kotak), tampil di samping Role.
// Jika link kosong / rusak, tidak ditampilkan sama sekali.
const CompanyLogo = ({ src, name }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) return null;

  return (
    <img
      src={src}
      alt={`${name} logo`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="ex-logo"
    />
  );
};

// Jejak kaki kucing — menyala satu per satu mengikuti posisi scroll
const PAW_GAP = 46; // jarak antar jejak (px)

const Paw = ({ lit, current, index }) => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    style={{
      transform: `rotate(${180 + (index % 2 ? 14 : -14)}deg) scale(${lit ? 1 : 0.55})`,
    }}
    className={`ex-paw${lit ? ' is-lit' : ''}${current ? ' is-current' : ''}`}
    fill="currentColor"
  >
    <ellipse cx="12" cy="16.2" rx="5.6" ry="4.6" />
    <ellipse cx="4.6" cy="10.4" rx="2.3" ry="3" transform="rotate(-18 4.6 10.4)" />
    <ellipse cx="9.2" cy="5.6" rx="2.3" ry="3.1" transform="rotate(-6 9.2 5.6)" />
    <ellipse cx="14.8" cy="5.6" rx="2.3" ry="3.1" transform="rotate(6 14.8 5.6)" />
    <ellipse cx="19.4" cy="10.4" rx="2.3" ry="3" transform="rotate(18 19.4 10.4)" />
  </svg>
);

// Jejak kaki kucing berjalan turun mengikuti scroll
const Timeline = ({ children }) => {
  const wrapRef = useRef(null);
  const [count, setCount] = useState(0); // jumlah jejak yang ada
  const [lit, setLit] = useState(0); // jumlah jejak yang menyala

  useEffect(() => {
    const update = () => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      const total = Math.max(Math.floor(rect.height / PAW_GAP), 1);
      const reached = Math.min(Math.max(window.innerHeight * 0.65 - rect.top, 0), rect.height);
      setCount((c) => (c === total ? c : total));
      const n = Math.min(Math.floor(reached / PAW_GAP), total);
      setLit((l) => (l === n ? l : n));
    };
    const observer = new ResizeObserver(update);
    observer.observe(wrapRef.current);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div ref={wrapRef} className="ex-timeline">
      {/* Jejak kaki (tengah garis = tengah titik timeline) */}
      <div className="ex-paws" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className="ex-paw-slot"
            style={{ top: i * PAW_GAP + 8, left: i % 2 ? 5 : -3 }}
          >
            <Paw index={i} lit={i < lit} current={i === lit - 1} />
          </span>
        ))}
      </div>
      <div className="ex-items">{children}</div>
    </div>
  );
};

// Skeleton saat data belum datang (experiences = null / undefined)
const ExperienceSkeleton = () => (
  <div className="ex-sk-list" aria-hidden="true">
    {[1, 2].map((i) => (
      <div key={i} className="ex-sk-card">
        <div className="ex-sk ex-sk-pill" />
        <div className="ex-sk ex-sk-title" />
        <div className="ex-sk ex-sk-company" />
        <div className="ex-sk-lines">
          <div className="ex-sk ex-sk-line" />
          <div className="ex-sk ex-sk-line ex-sk-line-short" />
        </div>
      </div>
    ))}
  </div>
);

const Experience = ({ experiences }) => {
  const isLoading = experiences === null || experiences === undefined;

  return (
    <section id="experience" className="ex-section">
      <div className="ex-inner">

        {/* Judul (sticky di laptop) */}
        <div className="ex-head">
          <ScrollReveal>
            <div className="ex-label-row">
              <span className="ex-label-line" />
              <span className="ex-label">Experience</span>
            </div>
            <h2 className="ex-title">
              Career Path<span>.</span>
            </h2>
          </ScrollReveal>
        </div>

        {/* Daftar pengalaman */}
        <div className="ex-list">
          {isLoading ? (
            <ExperienceSkeleton />
          ) : experiences.length > 0 ? (
            <Timeline>
              {experiences.map((exp, index) => {
                const duration = formatDuration(exp.start_date, exp.end_date);

                return (
                  <ScrollReveal key={exp.id} delay={0.1 * index}>
                    <div className="ex-item">
                      {/* Titik timeline: hijau berdenyut bila masih berjalan */}
                      <span className={`ex-dot ${exp.end_date ? 'is-done' : 'is-live'}`} />

                      <article onPointerMove={handlePointerMove} className="ex-card">
                        <div className="ex-spot" />
                        <span className="ex-corner" />

                        <div className="ex-card-body">
                          {/* Tanggal */}
                          <span className="ex-date">
                            {formatDate(exp.start_date)} &mdash; {exp.end_date ? formatDate(exp.end_date) : 'Present'}
                          </span>

                          {/* Logo di samping Role & perusahaan */}
                          <div className="ex-role-row">
                            <CompanyLogo src={exp.logo_url} name={exp.company} />
                            <div className="ex-role-text">
                              <h3 className="ex-role">{exp.role}</h3>
                              <p className="ex-company">{exp.company}</p>
                            </div>
                          </div>

                          {/* Ringkasan: hanya tampil di laptop / desktop */}
                          <p className="ex-summary">
                            {exp.summary || 'Click detail to view the complete job description for this role.'}
                          </p>

                          {/* Footer: di HP berisi lama bekerja + tombol panah (seluruh kartu bisa diketuk) */}
                          <div className="ex-foot">
                            {duration && (
                              <span className="ex-duration">
                                <ClockIcon />
                                {duration}
                              </span>
                            )}
                            <Link to={`/experience/${exp.id}`} className="ex-btn">
                              <span className="ex-btn-text">View Details</span>
                              <span aria-hidden="true">↗</span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    </div>
                  </ScrollReveal>
                );
              })}
            </Timeline>
          ) : (
            <p className="ex-empty">No experience data available yet.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Experience;