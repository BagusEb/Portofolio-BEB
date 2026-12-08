import { useState } from 'react';
import ScrollReveal from './ScrollReveal';
import { supabase } from '../supabaseClient';

// Cahaya biru mengikuti kursor / jari di dalam kartu
const handlePointerMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

const labelClass = 'block mb-2 ml-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500';
const inputClass = 'w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 md:py-3 text-base md:text-sm text-[#0a0a0a] placeholder-gray-400 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10';

const Contact = ({ profile }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    website: ''
  });
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    // Kolom jebakan untuk bot: manusia tidak mengisinya
    if (formData.website) {
      setStatus('success');
      setFormData({ name: '', email: '', message: '', website: '' });
      return;
    }

    try {
      const { error } = await supabase.from('contact_messages').insert({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
      });

      if (error) throw error;

      setStatus('success');
      setFormData({ name: '', email: '', message: '', website: '' });
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      console.error('Error sending message:', error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-16 md:py-12 scroll-mt-20 font-['Sora',sans-serif]">
      <div
        onPointerMove={handlePointerMove}
        className="group/card relative overflow-hidden rounded-3xl md:rounded-[2.5rem] border border-white bg-white/80 shadow-[0_30px_70px_rgba(10,10,10,0.08)] p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row gap-10 lg:gap-12"
      >
        <div className="pointer-events-none absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 bg-[radial-gradient(420px_circle_at_var(--mx)_var(--my),rgba(37,99,235,0.10),transparent_70%)]" />
        <span className="absolute top-0 left-0 w-12 h-12 rounded-tl-3xl md:rounded-tl-[2.5rem] border-t-[3px] border-l-[3px] border-blue-600" />

        {/* =========================================
            LEFT COLUMN: Greeting & Info
            ========================================= */}
        <ScrollReveal className="w-full lg:w-5/12 flex flex-col justify-center relative z-10">
          
          <div className="flex items-center gap-3 mb-5 md:mb-4">
            <span className="w-9 h-[2px] bg-blue-600" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
              Get in Touch
            </span>
          </div>

          <h2 className="text-4xl md:text-4xl lg:text-5xl font-extrabold text-[#0a0a0a] tracking-tighter leading-[1.1] mb-6 md:mb-5">
            Let's Build <br />
            Something Great<span className="text-blue-600">.</span>
          </h2>

          <p className="text-gray-600 text-base md:text-[0.95rem] leading-relaxed">
            I'm currently looking for new opportunities. Whether you have a question, a project idea, or just want to say hi, fill out the form and I'll get back to you.
          </p>
        </ScrollReveal>

        {/* =========================================
            RIGHT COLUMN: The Form
            ========================================= */}
        <ScrollReveal delay={0.2} className="w-full lg:w-7/12 relative z-10">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 md:gap-5">

            
            {/* Jebakan bot (tersembunyi) */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            {/* Name Input */}
            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input 
                type="text" 
                id="name" 
                name="name" 
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                className={inputClass}
              />
            </div>
            
            {/* Email Input */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className={inputClass}
              />
            </div>

            {/* Message Textarea */}
            <div>
              <label htmlFor="message" className={labelClass}>
                Message
              </label>
              <textarea 
                id="message" 
                name="message" 
                rows="5" 
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your project..."
                className={`${inputClass} resize-none`}
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button 
                type="submit" 
                disabled={status === 'loading' || status === 'success'}
                className="w-full flex items-center justify-center bg-[#0a0a0a] text-white text-xs font-semibold uppercase tracking-[0.12em] px-8 py-[1.125rem] md:py-3.5 rounded-full hover:-translate-y-0.5 hover:bg-blue-600 hover:shadow-[0_14px_32px_rgba(37,99,235,0.35)] disabled:opacity-70 disabled:hover:translate-y-0 transition-all duration-300 group"
              >
                {status === 'loading' ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending
                  </span>
                ) : status === 'success' ? (
                  'Message Sent ✓'
                ) : (
                  <span className="flex items-center gap-2">
                    Send Message
                    {/* SVG Arrow persis dari Navbar */}
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform">
                      <path d="M1.5 9.5L9.5 1.5M9.5 1.5H3.5M9.5 1.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                )}
              </button>
            </div>
            
            {/* Error Message */}
            {status === 'error' && (
              <p role="alert" className="text-red-600 text-sm font-medium text-center mt-2">
                Failed to send message. Please try again.
              </p>
            )}
          </form>
        </ScrollReveal>

      </div>
    </section>
  );
};

export default Contact;