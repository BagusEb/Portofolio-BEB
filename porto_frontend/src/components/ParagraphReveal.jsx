import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

// Komponen Pembantu: Untuk menganimasi setiap kata satu per satu
const Word = ({ children, progress, range }) => {
  // progress adalah nilai 0 sampai 1 dari posisi scroll
  // range adalah [start, end] di mana kata ini harus mulai dan selesai berubah warna
  const opacity = useTransform(progress, range, [0.15, 1]);
  
  return (
    <span className="relative inline-block mr-[0.4em] mt-[0.2em]">
      {/* Latar kata: selalu terlihat tapi pudar */}
      <span className="absolute opacity-15">{children}</span>
      {/* Kata utama: opacity-nya diatur oleh pergerakan scroll */}
      <motion.span style={{ opacity }} className="text-gray-900">
        {children}
      </motion.span>
    </span>
  );
};

const ParagraphReveal = ({ text }) => {
  const container = useRef(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start 85%", "start 25%"] 
    // "start 85%": Animasi mulai saat elemen masuk 15% dari bawah layar
    // "start 25%": Animasi selesai penuh saat elemen berada di 25% dari atas layar
  });

  const words = text.split(" ");

  return (
    <p 
      ref={container} 
      className="text-[1.3rem] md:text-2xl font-normal leading-[1.8] flex flex-wrap"
    >
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + (1 / words.length);
        return (
          <Word key={i} progress={scrollYProgress} range={[start, end]}>
            {word}
          </Word>
        );
      })}
    </p>
  );
};

export default ParagraphReveal;
