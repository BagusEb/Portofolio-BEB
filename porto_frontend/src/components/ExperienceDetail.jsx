import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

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
            <li key={idx} className="flex items-start gap-3 text-gray-600 leading-relaxed text-[17px]">
              <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
              <span className="text-justify">{parseInlineStyles(item)}</span>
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
          <p key={`p-${index}`} className="mb-4 text-justify text-gray-600 leading-relaxed text-[17px]">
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

  return (
    <main className="max-w-3xl mx-auto px-6 pt-28 pb-24 w-full flex-grow">

      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 font-medium mb-12 transition-colors duration-200 group"
      >
        <span className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-gray-400 transition-colors duration-200">
          <ArrowLeft />
        </span>
        Back to Portfolio
      </Link>

      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest">{exp.company}</span>
        </div>
        <h1 className="text-4xl md:text-[2.75rem] font-bold text-gray-900 leading-tight tracking-tight mb-4">
          {exp.role}
        </h1>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
          <span>
            {formatDate(exp.start_date)} &mdash; {exp.end_date ? formatDate(exp.end_date) : 'Present'}
          </span>
        </div>
      </header>

      {/* Image Slider */}
      {exp.images && exp.images.length > 0 && (
        <div
          className="relative mb-12 rounded-2xl overflow-hidden bg-gray-50 aspect-video group"
          style={{ boxShadow: '0 2px 24px 0 rgba(0,0,0,0.07)' }}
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
                className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-gray-900/75 hover:bg-gray-900 rounded-full items-center justify-center text-white shadow transition-all duration-200 opacity-0 group-hover:opacity-100 z-10"
                aria-label="Previous image"
              >
                <ChevronLeft />
              </button>
              <button
                onClick={goToNext}
                className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-gray-900/75 hover:bg-gray-900 rounded-full items-center justify-center text-white shadow transition-all duration-200 opacity-0 group-hover:opacity-100 z-10"
                aria-label="Next image"
              >
                <ChevronRight />
              </button>

              {/* Dot Indicators */}
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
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
              <div className="absolute top-3 right-3 bg-gray-900/60 text-white text-xs font-medium px-2.5 py-1 rounded-full z-10 backdrop-blur-sm">
                {currentImageIndex + 1} / {exp.images.length}
              </div>
            </>
          )}
        </div>
      )}

      {/* Description Card */}
      <section className="bg-white rounded-2xl border border-gray-100 px-8 py-10 md:px-12 md:py-12"
        style={{ boxShadow: '0 1px 12px 0 rgba(0,0,0,0.04)' }}
      >
        <div className="flex items-center gap-2.5 mb-7">
          <div className="w-1 h-5 rounded-full bg-gray-800" />
          <h3 className="text-lg font-semibold text-gray-900">About the Role</h3>
        </div>
        <div className="prose-sm max-w-none">
          {renderFormattedText(exp.description)}
        </div>
      </section>

    </main>
  );
};

export default ExperienceDetail;