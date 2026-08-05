import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Star, Quote } from 'lucide-react';
import { publicApi } from '../services/api';

const Testimonials = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    publicApi.getTestimonials().then(setTestimonials).catch(console.error);
  }, []);

  return (
    <section id="reviews" className="relative py-24 bg-[#1A1A1A] overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-[#FF6A00]/5 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-[#FF6A00]/10 rounded-full blur-[120px]"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Testimonials</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            What Our <span className="text-[#FF6A00]">Customers</span> Say
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Don't just take our word for it—hear from homeowners who trust us with their roofs
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-[#FF6A00]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#FF6A00]/20"
            >
              {/* Quote Icon */}
              <div className="absolute top-6 right-6 text-[#FF6A00]/20 group-hover:text-[#FF6A00]/40 transition-colors duration-300">
                <Quote className="w-12 h-12" />
              </div>

              <div className="relative z-10 space-y-4">
                {/* Stars */}
                <div className="flex space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-[#FF6A00] text-[#FF6A00]" />
                  ))}
                </div>

                {/* Testimonial Text */}
                <p className="text-white/80 text-lg leading-relaxed">
                  "{testimonial.text}"
                </p>

                {/* Author Info */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <div>
                    <h4 className="text-white font-semibold">{testimonial.name}</h4>
                    <p className="text-white/50 text-sm">{testimonial.location}</p>
                  </div>
                  <div className="text-white/40 text-sm">{testimonial.date}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center space-x-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full px-8 py-4">
            <div className="flex -space-x-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 fill-[#FF6A00] text-[#FF6A00]" />
              ))}
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <div className="text-left">
              <div className="text-white font-bold text-lg">4.9 out of 5</div>
              <div className="text-white/60 text-sm">Based on 500+ reviews</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
