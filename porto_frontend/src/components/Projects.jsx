import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../assets/css/ProjectsGrid.css';

/*
 * Projects — Accordion Gallery
 * Laptop : deretan panel tegak; panel yang disorot / diklik melebar dan menampilkan detail.
 * HP     : panel bertumpuk; ketuk panel untuk membukanya, yang lain menutup.
 */

const PER_PAGE = 5; // jumlah panel per halaman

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

      {/* Label saat panel menutup */}
      <div className="pg-rest" aria-hidden={active}>
        <span className="pg-num">{id}</span>
        <span className="pg-rest-title">{project.title}</span>
      </div>

      {/* Isi saat panel terbuka */}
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

const Projects = ({ projects = [] }) => {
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
    <section id="projects" className="pg-section">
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
    </section>
  );
};

export default Projects;