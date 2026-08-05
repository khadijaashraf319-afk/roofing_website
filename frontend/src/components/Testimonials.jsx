import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Star, Quote, Send, X, Loader2, MessageSquarePlus } from 'lucide-react';
import { toast } from 'sonner';
import { publicApi } from '../services/api';

const Testimonials = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [testimonials, setTestimonials] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);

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

        {/* Trust Indicator + Leave Review CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mt-16 flex flex-col items-center gap-6"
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

          <motion.button
            onClick={() => setShowReviewModal(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            data-testid="leave-review-btn"
            className="inline-flex items-center space-x-2 bg-transparent border-2 border-[#FF6A00] text-[#FF6A00] hover:bg-[#FF6A00] hover:text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-[#FF6A00]/50 group"
          >
            <MessageSquarePlus className="w-5 h-5" />
            <span>Share Your Experience</span>
          </motion.button>
        </motion.div>
      </div>

      {/* Review Submission Modal */}
      <AnimatePresence>
        {showReviewModal && (
          <ReviewModal onClose={() => setShowReviewModal(false)} />
        )}
      </AnimatePresence>
    </section>
  );
};

const ReviewModal = ({ onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    rating: 5,
    text: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.text.length < 10) {
      toast.error('Please write a review of at least 10 characters');
      return;
    }
    setSubmitting(true);
    try {
      await publicApi.submitTestimonial(formData);
      toast.success('Thank you! Your review has been submitted for approval.', {
        description: 'It will appear on the site once reviewed by our team.'
      });
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[#1A1A1A] border border-white/10 rounded-3xl p-8 w-full max-w-lg my-8"
      >
        {/* Orange glow */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#FF6A00]/20 rounded-full blur-[100px] pointer-events-none"></div>

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="relative z-10">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-white">Share Your Experience</h2>
            <p className="text-white/60 mt-2">Reviews are moderated before they go live.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Rating Stars */}
            <div>
              <label className="text-white/80 text-sm font-medium mb-2 block">Your Rating</label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => handleChange('rating', star)}
                    data-testid={`review-star-${star}`}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        (hoverRating || formData.rating) >= star
                          ? 'fill-[#FF6A00] text-[#FF6A00]'
                          : 'text-white/20'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-white/80 text-sm font-medium mb-2 block">Your Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                data-testid="review-name-input"
                placeholder="e.g. Sarah Martinez"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
              />
            </div>

            <div>
              <label className="text-white/80 text-sm font-medium mb-2 block">Location</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
                data-testid="review-location-input"
                placeholder="e.g. Miami, FL"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all"
              />
            </div>

            <div>
              <label className="text-white/80 text-sm font-medium mb-2 block">Your Review</label>
              <textarea
                required
                value={formData.text}
                onChange={(e) => handleChange('text', e.target.value)}
                data-testid="review-text-input"
                rows={5}
                placeholder="Tell others about your experience..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] transition-all resize-none"
              />
              <p className="text-white/40 text-xs mt-1">
                {formData.text.length} / 2000 characters (min 10)
              </p>
            </div>

            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={{ scale: submitting ? 1 : 1.02 }}
              whileTap={{ scale: submitting ? 1 : 0.98 }}
              data-testid="review-submit-btn"
              className="w-full bg-[#FF6A00] hover:bg-[#FF7A10] disabled:opacity-70 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-semibold transition-all shadow-lg shadow-[#FF6A00]/50 flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /><span>Submitting...</span></>
              ) : (
                <><Send className="w-5 h-5" /><span>Submit Review</span></>
              )}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Testimonials;
