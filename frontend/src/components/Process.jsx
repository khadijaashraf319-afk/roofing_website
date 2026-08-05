import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { processSteps } from '../mock';

const Process = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  return (
    <section className="relative py-24 bg-gradient-to-b from-[#0F0F0F] to-[#1A1A1A] overflow-hidden">
      {/* Top Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF6A00]/30 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-20 space-y-4"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Our Process</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            Simple. Transparent. <span className="text-[#FF6A00]">Professional.</span>
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            From first contact to final walkthrough, we make roofing hassle-free
          </p>
        </motion.div>

        {/* Process Steps */}
        <div className="relative">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-white/5 via-[#FF6A00]/20 to-white/5 transform -translate-y-1/2"></div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {processSteps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 50 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative group"
              >
                {/* Card */}
                <div className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 h-full hover:border-[#FF6A00]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#FF6A00]/20 hover:scale-105">
                  {/* Glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FF6A00]/0 to-transparent group-hover:from-[#FF6A00]/5 rounded-2xl transition-all duration-500"></div>
                  
                  <div className="relative z-10 space-y-4">
                    {/* Number Badge */}
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#FF6A00] to-[#FF8A30] rounded-xl text-white font-bold text-2xl shadow-lg shadow-[#FF6A00]/50 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                      {step.number}
                    </div>

                    {/* Content */}
                    <div className="space-y-3">
                      <h3 className="text-2xl font-bold text-white group-hover:text-[#FF6A00] transition-colors duration-300">
                        {step.title}
                      </h3>
                      <p className="text-white/70 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  {/* Arrow Connector (Desktop) */}
                  {index < processSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-8 transform -translate-y-1/2 text-[#FF6A00]/50 group-hover:text-[#FF6A00] transition-colors duration-300">
                      <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
                        <path d="M5 15H25M25 15L18 8M25 15L18 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 1 }}
          className="text-center mt-16"
        >
          <p className="text-white/60 text-lg mb-6">
            Ready to get started? Let's protect your home today.
          </p>
          <motion.a
            href="#contact"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center space-x-2 bg-transparent border-2 border-[#FF6A00] text-[#FF6A00] hover:bg-[#FF6A00] hover:text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-[#FF6A00]/50 group"
          >
            <span>Start Your Free Inspection</span>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default Process;
