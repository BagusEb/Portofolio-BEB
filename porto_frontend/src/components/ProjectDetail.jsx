import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Helper to render text with bullets, bold text, and justify
const renderFormattedText = (text) => {
  if (!text) return null;

  // Parser for **bold** text
  const parseInlineStyles = (str) => {
    if (!str) return null;
    const parts = str.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      // Even indices are normal text, odd indices are the matched bold text
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-gray-900">{part}</strong>;
      }
      return part;
    });
  };

  const lines = text.split('\n');
  const elements = [];
  let currentList = [];

  const pushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="list-disc pl-6 mb-4 space-y-2 text-justify text-gray-700 leading-relaxed text-lg">
          {currentList.map((item, idx) => (
            <li key={idx}>{parseInlineStyles(item)}</li>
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
          <p key={`p-${index}`} className="mb-4 text-justify text-gray-700 leading-relaxed text-lg">
            {parseInlineStyles(trimmedLine)}
          </p>
        );
      }
    }
  });
  pushList();

  return <>{elements}</>;
};

const ProjectDetail = ({ projects }) => {
  const { id } = useParams();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Swipe states
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const proj = projects.find((p) => p.id.toString() === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Auto-slide effect for images
  useEffect(() => {
    if (!proj || !proj.images || proj.images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev === proj.images.length - 1 ? 0 : prev + 1));
    }, 4000); // Ganti gambar setiap 4 detik

    return () => clearInterval(interval);
  }, [proj]);

  if (!proj) return <div className="text-center py-40 text-xl font-medium text-gray-500">Loading...</div>;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev === proj.images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? proj.images.length - 1 : prev - 1));
  };

  // Swipe handlers
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe) {
      nextImage(); // Swipe left means go to next image
    }
    if (isRightSwipe) {
      prevImage(); // Swipe right means go to previous image
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-8 pt-32 pb-20 w-full flex-grow">
      {/* Tombol Back */}
      <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 font-medium mb-10 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Back to Portfolio
      </Link>

      {/* Header Info */}
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">{proj.title}</h1>
        
        {/* Tombol Dinamis & Tech Stack */}
        <div className="flex flex-wrap items-center gap-4">
          <span className="px-4 py-2 bg-gray-100 text-gray-800 font-semibold rounded-lg text-sm border border-gray-200">
            {proj.tech_stack}
          </span>
          
          {/* Tombol GitHub - Muncul kalau github_link diisi */}
          {proj.github_link && (
            <a 
              href={proj.github_link} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white font-semibold rounded-lg text-sm hover:bg-gray-800 transition-colors shadow-sm hover:shadow-md"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
              </svg>
              Repository
            </a>
          )}

          {/* Tombol Document/Demo - Muncul kalau doc_link diisi */}
          {proj.doc_link && (
            <a 
              href={proj.doc_link} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-50 text-blue-700 font-semibold rounded-lg text-sm border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors shadow-sm hover:shadow-md"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
              Document / Live
            </a>
          )}
        </div>
      </div>

      {/* Gambar Slider */}
      {proj.images && proj.images.length > 0 && (
        <div 
          className="relative mb-12 rounded-3xl overflow-hidden bg-gray-100 border border-gray-200 aspect-video group shadow-md"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Render semua gambar untuk efek crossfade & preloading */}
          {proj.images.map((img, idx) => (
            <img 
              key={idx}
              src={img.image_url} 
              alt={`Dokumentasi ${proj.title} - Slide ${idx + 1}`} 
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
                idx === currentImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            />
          ))}
          
          {proj.images.length > 1 && (
            <>
              <button 
                onClick={prevImage} 
                className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/50 hover:bg-white/90 backdrop-blur-md rounded-full items-center justify-center text-gray-800 shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100 transform hover:scale-110 z-10"
                aria-label="Previous image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button 
                onClick={nextImage} 
                className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/50 hover:bg-white/90 backdrop-blur-md rounded-full items-center justify-center text-gray-800 shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100 transform hover:scale-110 z-10"
                aria-label="Next image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {proj.images.map((_, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${idx === currentImageIndex ? 'w-8 bg-blue-600' : 'w-2.5 bg-white/60 hover:bg-white'}`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Deskripsi Full */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Project Details</h3>
        {renderFormattedText(proj.description)}
      </div>
    </main>
  );
};

export default ProjectDetail;