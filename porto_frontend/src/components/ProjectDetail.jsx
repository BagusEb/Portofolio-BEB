import { useParams, Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import '../assets/css/ProjectDetail.css';

/*
 * ProjectDetail — Portfolio Bagas
 * Semua gaya (termasuk animasi masuk) ada di ProjectDetail.css, tanpa Tailwind,
 * dengan tema terang & gelap yang sama seperti Home: variabel warna di .pd-main
 * dan [data-theme='dark'].
 */

const parseInlineStyles = (str) => {
  if (!str) return null;
  const parts = str.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1
      ? <strong key={i} className="pd-strong">{part}</strong>
      : part
  );
};

const renderFormattedText = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let currentList = [];

  const pushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="pd-list">
          {currentList.map((item, idx) => (
            <li key={idx} className="pd-li">
              <span className="pd-bullet" />
              <span>{parseInlineStyles(item)}</span>
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
      currentList.push(trimmedLine.substring(2));
    } else {
      pushList();
      if (trimmedLine) {
        elements.push(
          <p key={`p-${index}`} className="pd-p">
            {parseInlineStyles(trimmedLine)}
          </p>
        );
      }
    }
  });
  pushList();

  return <>{elements}</>;
};

const ChevronLeft = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const ArrowLeft = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
  </svg>
);

// jeda dihitung setelah tirai mulai terbuka
const delay = (seconds) => ({ animationDelay: `${0.65 + seconds}s` });

