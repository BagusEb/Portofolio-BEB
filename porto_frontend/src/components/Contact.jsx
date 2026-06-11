import { useState } from 'react';
import ScrollReveal from './ScrollReveal';

const Contact = ({ profile }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState('idle');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const response = await fetch('http://127.0.0.1:8000/api/messages/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => setStatus('idle'), 3000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="w-full max-w-7xl mx-auto px-6 md:px-12 py-24 scroll-mt-20 relative">
      
      {/* 
        Monochrome Ambient Glow:
        Menggunakan warna putih murni dengan blur tingkat tinggi.
        Ini menonjolkan efek "kaca" tanpa memasukkan warna biru/ungu.
      */}
      <div className="absolute top-1/2 left-10 w-[300px] h-[300px] bg-white/60 rounded-full blur-[100px] -translate-y-1/2 pointer-events-none"></div>
      <div className="absolute bottom-0 right-10 w-[350px] h-[350px] bg-white/40 rounded-full blur-[100px] pointer-events-none"></div>

      {/* 
        Ultra-Premium Glass Card:
        Meniru properti CSS dari Navbar-mu (background transparan, blur tinggi, border tipis putih).
      */}
      <div className="relative overflow-hidden bg-white/10 backdrop-blur-[28px] backdrop-saturate-[180%] border border-white/30 shadow-[0_12px_40px_rgba(0,0,0,0.04)] rounded-[2.5rem] p-8 md:p-14 lg:p-20 flex flex-col lg:flex-row gap-16 lg:gap-24">
        
        {/* =========================================
            LEFT COLUMN: Greeting & Info
            ========================================= */}
        <ScrollReveal className="w-full lg:w-5/12 flex flex-col justify-center relative z-10">
          
          <div className="flex items-center gap-4 mb-8">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#0a0a0a]/50">
              Get in Touch
            </span>
            <div className="h-[1.5px] flex-1 bg-[#0a0a0a]/10"></div>
          </div>

          <h3 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-[#0a0a0a] tracking-tight leading-[1.1] mb-8">
            Let's Build <br/>
            Something Great<span className="text-[#0a0a0a]">.</span>
          </h3>
          
          <p className="text-[#0a0a0a]/60 mb-12 text-lg leading-relaxed font-medium">
            I'm currently looking for new opportunities. Whether you have a question, a project idea, or just want to say hi, fill out the form and I'll get back to you.
          </p>
        </ScrollReveal>

        {/* =========================================
            RIGHT COLUMN: The Form
            ========================================= */}
        <ScrollReveal delay={0.2} className="w-full lg:w-7/12 relative z-10">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            
            {/* Name Input */}
            <div>
              <label htmlFor="name" className="block text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#0a0a0a]/50 mb-2 ml-1">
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
                className="w-full bg-white/20 backdrop-blur-md border border-white/40 rounded-2xl px-6 py-4 text-[#0a0a0a] placeholder-[#0a0a0a]/30 focus:outline-none focus:bg-white/40 focus:border-[#0a0a0a] transition-all"
              />
            </div>
            
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#0a0a0a]/50 mb-2 ml-1">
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
                className="w-full bg-white/20 backdrop-blur-md border border-white/40 rounded-2xl px-6 py-4 text-[#0a0a0a] placeholder-[#0a0a0a]/30 focus:outline-none focus:bg-white/40 focus:border-[#0a0a0a] transition-all"
              />
            </div>

            {/* Message Textarea */}
            <div>
              <label htmlFor="message" className="block text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#0a0a0a]/50 mb-2 ml-1">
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
                className="w-full bg-white/20 backdrop-blur-md border border-white/40 rounded-2xl px-6 py-4 text-[#0a0a0a] placeholder-[#0a0a0a]/30 focus:outline-none focus:bg-white/40 focus:border-[#0a0a0a] transition-all resize-none"
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button 
                type="submit" 
                disabled={status === 'loading' || status === 'success'}
                className="w-full flex items-center justify-center bg-[#0a0a0a] text-white text-[10.5px] font-bold uppercase tracking-[0.1em] px-8 py-[1.125rem] rounded-full hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(10,10,10,0.18)] disabled:opacity-70 disabled:hover:translate-y-0 transition-all duration-300 group"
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
              <p className="text-[#0a0a0a] text-sm font-medium text-center mt-2">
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