import React, { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import { Toaster } from 'sonner';
import Navigation from '../components/Navigation';
import Hero from '../components/Hero';
import Services from '../components/Services';
import WhyChooseUs from '../components/WhyChooseUs';
import Manifesto from '../components/Manifesto';
import Process from '../components/Process';
import Testimonials from '../components/Testimonials';
import Gallery from '../components/Gallery';
import ServiceAreas from '../components/ServiceAreas';
import FAQ from '../components/FAQ';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';

const Landing = () => {
  useEffect(() => {
    // Initialize Lenis smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      smoothTouch: false,
      touchMultiplier: 2
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="bg-[#1A1A1A] min-h-screen">
      <Toaster
        position="top-right"
        theme="dark"
        toastOptions={{
          style: {
            background: '#1A1A1A',
            border: '1px solid rgba(255, 106, 0, 0.3)',
            color: 'white'
          }
        }}
      />
      <Navigation />
      <Hero />
      <Services />
      <WhyChooseUs />
      <Manifesto />
      <Process />
      <Testimonials />
      <Gallery />
      <ServiceAreas />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
};

export default Landing;
