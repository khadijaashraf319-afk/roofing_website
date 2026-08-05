import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import * as LucideIcons from 'lucide-react';
import { trustBadges } from '../mock';

const WhyChooseUs = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const getIcon = (iconName) => {
    const iconMap = {
      'shield-check': LucideIcons.ShieldCheck,
      'zap': LucideIcons.Zap,
      'award': LucideIcons.Award,
      'credit-card': LucideIcons.CreditCard
    };
    const Icon = iconMap[iconName] || LucideIcons.Star;
    return <Icon className="w-10 h-10" />;
  };

  return (
    <section className="relative py-24 bg-[#0F0F0F] overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 right-0 w-72 h-72 bg-[#FF6A00]/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-20 left-0 w-72 h-72 bg-[#FF6A00]/5 rounded-full blur-[100px]"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Why Choose Us</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            Florida's <span className="text-[#FF6A00]">Premier</span> Choice
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            We don't just fix roofs—we protect your most valuable investment
          </p>
        </motion.div>

        {/* Trust Badges Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {trustBadges.map((badge, index) => (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              whileHover={{ y: -10, scale: 1.03 }}
              className="group relative"
            >
              {/* Card */}
              <div className="relative bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-sm border border-white/10 rounded-2xl p-8 h-full hover:border-[#FF6A00]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#FF6A00]/20">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#FF6A00]/0 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500"></div>
                
                <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                  {/* Icon Circle */}
                  <div className="w-20 h-20 bg-[#FF6A00]/10 rounded-full flex items-center justify-center text-[#FF6A00] group-hover:bg-[#FF6A00] group-hover:text-white transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                    {getIcon(badge.icon)}
                  </div>

                  {/* Content */}
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white group-hover:text-[#FF6A00] transition-colors duration-300">
                      {badge.title}
                    </h3>
                    <p className="text-white/60 text-sm leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {[
            { number: '15+', label: 'Years Experience' },
            { number: '5,000+', label: 'Projects Completed' },
            { number: '24/7', label: 'Emergency Service' },
            { number: '100%', label: 'Satisfaction Rate' }
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
              className="text-center space-y-2 group cursor-default"
            >
              <div className="text-4xl lg:text-5xl font-bold text-[#FF6A00] group-hover:scale-110 transition-transform duration-300">
                {stat.number}
              </div>
              <div className="text-white/60 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
