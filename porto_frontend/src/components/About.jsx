import React from 'react';
import ScrollReveal from './ScrollReveal';

const About = ({ profile }) => {
  return (
    // Dibuat transparan (tanpa class bg-...) agar menyatu sempurna dengan background body utama!
    <section id="about" className="w-full px-6 md:px-12 py-24 scroll-mt-20">
      
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10 md:gap-24">
        
        {/* =========================================
            LEFT: Section Indicator & Title
            ========================================= */}
        <ScrollReveal className="w-full md:w-1/3">
          <div className="flex items-center gap-4 mb-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500">
              About
            </span>
            <div className="h-[1px] flex-1 bg-gray-300"></div>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tighter">
            My Story<span className="text-blue-600">.</span>
          </h2>
        </ScrollReveal>

        {/* =========================================
            RIGHT: The Narrative Content
            ========================================= */}
        <ScrollReveal delay={0.2} className="w-full md:w-2/3 md:pt-14">
          
          {profile ? (
            /* 
              Editorial Typography
            */
            <div className="text-lg md:text-xl text-gray-600 leading-[2] font-normal whitespace-pre-line text-justify">
              {profile.about_me}
            </div>
          ) : (
            /* Minimalist flat skeleton loader */
            <div className="space-y-4 animate-pulse">
              <div className="h-5 bg-gray-200/80 rounded w-full"></div>
              <div className="h-5 bg-gray-200/80 rounded w-11/12"></div>
              <div className="h-5 bg-gray-200/80 rounded w-full"></div>
              <div className="h-5 bg-gray-200/80 rounded w-5/6"></div>
              <div className="h-5 bg-gray-200/80 rounded w-full"></div>
            </div>
          )}

        </ScrollReveal>

      </div>
    </section>
  );
};

export default About;