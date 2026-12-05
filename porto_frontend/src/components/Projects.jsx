import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../assets/css/ProjectsGrid.css';

// Kartu miring mengikuti kursor + cahaya biru (hanya untuk mouse)
const handlePointerMove = (e) => {
  if (e.pointerType !== 'mouse') return;
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  card.style.setProperty('--mx', `${x * 100}%`);
  card.style.setProperty('--my', `${y * 100}%`);
  card.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
  card.style.setProperty('--ry', `${(x - 0.5) * 6}deg`);
};

const handlePointerLeave = (e) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};

const ProjectCard = ({ project, number, order }) => {
  const image = project.images?.[0]?.image_url || project.image_url;

  return (
    <Link
      to={`/project/${project.id}`}
      className="pg-card"
      style={{ animationDelay: `${order * 0.08}s` }}
    >
      <article className="pg-card-inner" onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
        <div className="pg-media">
          {image ? <img src={image} alt={project.title} loading="lazy" /> : <span>No Image</span>}
          <span className="pg-number">{String(number).padStart(2, '0')}</span>
        </div>

        <div className="pg-body">
          <h3 className="pg-card-title">{project.title}</h3>
          <p className="pg-desc">{project.summary || project.description}</p>

          <dl className="pg-stack">
            {project.software_stack && (
              <div><dt>SW</dt><dd>{project.software_stack}</dd></div>
            )}
            {project.hardware_stack && (
              <div><dt>HW</dt><dd>{project.hardware_stack}</dd></div>
            )}
          </dl>

          <span className="pg-more">View Details <span aria-hidden="true">↗</span></span>
        </div>
      </article>
    </Link>
  );
};

const SMOOTHNESS = 110; // ms; makin besar makin lembut (tapi makin terasa tertinggal)
const SCROLL_LENGTH = 1.3; // makin besar, kartu bergeser makin pelan

// HP: scroll ke bawah menggeser kartu ke samping, lalu halaman lanjut seperti biasa
const HorizontalScroll = ({ header, count, children }) => {
  const areaRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    const area = areaRef.current;
    const track = trackRef.current;
    const sticky = track.parentElement;
    let distance = 0;
    let target = 0; // posisi sesuai scroll
    let current = null; // posisi yang sedang tampil
    let frame = 0;
    let last = 0;

    const render = () => {
      track.style.transform = `translate3d(${-current}px, 0, 0)`;
      barRef.current.style.transform = `scaleX(${distance ? current / distance : 1})`;
    };

    // meluncur halus menuju target; berhenti sendiri bila sudah sampai
    const animate = (now) => {
      const elapsed = last ? Math.min(now - last, 50) : 16;
      last = now;
      current += (target - current) * (1 - Math.exp(-elapsed / SMOOTHNESS));
      if (Math.abs(target - current) < 0.5) current = target;
      render();
      if (current === target) {
        frame = 0;
        last = 0;
      } else {
        frame = requestAnimationFrame(animate);
      }
    };

    const move = () => {
      target = Math.min(Math.max(-area.getBoundingClientRect().top / SCROLL_LENGTH, 0), distance);
      if (current === null) {
        current = target;
        render();
      } else if (!frame) {
        frame = requestAnimationFrame(animate);
      }
    };

    const measure = () => {
      distance = Math.max(track.scrollWidth - track.clientWidth, 0);
      area.style.height = `${sticky.offsetHeight + distance * SCROLL_LENGTH}px`;
      move();
    };

    const onScroll = () => move();

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(sticky);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [count]);

  return (
    <div ref={areaRef}>
      <div className="pg-sticky">
        {header}
        <div ref={trackRef} className="pg-track">{children}</div>
        <div className="pg-progress" aria-hidden="true"><span ref={barRef} /></div>
      </div>
    </div>
  );
};

// geser menyamping hanya di HP yang layarnya cukup tinggi
const MOBILE = '(max-width: 639px) and (min-height: 600px)';

const Projects = ({ projects = [] }) => {
  const [page, setPage] = useState(0);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE).matches);

  useEffect(() => {
    const query = window.matchMedia(MOBILE);
    const update = (e) => {
      setIsMobile(e.matches);
      setPage(0);
    };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const perPage = isMobile ? Math.max(projects.length, 1) : 6;
  const totalPages = Math.ceil(projects.length / perPage);
  const current = Math.min(page, Math.max(0, totalPages - 1));
  const start = current * perPage;
  const visible = projects.slice(start, start + perPage);

  const goTo = (next) => {
    setPage(next);
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  const header = (
    <header className="pg-header">
      <div>
        <span className="pg-label">Projects</span>
        <h2 className="pg-title">Featured Work<span>.</span></h2>
      </div>
      <p className="pg-sub">
        A curated selection of projects that integrate hardware &amp; software into real-world solutions.
      </p>
    </header>
  );

  const cards = visible.map((project, i) => (
    <ProjectCard key={project.id} project={project} number={start + i + 1} order={i} />
  ));

  if (isMobile && visible.length > 0) {
    return (
      <section id="projects" className="pg-section pg-section-slide">
        <HorizontalScroll header={header} count={cards.length}>{cards}</HorizontalScroll>
      </section>
    );
  }

  return (
    <section id="projects" className="pg-section">
      {header}

      {visible.length === 0 ? (
        <p className="pg-empty">No projects added yet.</p>
      ) : (
        <div className="pg-grid">{cards}</div>
      )}

      {totalPages > 1 && (
        <nav className="pg-pagination" aria-label="Project pages">
          <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0}>Prev</button>
          <span>{current + 1} / {totalPages}</span>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current === totalPages - 1}>Next</button>
        </nav>
      )}
    </section>
  );
};

export default Projects;
