import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../assets/css/Projects.css';

/* ─────────────────────────────────────────────
   Projects — Editorial Luxury-Tech
   Font    : Sora
   BG      : Transparent (inherits #f5f4f1)
   Theme   : Pure Monochrome (Black & White)
───────────────────────────────────────────── */

const IconArrowDiag = () => (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
    <path d="M1.5 9.5L9.5 1.5M9.5 1.5H3.5M9.5 1.5V7.5"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NoImage = () => (
  <>
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
      strokeWidth={1} stroke="currentColor" width="26" height="26">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5
           1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5
           0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5
           1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0
           1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
    <span>No Image</span>
  </>
);

const ProjectCard = ({ project, localIndex, globalIndex, hoveredIndex, onEnter, onLeave, isMobile, total }) => {
  const center = (Math.min(total, 8) - 1) / 2;
  const offset = localIndex - center;
  const isHovered = hoveredIndex === localIndex;
  const imgSrc = project.images?.[0]?.image_url || project.image_url || null;

  // Adjusted fan math for the larger card sizes
  let tx = offset * 105;
  let ty = offset * offset * 16;
  let rot = offset * 5.5;
  let z = Math.round(30 - Math.abs(offset) * 10);
  let sc = 1;

  if (!isMobile) {
    if (isHovered) { sc = 1.05; ty = -60; rot = 0; z = 50; }
    else if (hoveredIndex !== null) { tx += (localIndex - hoveredIndex) > 0 ? 80 : -80; }
  }

  const cardInner = (
    <>
      <div className="pj-card-corner" />
      <div className="pj-card-img-wrap">
        {imgSrc
          ? <img src={imgSrc} alt={project.title} className="pj-card-img" />
          : <div className="pj-card-no-img"><NoImage /></div>
        }
        <span className="pj-card-idx">{String(globalIndex + 1).padStart(2, '0')}</span>
      </div>
      <div className="pj-card-body">
        <h3 className="pj-card-title">{project.title}</h3>
        <p className="pj-card-desc">{project.description}</p>
      </div>
      <div className="pj-card-footer">
        <span className="pj-card-tech">{project.tech_stack}</span>
        <Link to={`/project/${project.id}`} className="pj-card-link" title="View Detail">
          <IconArrowDiag />
        </Link>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <div
        className="pj-card-mobile"
        onMouseEnter={() => onEnter(localIndex)}
        onMouseLeave={onLeave}
      >
        {cardInner}
      </div>
    );
  }

  return (
    <div
      className="pj-card"
      onMouseEnter={() => onEnter(localIndex)}
      onMouseLeave={onLeave}
      style={{
        transform: `translateX(${tx}px) translateY(${ty}px) rotate(${rot}deg) scale(${sc})`,
        zIndex: z,
      }}
    >
      {cardInner}
    </div>
  );
};

const Projects = ({ projects = [] }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    setIsMobile(mq.matches);
    const h = (e) => {
      setIsMobile(e.matches);
      setCurrentPage(0);
    };
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

  const itemsPerPage = isMobile ? 3 : 8;
  const totalPages = Math.ceil(projects.length / itemsPerPage);
  const safePage = Math.min(currentPage, Math.max(0, totalPages - 1));
  const startIndex = safePage * itemsPerPage;
  const display = projects.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    const section = document.getElementById('projects');
    if (section) {
      // Add a slight delay to ensure render is complete before scrolling
      setTimeout(() => {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  };

  return (
    <>
      <section id="projects" className="pj-section">

        {/* Ambient orbs — changed to monochrome/white glows for premium feel */}
        <div className="pj-orb" style={{
          width: 480, height: 480,
          background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 68%)',
          top: '-120px', right: '-80px', opacity: 0.55,
        }} />
        <div className="pj-orb" style={{
          width: 340, height: 340,
          background: 'radial-gradient(circle, rgba(200,200,200,0.3) 0%, transparent 68%)',
          bottom: '-60px', left: '-60px', opacity: 0.4,
        }} />
        <div className="pj-orb" style={{
          width: 220, height: 220,
          background: 'radial-gradient(circle, rgba(255,255,255,0.5) 0%, transparent 68%)',
          top: '55%', left: '42%', opacity: 0.28,
        }} />

        <div className="pj-inner">

          <h2 className="pj-title">
            Featured <span className="pj-title-accent">Projects</span>
          </h2>

          <p className="pj-sub">
            Explore a curated selection of projects that integrate
            hardware &amp; software into real-world solutions.
          </p>

          {/* Cards */}
          {display.length === 0 ? (
            <p className="pj-empty">No projects added yet.</p>
          ) : isMobile ? (
            <div className="pj-grid">
              {display.map((project, i) => (
                <ProjectCard
                  key={project.id} project={project}
                  localIndex={i} globalIndex={startIndex + i}
                  hoveredIndex={hoveredIndex}
                  onEnter={setHoveredIndex}
                  onLeave={() => setHoveredIndex(null)}
                  isMobile total={display.length}
                />
              ))}
            </div>
          ) : (
            <div className="pj-fan-stage">
              {display.map((project, i) => (
                <ProjectCard
                  key={project.id} project={project}
                  localIndex={i} globalIndex={startIndex + i}
                  hoveredIndex={hoveredIndex}
                  onEnter={setHoveredIndex}
                  onLeave={() => setHoveredIndex(null)}
                  isMobile={false} total={display.length}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pj-pagination">
              <button 
                className="pj-page-btn" 
                onClick={() => handlePageChange(Math.max(0, safePage - 1))}
                disabled={safePage === 0}
              >
                Prev
              </button>
              <div className="pj-page-dots">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <span 
                    key={idx} 
                    className={`pj-page-dot ${idx === safePage ? 'active' : ''}`}
                    onClick={() => handlePageChange(idx)}
                  />
                ))}
              </div>
              <button 
                className="pj-page-btn" 
                onClick={() => handlePageChange(Math.min(totalPages - 1, safePage + 1))}
                disabled={safePage === totalPages - 1}
              >
                Next
              </button>
            </div>
          )}

          {!isMobile && display.length > 0 && (
            <div className="pj-hint">
              <span className="pj-hint-line" />
              Hover cards to view details
              <span className="pj-hint-line" />
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Projects;