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
      // Titik mengikuti langsung
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };

    const updateHoverState = (e) => {
      const target = e.target;
      // Cek apakah elemen yang di-hover bersifat interaktif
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
      // Interpolasi halus untuk cincin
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

  const state = [
    isHidden && 'is-hidden',
    isHovered && 'is-hovered',
    isClicked && 'is-clicked',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      {/* Titik utama */}
      <div ref={dotRef} className={`cur-dot ${state}`}>
        <div className="cur-dot-inner" />
      </div>

      {/* Cincin pengikut (efek lensa invert saat hover) */}
      <div ref={ringRef} className={`cur-ring ${state}`}>
        <div className="cur-ring-inner" />
      </div>
    </>
  );
};

export default CustomCursor;