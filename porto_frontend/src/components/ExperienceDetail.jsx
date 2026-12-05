import { useParams, Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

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
      ? <strong key={i} className="font-semibold text-gray-900">{part}</strong>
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
        <ul key={`list-${elements.length}`} className="list-none pl-0 mb-5 space-y-3">
          {currentList.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-gray-600 leading-relaxed text-base xl:text-lg">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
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
          <p key={`p-${index}`} className="mb-4 text-gray-600 leading-relaxed text-base xl:text-lg">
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
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);

const ChevronRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);

const ArrowLeft = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
  </svg>
);

// Animasi masuk: tirai naik, foto terbuka, lalu konten muncul bergantian
const ANIMATION = `
@keyframes xd-curtain { 0%, 45% { transform: translateY(0); } 100% { transform: translateY(-101%); visibility: hidden; } }
@keyframes xd-title { from { opacity: 0; transform: translateY(28px); } }
@keyframes xd-line { from { transform: scaleX(0); } }
@keyframes xd-rise { from { opacity: 0; transform: translateY(48px); } }
@keyframes xd-photo { from { clip-path: inset(0 100% 0 0 round 24px); transform: scale(1.06); } to { clip-path: inset(0 0 0 0 round 24px); transform: scale(1); } }
.xd-curtain { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 24px; text-align: center; background: #0a0a0a; color: #fff; pointer-events: none; animation: xd-curtain 1.2s cubic-bezier(.76,0,.24,1) forwards; }
.xd-curtain strong { font-size: clamp(1.6rem, 5vw, 3.25rem); letter-spacing: -.03em; animation: xd-title .45s ease-out both; }
.xd-curtain span { width: 120px; height: 3px; background: #2563eb; transform-origin: left; animation: xd-line .6s ease-out both; }
.xd-rise { animation: xd-rise .8s cubic-bezier(.2,.7,.2,1) both; }
.xd-photo { animation: xd-photo 1s cubic-bezier(.76,0,.24,1) both; }
@media (prefers-reduced-motion: reduce) { .xd-rise, .xd-photo { animation: none; } .xd-curtain { display: none; } }
`;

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
      className="min-h-0 flex-1 overflow-y-auto pr-3 [scrollbar-width:thin]"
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
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm font-medium">Loading...</p>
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
    <main key={id} className="max-w-none px-4 sm:px-6 md:px-8 lg:px-10 pt-24 lg:pt-28 pb-12 lg:pb-6 overflow-x-clip w-full flex-grow font-['Sora',sans-serif]">
      <style>{ANIMATION}</style>
      <div className="xd-curtain" aria-hidden="true">
        <strong>{exp.role}</strong>
        <span />
      </div>

      {/* Back Button */}
      <div className="xd-rise mb-5 md:mb-8 lg:mb-8" style={delay(0)}>
        <Link
          to="/"
          className="inline-flex items-center gap-3 text-sm text-gray-500 hover:text-blue-600 font-semibold transition-colors group"
        >
          <span className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center group-hover:border-blue-600 group-hover:-translate-x-1 transition">
            <ArrowLeft />
          </span>
          Back to Portfolio
        </Link>
      </div>

      {/* Laptop: foto kiri, deskripsi kanan. HP: foto di atas, deskripsi di bawah. */}
      <div className={hasImages ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 lg:gap-12 lg:h-[calc(100vh-12.75rem)] lg:min-h-[500px]' : 'max-w-3xl mx-auto'}>

        {/* KIRI: foto (tetap terlihat saat deskripsi di-scroll) */}
        {hasImages && (
          <div className="min-w-0 min-h-0">
            <div
              className="xd-photo relative rounded-3xl overflow-hidden bg-gray-100 aspect-[4/3] sm:aspect-video lg:aspect-auto lg:h-full group"
              style={{ boxShadow: '0 20px 50px rgba(10,10,10,0.10)', ...delay(0.22) }}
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
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
                    idx === currentImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  }`}
                />
              ))}

              {/* Dark overlay gradient bottom */}
              {exp.images.length > 1 && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none z-20" />
              )}

              {/* Prev / Next Buttons */}
              {exp.images.length > 1 && (
                <>
                  <button
                    onClick={goToPrev}
                    className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-gray-900/75 hover:bg-gray-900 rounded-full items-center justify-center text-white shadow transition-all duration-200 opacity-0 group-hover:opacity-100 z-30"
                    aria-label="Previous image"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    onClick={goToNext}
                    className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-gray-900/75 hover:bg-gray-900 rounded-full items-center justify-center text-white shadow transition-all duration-200 opacity-0 group-hover:opacity-100 z-30"
                    aria-label="Next image"
                  >
                    <ChevronRight />
                  </button>

                  {/* Dot Indicators */}
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-30">
                    {exp.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => goToImage(idx)}
                        className="h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: idx === currentImageIndex ? '20px' : '6px',
                          background: idx === currentImageIndex ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.45)',
                        }}
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  {/* Image counter */}
                  <div className="absolute top-3 right-3 bg-gray-900/60 text-white text-xs font-medium px-2.5 py-1 rounded-full z-30 backdrop-blur-sm">
                    {currentImageIndex + 1} / {exp.images.length}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* KANAN: judul dan deskripsi */}
        <div className="min-w-0 min-h-0 flex flex-col">
          {/* Header */}
          <header className="xd-rise mb-5 shrink-0" style={delay(0.1)}>
            <div className="flex items-center gap-3 mb-4">
              <span className="w-9 h-[2px] bg-blue-600" />
              <span className="text-xs font-semibold text-blue-600 uppercase tracking-[0.22em]">{exp.company}</span>
            </div>
            <h1 className="text-[1.75rem] sm:text-4xl xl:text-5xl break-words font-extrabold text-[#0a0a0a] leading-tight tracking-tighter mb-5">
              {exp.role}<span className="text-blue-600">.</span>
            </h1>
            <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
              {formatDate(exp.start_date)} &mdash; {exp.end_date ? formatDate(exp.end_date) : 'Present'}
            </span>
          </header>

          {/* Description Card */}
          {/* div, bukan section, supaya background kartu tidak dibuat transparan */}
          <div className="xd-rise relative bg-white/85 rounded-3xl border border-white px-5 py-5 sm:px-6 sm:py-6 md:px-8 flex flex-col h-[55vh] min-h-[300px] max-h-[520px] lg:max-h-none lg:h-auto lg:flex-1 lg:min-h-0"
            style={{ boxShadow: '0 20px 50px rgba(10,10,10,0.07)', ...delay(0.34) }}
          >
            <span className="absolute top-0 left-0 w-11 h-11 rounded-tl-3xl border-t-[3px] border-l-[3px] border-blue-600" />
            <div className="flex items-center gap-2.5 mb-4 shrink-0">
              <div className="w-1 h-5 rounded-full bg-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">About the Role</h3>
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