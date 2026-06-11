import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/*
  Preloader - Editorial Luxury-Tech
  Menampilkan layar hitam pekat dengan logo minimalis yang bercahaya halus.
  Menggunakan AnimatePresence dari framer-motion agar bisa fade-out/slide-up 
  saat komponen ini dihapus (unmounted) dari DOM.
*/

const Preloader = ({ isLoading }) => {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{ 
            y: '-100%', 
            opacity: 0,
            transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } // Smooth curtain pull-up effect
          }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#0a0a0a] text-[#f5f4f1]"
        >
          {/* Logo Container */}
          <div className="flex items-baseline font-sora font-extrabold text-4xl tracking-tighter">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            >
              Portofolio-BEB
            </motion.span>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.6, ease: "backOut" }}
              className="text-blue-600 text-5xl leading-none"
            >
              .
            </motion.span>
          </div>

          {/* Loading Bar (Sleek minimalist line) */}
          <motion.div 
            className="w-32 h-[1px] bg-white/20 mt-8 relative overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.8 }}
          >
            <motion.div 
              className="absolute top-0 left-0 bottom-0 bg-white"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ 
                duration: 1.5, 
                ease: "easeInOut",
                repeat: Infinity, // Terus berjalan sampai isLoading false
              }}
            />
          </motion.div>

        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Preloader;
