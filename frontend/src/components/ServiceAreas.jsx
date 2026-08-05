import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { MapPin } from 'lucide-react';

const ServiceAreas = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const cities = [
    'Miami', 'Orlando', 'Tampa', 'Jacksonville',
    'Fort Lauderdale', 'St. Petersburg', 'Cape Coral', 'Tallahassee',
    'West Palm Beach', 'Sarasota', 'Naples', 'Fort Myers'
  ];

  return (
    <section id="areas" className="relative py-24 bg-[#1A1A1A] overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF6A00]/30 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Service Areas</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            Serving All of <span className="text-[#FF6A00]">Florida</span>
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            From the Panhandle to the Keys — we've got Florida covered
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative rounded-2xl overflow-hidden border border-white/10 h-[400px] lg:h-[500px] group"
          >
            <div className="absolute inset-0 bg-[#FF6A00]/5 z-10 pointer-events-none group-hover:bg-[#FF6A00]/0 transition-colors duration-500"></div>
            <iframe
              title="Florida Service Areas"
              src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d3410953.6857!2d-83.0!3d27.99!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sus!4v1700000000000"
              width="100%"
              height="100%"
              style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) brightness(0.9) contrast(1.1)' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </motion.div>

          {/* Cities Grid */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Cities We Serve</h3>
              <p className="text-white/60">Fast response times across every major Florida city.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {cities.map((city, index) => (
                <motion.div
                  key={city}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.4 + index * 0.05 }}
                  whileHover={{ scale: 1.05, y: -3 }}
                  className="group flex items-center space-x-2 bg-white/5 hover:bg-[#FF6A00]/10 border border-white/10 hover:border-[#FF6A00]/50 rounded-xl px-4 py-3 transition-all duration-300"
                >
                  <MapPin className="w-4 h-4 text-[#FF6A00] group-hover:scale-110 transition-transform" />
                  <span className="text-white/80 group-hover:text-white text-sm font-medium">{city}</span>
                </motion.div>
              ))}
            </div>

            <div className="pt-6 border-t border-white/10">
              <p className="text-white/60 text-sm">
                Don't see your city? We travel throughout Florida for larger projects. Call us to confirm.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ServiceAreas;
