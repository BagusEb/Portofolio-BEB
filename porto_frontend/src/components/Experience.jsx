import { Link } from 'react-router-dom';
import ScrollReveal from './ScrollReveal';

// Helper to format date to "Mon YYYY" (e.g., "Sep 2025")
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const Experience = ({ experiences }) => {
  return (
    // No background color, allowing the #f5f4f1 from App.jsx to flow through naturally
    <section id="experience" className="w-full px-6 md:px-12 py-24 scroll-mt-20">
      
      {/* 2-Column Offset Layout matching the About section */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10 md:gap-24">
        
        {/* =========================================
            LEFT COLUMN: Sticky Section Title
            ========================================= */}
        <ScrollReveal className="w-full md:w-1/3">
          <div className="sticky top-32">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500">
                Experience
              </span>
              <div className="h-[1px] flex-1 bg-gray-300"></div>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tighter">
              Career Path<span className="text-blue-600">.</span>
            </h2>
          </div>
        </ScrollReveal>

        {/* =========================================
            RIGHT COLUMN: The Experience List
            ========================================= */}
        <div className="w-full md:w-2/3 md:pt-14 relative z-10">
          
          <div className="flex flex-col gap-6">
            {experiences && experiences.length > 0 ? (
              experiences.map((exp, index) => (
                /* 
                  Glassmorphism Card:
                  - bg-white/40 & backdrop-blur creates the frosted glass look
                  - border-white/40 adds the crisp edge
                  - hover effects lift and illuminate the card
                */
                <ScrollReveal key={exp.id} delay={0.1 * index}>
                  <div className="group flex flex-col p-8 md:p-10 bg-white/40 backdrop-blur-[12px] border border-white/40 rounded-3xl shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.06)] hover:bg-white/60 hover:-translate-y-1 transition-all duration-500 relative overflow-hidden">
                    
                    {/* Subtle hover gradient inside card */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-baseline mb-6 gap-2 relative z-10">
                      <div>
                        {/* Role turns blue smoothly on hover */}
                        <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 group-hover:text-blue-600 transition-colors duration-300 tracking-tight">
                          {exp.role}
                        </h3>
                        <p className="text-lg font-medium text-gray-500 mt-1">
                          {exp.company}
                        </p>
                      </div>
                      
                      {/* Elegant Date formatting */}
                      <span className="inline-block mt-2 lg:mt-0 text-[11px] font-bold uppercase tracking-[0.15em] text-gray-400 bg-white/50 px-3 py-1 rounded-full border border-white/60">
                        {formatDate(exp.start_date)} &mdash; {exp.end_date ? formatDate(exp.end_date) : 'Present'}
                      </span>
                      </div>
                    
                    {/* Clean, readable description */}
                    <p className="text-gray-600 leading-[1.9] mb-8 text-justify relative z-10">
                      {exp.summary ? exp.summary : 'Click detail to view the complete job description for this role.'}
                    </p>
                    
                    {/* 
                      Premium Micro-Interaction Button:
                    */}
                    <div className="mt-auto relative z-10">
                      <Link 
                        to={`/experience/${exp.id}`} 
                        className="inline-flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-900 hover:text-blue-600 transition-all duration-300"
                      >
                        {/* The animated line */}
                        <span className="w-6 h-[1px] bg-gray-900 group-hover:bg-blue-600 group-hover:w-16 transition-all duration-500 ease-out"></span>
                        View Details
                      </Link>
                    </div>
                  </div>
                </ScrollReveal>
              ))
            ) : (
              /* Minimalist flat skeleton/empty state */
              <div className="py-10">
                <p className="text-gray-400 uppercase tracking-widest text-sm font-bold">
                  No experience data available yet.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};

export default Experience;