// Teks bergulir pelan secara otomatis; berhenti saat disorot, disentuh, atau difokuskan
const AutoScroll = ({ children }) => {
  const boxRef = useRef(null);
  const paused = useRef(false);

  useEffect(() => {
    const box = boxRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const SPEED = 22; // piksel per detik, naikkan bila ingin lebih cepat
    const WAIT = 2500; // jeda di awal dan di akhir (ms)
    let position = 0;
    let last = performance.now();
    let waitUntil = last + WAIT;
    let atEnd = false;
    let frame;

    const tick = (now) => {
      const elapsed = Math.min(now - last, 50);
      last = now;
      const max = box.scrollHeight - box.clientHeight;

      if (paused.current) {
        position = box.scrollTop; // lanjut dari posisi yang digulir pengunjung
        atEnd = false;
      } else if (max > 1 && now >= waitUntil) {
        if (atEnd) {
          position = 0;
          box.scrollTop = 0;
          atEnd = false;
          waitUntil = now + WAIT;
        } else {
          position = Math.min(position + (SPEED * elapsed) / 1000, max);
          box.scrollTop = position;
          if (position >= max) {
            atEnd = true;
            waitUntil = now + WAIT;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const pause = () => { paused.current = true; };
  const resume = () => { paused.current = false; };

  return (
    <div
      ref={boxRef}
      tabIndex={0}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onTouchStart={pause}
      onTouchEnd={resume}
      onTouchCancel={resume}
      onFocus={pause}
      onBlur={resume}
      className="pd-scroll"
    >
      {children}
    </div>
  );
};

const GitHubIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
  </svg>
);

const DocIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
  </svg>
);

const DemoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
  </svg>
);

// Daftar teknologi dipisah koma menjadi chip
const StackRow = ({ label, value }) => value ? (
  <div className="pd-stack-row">
    <span className="pd-stack-label">{label}</span>
    {value.split(',').map((item) => item.trim()).filter(Boolean).map((item, i) => (
      <span key={i} className="pd-chip">{item}</span>
    ))}
  </div>
) : null;

const ProjectDetail = ({ projects }) => {
  const { id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const proj = projects.find((e) => e.id.toString() === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!proj || !proj.images || proj.images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev === proj.images.length - 1 ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(interval);
  }, [proj]);

  if (!proj) return (
    <div className="pd-loading">
      <div className="pd-loading-inner">
        <div className="pd-spinner" />
        <p className="pd-loading-text">Loading...</p>
      </div>
    </div>
  );

  const goToImage = (index) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentImageIndex(index);
    setTimeout(() => setIsTransitioning(false), 400);
  };

  const goToNext = () => {
    goToImage(currentImageIndex === proj.images.length - 1 ? 0 : currentImageIndex + 1);
  };

  const goToPrev = () => {
    goToImage(currentImageIndex === 0 ? proj.images.length - 1 : currentImageIndex - 1);
  };

  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) goToNext();
    if (distance < -minSwipeDistance) goToPrev();
  };

  const hasImages = proj.images && proj.images.length > 0;
  const hasLinks = proj.github_link || proj.doc_link || proj.demo_link;

  return (
    <main key={id} className="pd-main">
      <div className="pd-curtain" aria-hidden="true">
        <strong>{proj.title}</strong>
        <span />
      </div>

      {/* Back Button */}
      <div className="pd-rise pd-back-wrap" style={delay(0)}>
        <Link to="/" className="pd-back">
          <span className="pd-back-ico">
            <ArrowLeft />
          </span>
          Back to Portfolio
        </Link>
      </div>

      {/* Laptop: foto kiri, deskripsi kanan. HP: foto di atas, deskripsi di bawah. */}
      <div className={hasImages ? 'pd-grid' : 'pd-single'}>

        {/* KIRI: foto (tetap terlihat saat deskripsi di-scroll) */}
        {hasImages && (
          <div className="pd-photo-col">
            <div
              className="pd-photo"
              style={delay(0.22)}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {/* Render all images for crossfade and preloading */}
              {proj.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img.image_url}
                  alt={`${proj.title} slide ${idx + 1}`}
                  className={`pd-img${idx === currentImageIndex ? ' is-active' : ''}`}
                />
              ))}

              {/* Gradien gelap tipis di bawah */}
              {proj.images.length > 1 && <div className="pd-shade" />}

              {proj.images.length > 1 && (
                <>
                  {/* Prev / Next Buttons */}
                  <button
                    onClick={goToPrev}
                    className="pd-nav pd-nav-prev"
                    aria-label="Previous image"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    onClick={goToNext}
                    className="pd-nav pd-nav-next"
                    aria-label="Next image"
                  >
                    <ChevronRight />
                  </button>

                  {/* Dot Indicators */}
                  <div className="pd-dots">
                    {proj.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => goToImage(idx)}
                        className={`pd-dot${idx === currentImageIndex ? ' is-active' : ''}`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  {/* Image counter */}
                  <div className="pd-count">
                    {currentImageIndex + 1} / {proj.images.length}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* KANAN: judul dan deskripsi */}
        <div className="pd-info">
          {/* Header */}
          <header className="pd-rise pd-header" style={delay(0.1)}>
            <div className="pd-label-row">
              <span className="pd-label-line" />
              <span className="pd-label">Project</span>
            </div>
            <h1 className="pd-title">
              {proj.title}<span>.</span>
            </h1>
            <div className="pd-stack">
              <StackRow label="SW" value={proj.software_stack} />
              <StackRow label="HW" value={proj.hardware_stack} />
            </div>
            {hasLinks && (
              <div className="pd-links">
                {proj.github_link && (
                  <a href={proj.github_link} target="_blank" rel="noopener noreferrer" className="pd-link pd-link-repo">
                    <GitHubIcon /> Repository
                  </a>
                )}
                {proj.doc_link && (
                  <a href={proj.doc_link} target="_blank" rel="noopener noreferrer" className="pd-link pd-link-doc">
                    <DocIcon /> Document
                  </a>
                )}
                {proj.demo_link && (
                  <a href={proj.demo_link} target="_blank" rel="noopener noreferrer" className="pd-link pd-link-demo">
                    <DemoIcon /> Live Demo
                  </a>
                )}
              </div>
            )}
          </header>

          {/* Description Card */}
          {/* div, bukan section, supaya background kartu tidak dibuat transparan */}
          <div className="pd-rise pd-card" style={delay(0.34)}>
            <span className="pd-corner" />
            <div className="pd-card-head">
              <div className="pd-card-bar" />
              <h3 className="pd-card-title">Project Details</h3>
            </div>
            <AutoScroll key={proj.id}>
              {renderFormattedText(proj.description)}
            </AutoScroll>
          </div>

        </div>
      </div>
    </main>
  );
};

export default ProjectDetail;