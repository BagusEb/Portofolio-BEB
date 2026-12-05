import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ScrollReveal from './ScrollReveal';

// Helper to format date to "Mon YYYY" (e.g., "Sep 2025")
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

// Cahaya biru mengikuti kursor / jari di dalam kartu
const handlePointerMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

// Garis timeline terisi mengikuti posisi scroll
const Timeline = ({ children }) => {
  const wrapRef = useRef(null);
  const fillRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const rect = wrapRef.current.getBoundingClientRect();
      const progress = (window.innerHeight * 0.65 - rect.top) / rect.height;
      fillRef.current.style.height = `${Math.min(Math.max(progress, 0), 1) * 100}%`;
    };
    const observer = new ResizeObserver(update);
    observer.observe(wrapRef.current);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative pl-8 md:pl-12">
      <div className="absolute left-[7px] top-0 bottom-0 w-[2px] bg-blue-600/15">
        <div ref={fillRef} className="w-full bg-blue-600" />
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
};

const Experience = ({ experiences }) => {
  return (
    <section id="experience" className="w-full px-6 md:px-12 py-16 scroll-mt-20 font-['Sora',sans-serif]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10 md:gap-16">

        {/* Judul (sticky di laptop) */}
        <div className="w-full md:w-1/3 md:sticky md:top-32 md:self-start">
          <ScrollReveal>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-9 h-[2px] bg-blue-600" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
                Experience
              </span>
            </div>
            <h2 className="text-4xl md:text-6xl font-extrabold text-[#0a0a0a] tracking-tighter">
              Career Path<span className="text-blue-600">.</span>
            </h2>
          </ScrollReveal>
        </div>

        {/* Daftar pengalaman */}
        <div className="w-full md:w-2/3">
          {experiences && experiences.length > 0 ? (
            <Timeline>
              {experiences.map((exp, index) => (
                <ScrollReveal key={exp.id} delay={0.1 * index}>
                  <div className="relative">
                    {/* Titik timeline: hijau berdenyut bila masih berjalan */}
                    <span
                      className={`absolute -left-8 md:-left-12 top-10 w-4 h-4 rounded-full border-4 border-[#f5f4f1] ${
                        exp.end_date ? 'bg-blue-600' : 'bg-green-600 animate-pulse'
                      }`}
                    />

                    <article
                      onPointerMove={handlePointerMove}
                      className="group relative overflow-hidden rounded-3xl bg-white/80 border border-white p-7 md:p-9 shadow-[0_20px_50px_rgba(10,10,10,0.07)] transition duration-300 hover:-translate-y-1 hover:border-blue-200"
                    >
                      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(320px_circle_at_var(--mx)_var(--my),rgba(37,99,235,0.12),transparent_70%)]" />
                      <span className="absolute top-0 left-0 w-11 h-11 rounded-tl-3xl border-t-[3px] border-l-[3px] border-blue-600" />

                      <div className="relative">
                        <span className="inline-block mb-4 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
                          {formatDate(exp.start_date)} &mdash; {exp.end_date ? formatDate(exp.end_date) : 'Present'}
                        </span>
                        <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#0a0a0a]">
                          {exp.role}
                        </h3>
                        <p className="mt-1 font-semibold text-blue-600">{exp.company}</p>
                        <p className="mt-4 leading-[1.8] text-gray-600">
                          {exp.summary || 'Click detail to view the complete job description for this role.'}
                        </p>
                        <Link
                          to={`/experience/${exp.id}`}
                          className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#0a0a0a] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                        >
                          View Details <span aria-hidden="true">↗</span>
                        </Link>
                      </div>
                    </article>
                  </div>
                </ScrollReveal>
              ))}
            </Timeline>
          ) : (
            <p className="py-10 text-sm font-bold uppercase tracking-widest text-gray-400">
              No experience data available yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Experience;