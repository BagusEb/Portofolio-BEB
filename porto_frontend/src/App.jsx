import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Home';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import ProjectDetail from './components/ProjectDetail';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ExperienceDetail from './components/ExperienceDetail';
import CustomCursor from './components/CustomCursor';
import Preloader from './components/Preloader';
import SiteBackground from './components/SiteBackground';
import { ThemeProvider } from './components/ThemeContext';
import { supabase } from './supabaseClient';

function App() {
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [profile, setProfile] = useState(null); 
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // Start an artificial minimum delay of 1.5 seconds for the luxury preloader experience
        const startTime = Date.now();

        const [projRes, expRes, profRes] = await Promise.all([
          supabase
            .from('projects')
            .select('*, images:project_images(id, image_url)')
            .order('created_at', { ascending: false }),
          supabase
            .from('experiences')
            .select('*, images:experience_images(id, image_url)')
            .order('start_date', { ascending: false }),
          supabase.from('profiles').select('*').limit(1),
        ]);

        const failed = [projRes, expRes, profRes].find((r) => r.error);
        if (failed) throw failed.error;

        setProjects(projRes.data ?? []);
        setExperiences(expRes.data ?? []);
        if (profRes.data?.length > 0) {
          setProfile(profRes.data[0]);
        }

        const elapsedTime = Date.now() - startTime;
        const remainingTime = 1500 - elapsedTime;

        if (remainingTime > 0) {
          setTimeout(() => setIsLoading(false), remainingTime);
        } else {
          setIsLoading(false);
        }

      } catch (error) {
        console.error('Error fetching data:', error);
        setIsLoading(false); // Make sure to hide preloader even on error
      }
    };

    fetchAllData();
  }, []);

  return (
    <ThemeProvider>
    <Router>
      <Preloader isLoading={isLoading} />
      <CustomCursor />
      {/* 
        GLOBAL THEME WRAPPER:
        - Warna latar halaman (terang #f5f4f1 / gelap #0a0a0a) diatur di SiteBackground.jsx.
        - antialiased: Membuat teks lebih tajam (sangat bagus untuk font-bold yang besar).
        - selection:bg-gray-900 selection:text-white: Saat user nge-block teks, warnanya jadi hitam elegan, bukan biru default browser.
      */}
      <div className="site-root relative isolate min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col scroll-smooth">
        <SiteBackground />
        <Navbar />
        
        <Routes>
          {/* Rute Utama (Home) */}
          <Route path="/" element={
            <>
              <Hero profile={profile} />
              
              {/* 
                MAIN CONTENT AREA:
                - Menghapus max-w-5xl agar tiap komponen (About, Experience, dll) 
                  bisa mengatur kelebarannya sendiri (misal max-w-7xl).
                - Menambahkan space-y-24 md:space-y-32 untuk jarak "bernapas" antar seksi yang konsisten.
              */}
              <main className="w-full flex-grow flex flex-col space-y-24 md:space-y-32 pb-32 pt-10">
                <About profile={profile} />
                <Experience experiences={experiences} />
                <Projects projects={projects} />
                <Contact profile={profile} />
              </main>
            </>
          } />

          {/* Rute Halaman Detail Proyek */}
          <Route path="/project/:id" element={
            <main className="w-full flex-grow">
              <ProjectDetail projects={projects} />
            </main>
          } />

          {/* Rute Halaman Detail Pengalaman */}
          <Route path="/experience/:id" element={
            <main className="w-full flex-grow">
              <ExperienceDetail experiences={experiences} />
            </main>
          } />
        </Routes>
        
        <Footer />
      </div>
    </Router>
    </ThemeProvider>
  );
}

export default App;