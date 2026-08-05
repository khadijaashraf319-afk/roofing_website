import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { publicApi } from '../services/api';

const Gallery = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [viewMode, setViewMode] = useState('after'); // 'before' or 'after'
  const [galleryItems, setGalleryItems] = useState([]);

  useEffect(() => {
    publicApi.getGallery().then(setGalleryItems).catch(console.error);
  }, []);

  return (
    <section className="relative py-24 bg-gradient-to-b from-[#1A1A1A] to-[#0F0F0F] overflow-hidden">
      {/* Top Divider */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF6A00]/30 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-[#FF6A00] font-semibold uppercase tracking-wider text-sm">Our Work</span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
            Before & After <span className="text-[#FF6A00]">Transformations</span>
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            See the difference quality roofing makes
          </p>
        </motion.div>

        {/* Gallery Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {galleryItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 50 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="group relative cursor-pointer"
              onClick={() => setSelectedImage(item)}
            >
              <div className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden hover:border-[#FF6A00]/50 transition-all duration-500 hover:shadow-2xl hover:shadow-[#FF6A00]/20">
                {/* Before/After Image Container */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  {/* Before Image */}
                  <motion.div
                    className="absolute inset-0"
                    initial={{ clipPath: 'inset(0 50% 0 0)' }}
                    whileHover={{ clipPath: 'inset(0 0% 0 0)' }}
                    transition={{ duration: 0.5 }}
                  >
                    <img
                      src={item.before}
                      alt={`${item.title} - Before`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white font-bold text-lg">
                      BEFORE
                    </div>
                  </motion.div>

                  {/* After Image */}
                  <div className="absolute inset-0">
                    <img
                      src={item.after}
                      alt={`${item.title} - After`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                    <div className="absolute bottom-4 right-4 text-white font-bold text-lg">
                      AFTER
                    </div>
                  </div>

                  {/* Divider Line */}
                  <div className="absolute inset-y-0 left-1/2 w-1 bg-[#FF6A00] transform -translate-x-1/2 group-hover:left-0 transition-all duration-500"></div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-[#FF6A00]/0 group-hover:bg-[#FF6A00]/10 transition-all duration-300"></div>
                </div>

                {/* Info */}
                <div className="p-6 space-y-2">
                  <h3 className="text-xl font-bold text-white group-hover:text-[#FF6A00] transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="text-white/60 text-sm">{item.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* View All CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-center mt-16"
        >
          <p className="text-white/60 text-lg mb-6">
            Want to see your home transformed? Let's talk.
          </p>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <img
                    src={viewMode === 'before' ? selectedImage.before : selectedImage.after}
                    alt={selectedImage.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{selectedImage.title}</h3>
                      <p className="text-white/60">{selectedImage.location}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setViewMode('before')}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                          viewMode === 'before'
                            ? 'bg-[#FF6A00] text-white'
                            : 'bg-white/10 text-white/60 hover:bg-white/20'
                        }`}
                      >
                        Before
                      </button>
                      <button
                        onClick={() => setViewMode('after')}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                          viewMode === 'after'
                            ? 'bg-[#FF6A00] text-white'
                            : 'bg-white/10 text-white/60 hover:bg-white/20'
                        }`}
                      >
                        After
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -top-4 -right-4 w-10 h-10 bg-[#FF6A00] hover:bg-[#FF7A10] text-white rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Gallery;
