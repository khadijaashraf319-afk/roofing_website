import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import * as LucideIcons from 'lucide-react';
import { publicApi } from '../services/api';

const Services = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });
  const [services, setServices] = useState([]);

  useEffect(() => {
    publicApi.getServices().then(setServices).catch(console.error);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.6, 0.05, 0.01, 0.9]
      }
    }
  };

  const getIcon = (iconName) => {
    const iconMap = {
      'shield-alert': LucideIcons.ShieldAlert,
      'home': LucideIcons.Home,
      'cloud-lightning': LucideIcons.CloudLightning,
      'search': LucideIcons.Search,
      'file-text': LucideIcons.FileText
    };
    const Icon = iconMap[iconName] || LucideIcons.Home;
    return <Icon className="w-8 h-8" />;
  };

  return (
    <section id="services" className="relative py-24 bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-[#FF6A00]/50 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Our Services</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            Complete Roofing Solutions
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            From emergency repairs to complete replacements, we've got your roof covered
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-[#FF6A00]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#FF6A00]/20"
            >
              {/* Background Glow on Hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF6A00]/0 to-[#FF6A00]/0 group-hover:from-[#FF6A00]/5 group-hover:to-transparent rounded-2xl transition-all duration-500"></div>
              
              <div className="relative z-10 space-y-4">
                {/* Icon */}
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#FF6A00]/10 rounded-xl text-[#FF6A00] group-hover:bg-[#FF6A00] group-hover:text-white transition-all duration-300 group-hover:scale-110">
                  {getIcon(service.icon)}
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-white group-hover:text-[#FF6A00] transition-colors duration-300">
                    {service.title}
                  </h3>
                  <p className="text-white/70 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Number Badge */}
                <div className="absolute top-4 right-4 w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-white/30 font-bold text-sm group-hover:bg-[#FF6A00]/20 group-hover:text-[#FF6A00] transition-all duration-300">
                  {String(index + 1).padStart(2, '0')}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-16"
        >
          <p className="text-white/60 mb-6 text-lg">Need immediate assistance?</p>
          <motion.a
            href="#contact"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center space-x-2 bg-[#FF6A00] hover:bg-[#FF7A10] text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg shadow-[#FF6A00]/50 hover:shadow-xl hover:shadow-[#FF6A00]/70 group"
          >
            <span>Schedule Free Inspection</span>
            <LucideIcons.ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default Services;
