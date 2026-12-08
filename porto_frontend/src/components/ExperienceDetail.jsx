import { useParams, Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import '../assets/css/ExperienceDetail.css';

/*
 * ExperienceDetail — Portfolio Bagas
 * Semua gaya (termasuk animasi masuk) ada di ExperienceDetail.css, tanpa Tailwind,
 * dengan tema terang & gelap yang sama seperti Home: variabel warna di .xd-main
 * dan [data-theme='dark'].
 */

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const parseInlineStyles = (str) => {
  if (!str) return null;
  const parts = str.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1
      ? <strong key={i} className="xd-strong">{part}</strong>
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
        <ul key={`list-${elements.length}`} className="xd-list">
          {currentList.map((item, idx) => (
            <li key={idx} className="xd-li">
              <span className="xd-bullet" />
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
          <p key={`p-${index}`} className="xd-p">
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
      className="xd-scroll"
    >
      {children}
    </div>
  );
};

const ExperienceDetail = ({ experiences }) => {
  const { id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const exp = experiences.find((e) => e.id.toString() === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!exp || !exp.images || exp.images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev === exp.images.length - 1 ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(interval);
  }, [exp]);

  if (!exp) return (
    <div className="xd-loading">
      <div className="xd-loading-inner">
        <div className="xd-spinner" />
        <p className="xd-loading-text">Loading...</p>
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
    goToImage(currentImageIndex === exp.images.length - 1 ? 0 : currentImageIndex + 1);
  };

  const goToPrev = () => {
    goToImage(currentImageIndex === 0 ? exp.images.length - 1 : currentImageIndex - 1);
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

  const hasImages = exp.images && exp.images.length > 0;

  return (
    <main key={id} className="xd-main">
      <div className="xd-curtain" aria-hidden="true">
        <strong>{exp.role}</strong>
        <span />
      </div>

      {/* Back Button */}
      <div className="xd-rise xd-back-wrap" style={delay(0)}>
        <Link to="/" className="xd-back">
          <span className="xd-back-ico">
            <ArrowLeft />
          </span>
          Back to Portfolio
        </Link>
      </div>

      {/* Laptop: foto kiri, deskripsi kanan. HP: foto di atas, deskripsi di bawah. */}
      <div className={hasImages ? 'xd-grid' : 'xd-single'}>

        {/* KIRI: foto (tetap terlihat saat deskripsi di-scroll) */}
        {hasImages && (
          <div className="xd-photo-col">
            <div
              className="xd-photo"
              style={delay(0.22)}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {/* Render all images for crossfade and preloading */}
              {exp.images.map((img, idx) => (
                <img
                  key={idx}
                  src={img.image_url}
                  alt={`Documentation ${idx + 1}`}
                  className={`xd-img${idx === currentImageIndex ? ' is-active' : ''}`}
                />
              ))}

              {/* Gradien gelap tipis di bawah */}
              {exp.images.length > 1 && <div className="xd-shade" />}

              {exp.images.length > 1 && (
                <>
                  {/* Prev / Next Buttons */}
                  <button
                    onClick={goToPrev}
                    className="xd-nav xd-nav-prev"
                    aria-label="Previous image"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    onClick={goToNext}
                    className="xd-nav xd-nav-next"
                    aria-label="Next image"
                  >
                    <ChevronRight />
                  </button>

                  {/* Dot Indicators */}
                  <div className="xd-dots">
                    {exp.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => goToImage(idx)}
                        className={`xd-dot${idx === currentImageIndex ? ' is-active' : ''}`}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  {/* Image counter */}
                  <div className="xd-count">
                    {currentImageIndex + 1} / {exp.images.length}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* KANAN: judul dan deskripsi */}
        <div className="xd-info">
          {/* Header */}
          <header className="xd-rise xd-header" style={delay(0.1)}>
            <div className="xd-company-row">
              <span className="xd-company-line" />
              <span className="xd-company">{exp.company}</span>
            </div>
            <h1 className="xd-title">
              {exp.role}<span>.</span>
            </h1>
            <span className="xd-date">
              {formatDate(exp.start_date)} &mdash; {exp.end_date ? formatDate(exp.end_date) : 'Present'}
            </span>
          </header>

          {/* Description Card */}
          {/* div, bukan section, supaya background kartu tidak dibuat transparan */}
          <div className="xd-rise xd-card" style={delay(0.34)}>
            <span className="xd-corner" />
            <div className="xd-card-head">
              <div className="xd-card-bar" />
              <h3 className="xd-card-title">About the Role</h3>
            </div>
            <AutoScroll key={exp.id}>
              {renderFormattedText(exp.description)}
            </AutoScroll>
          </div>

        </div>
      </div>
    </main>
  );
};

export default ExperienceDetail;