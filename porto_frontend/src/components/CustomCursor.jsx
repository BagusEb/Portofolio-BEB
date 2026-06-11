import '../assets/css/CustomCursor.css';
import React, { useEffect, useState, useRef } from 'react';

const CustomCursor = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isHidden, setIsHidden] = useState(true);
  
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  
  useEffect(() => {
    let isVisible = false;

    const updatePosition = (e) => {
      if (!isVisible) {
        setIsHidden(false);
        isVisible = true;
      }
      mousePos.current = { x: e.clientX, y: e.clientY };
      // Instant follow for the dot
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };

    const updateHoverState = (e) => {
      const target = e.target;
      // Check if hovered element is interactive
      if (
        target.tagName.toLowerCase() === 'a' ||
        target.tagName.toLowerCase() === 'button' ||
        target.closest('a') ||
        target.closest('button') ||
        window.getComputedStyle(target).cursor === 'pointer'
      ) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp = () => setIsClicked(false);
    
    const handleMouseEnter = () => {
      setIsHidden(false);
      isVisible = true;
    };
    const handleMouseLeave = () => {
      setIsHidden(true);
      isVisible = false;
    };

    document.addEventListener('mousemove', updatePosition);
    document.addEventListener('mouseover', updateHoverState);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);

    let animationFrameId;
    const render = () => {
      // Spring interpolation for the ring
      ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.15;
      ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.15;
      
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      document.removeEventListener('mousemove', updatePosition);
      document.removeEventListener('mouseover', updateHoverState);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      {/* Main Dot Container */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 z-[9999] pointer-events-none flex items-center justify-center hidden md:flex transition-opacity duration-300 ${
          isHidden ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Inner Dot */}
        <div 
          className="rounded-full"
          style={{
            width: '8px',
            height: '8px',
            backgroundColor: '#171717', // Dark/Black color
            transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease',
            transform: `scale(${isHovered ? 0 : 1})`,
            opacity: isHovered ? 0 : 1,
          }}
        />
      </div>
      
      {/* Follower Ring Container */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 z-[9998] pointer-events-none flex items-center justify-center hidden md:flex transition-opacity duration-300 ${
          isHidden ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Inner Ring with Lens Invert effect */}
        <div 
          className="rounded-full border"
          style={{
            width: '40px',
            height: '40px',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: `scale(${isClicked ? 0.8 : (isHovered ? 2.5 : 1)})`,
            backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
            borderColor: isHovered ? 'transparent' : '#171717', // Hide border on hover for clean lens
            backdropFilter: isHovered ? 'invert(1)' : 'none',
            WebkitBackdropFilter: isHovered ? 'invert(1)' : 'none', // For Safari support
            boxShadow: isHovered ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none',
          }}
        />
      </div>
    </>
  );
};

export default CustomCursor;
