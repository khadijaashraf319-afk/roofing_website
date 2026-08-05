import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const Manifesto = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const chapters = [
    {
      number: '01',
      title: 'Craft over Speed',
      body: "A roof isn't a rush job — it's a shield that protects everything you love. Every seam, every fastener, every flashing is placed with the care it deserves."
    },
    {
      number: '02',
      title: 'Transparent by Design',
      body: 'No hidden fees. No high-pressure sales. Just honest quotes, clear timelines, and photos of every step so you always know exactly what you paid for.'
    },
    {
      number: '03',
      title: 'Storm-Ready. Always.',
      body: 'Florida weather doesn\'t wait. Neither do we. Our crews are on standby 24/7 for hurricanes, tropical storms, and the leaks that never call ahead.'
    }
  ];

  // Marquee content - editorial style
  const marqueeItems = [
    'Licensed & Insured',
    '★',
    'Lifetime Warranty',
    '★',
    '2-Hour Emergency Response',
    '★',
    'Insurance Claim Experts',
    '★',
    '15+ Years in Florida',
    '★'
  ];

  return (
    <section className="relative bg-[#0F0F0F] overflow-hidden">
      {/* Marquee Strip */}
      <div className="border-y border-white/10 py-6 bg-[#1A1A1A]">
        <div className="flex overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span
                key={idx}
                className={`mx-8 text-2xl md:text-4xl font-bold ${item === '★' ? 'text-[#FF6A00]' : 'text-white/70'}`}
                style={{ fontFamily: item === '★' ? 'inherit' : "'Playfair Display', serif" }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Manifesto Chapters */}
      <div ref={ref} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="mb-16 max-w-3xl"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Our Manifesto</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mt-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            Built on <em className="text-[#FF6A00] not-italic">principles</em>,<br />
            not shortcuts.
          </h2>
        </motion.div>

        <div className="space-y-16">
          {chapters.map((chapter, index) => (
            <motion.div
              key={chapter.number}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.2 + index * 0.2 }}
              className="grid md:grid-cols-12 gap-6 md:gap-12 items-start pb-16 border-b border-white/10 last:border-0 last:pb-0"
            >
              {/* Chapter Number */}
              <div className="md:col-span-2">
                <div className="text-6xl md:text-7xl font-bold text-[#FF6A00]/30 leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {chapter.number}
                </div>
              </div>

              {/* Chapter Content */}
              <div className="md:col-span-6">
                <h3 className="text-3xl md:text-4xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {chapter.title}
                </h3>
              </div>

              <div className="md:col-span-4">
                <p className="text-lg text-white/70 leading-relaxed">
                  {chapter.body}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Marquee */}
      <div className="border-y border-white/10 py-6 bg-[#1A1A1A]">
        <div className="flex overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap" style={{ animationDirection: 'reverse' }}>
            {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span
                key={idx}
                className={`mx-8 text-2xl md:text-4xl font-bold ${item === '★' ? 'text-[#FF6A00]' : 'text-white/70'}`}
                style={{ fontFamily: item === '★' ? 'inherit' : "'Playfair Display', serif" }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Manifesto;
