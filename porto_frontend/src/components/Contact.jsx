import { useState } from 'react';
import ScrollReveal from './ScrollReveal';
import { supabase } from '../supabaseClient';
import '../assets/css/Contact.css';

/*
 * Contact — Portfolio Bagas
 * Semua gaya ada di Contact.css (tanpa Tailwind), dengan tema terang & gelap
 * yang sama seperti Home: variabel warna di .ct-section + [data-theme='dark'].
 */

// Cahaya mengikuti kursor / jari di dalam kartu
const handlePointerMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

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
    <section id="contact" className="ct-section">
      <div onPointerMove={handlePointerMove} className="ct-card">
        <div className="ct-spot" />
        <span className="ct-corner" />

        {/* =========================================
            LEFT COLUMN: Greeting & Info
            ========================================= */}
        <ScrollReveal className="ct-left">

          <div className="ct-label-row">
            <span className="ct-label-line" />
            <span className="ct-label">Get in Touch</span>
          </div>

          <h2 className="ct-title">
            Let's Build <br />
            Something Great<span>.</span>
          </h2>

          <p className="ct-text">
            I'm currently looking for new opportunities. Whether you have a question, a project idea, or just want to say hi, fill out the form and I'll get back to you.
          </p>
        </ScrollReveal>

        {/* =========================================
            RIGHT COLUMN: The Form
            ========================================= */}
        <ScrollReveal delay={0.2} className="ct-right">
          <form onSubmit={handleSubmit} className="ct-form">

            {/* Jebakan bot (tersembunyi) */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="ct-trap"
            />

            {/* Name Input */}
            <div>
              <label htmlFor="name" className="ct-field-label">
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
                className="ct-input"
              />
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="ct-field-label">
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
                className="ct-input"
              />
            </div>

            {/* Message Textarea */}
            <div>
              <label htmlFor="message" className="ct-field-label">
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
                className="ct-input ct-textarea"
              ></textarea>
            </div>

            {/* Submit Button */}
            <div className="ct-submit-wrap">
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className="ct-submit"
              >
                {status === 'loading' ? (
                  <span className="ct-submit-inner">
                    <svg className="ct-spinner" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="ct-spin-track" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="ct-spin-head" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending
                  </span>
                ) : status === 'success' ? (
                  'Message Sent ✓'
                ) : (
                  <span className="ct-submit-inner">
                    Send Message
                    {/* SVG Arrow persis dari Navbar */}
                    <svg className="ct-arrow" width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true">
                      <path d="M1.5 9.5L9.5 1.5M9.5 1.5H3.5M9.5 1.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                )}
              </button>
            </div>

            {/* Error Message */}
            {status === 'error' && (
              <p role="alert" className="ct-error">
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