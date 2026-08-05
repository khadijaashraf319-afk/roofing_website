import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { companyInfo } from '../mock';
import { publicApi } from '../services/api';

const Hero = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    issue: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await publicApi.createLead({ ...formData, source: 'hero_form' });
      toast.success('Thanks! Our team will contact you shortly.', {
        description: 'Free inspection request received. Expect a call within 2 hours.'
      });
      setFormData({ name: '', phone: '', email: '', address: '', issue: '' });
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong. Please try again or call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Kinetic text reveal animation
  const textLines = [
    "Protect Your Home",
    "With Florida's Most",
    "Trusted Roofers"
  ];

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#1A1A1A] pt-20">
      {/* Background Image with Parallax Effect */}
      <motion.div
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.15 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1632778437619-8daaf6fd7b80?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1A1A1A]/95 via-[#1A1A1A]/90 to-[#1A1A1A]/95 z-0"></div>
      
      {/* Orange Accent Glow */}
      <div className="absolute top-1/4 -right-48 w-96 h-96 bg-[#FF6A00]/20 rounded-full blur-[120px] z-0"></div>
      <div className="absolute bottom-1/4 -left-48 w-96 h-96 bg-[#FF6A00]/10 rounded-full blur-[120px] z-0"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column - Hero Content */}
          <div className="text-left space-y-8">
            {/* Kinetic Title with Line-by-Line Reveal */}
            <div className="space-y-2 overflow-hidden">
              {textLines.map((line, index) => (
                <motion.div
                  key={index}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2 + index * 0.2,
                    ease: [0.6, 0.05, 0.01, 0.9]
                  }}
                >
                  <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight">
                    {line.split(' ').map((word, wordIndex) => (
                      <span
                        key={wordIndex}
                        className={word === "Florida's" || word === "Trusted" ? 'text-[#FF6A00]' : ''}
                      >
                        {word}{' '}
                      </span>
                    ))}
                  </h1>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="space-y-6"
            >
              <p className="text-xl sm:text-2xl text-white/80 font-light max-w-xl leading-relaxed">
                Emergency repairs, storm damage, complete replacements. Available 24/7 with rapid response and lifetime warranty.
              </p>

              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-6 pt-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-[#FF6A00] rounded-full animate-pulse"></div>
                  <span className="text-white/70 font-medium">Licensed & Insured</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-[#FF6A00] rounded-full animate-pulse"></div>
                  <span className="text-white/70 font-medium">2-Hour Emergency Response</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-[#FF6A00] rounded-full animate-pulse"></div>
                  <span className="text-white/70 font-medium">Lifetime Warranty</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <motion.a
                  href={`tel:${companyInfo.phone}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-[#FF6A00] hover:bg-[#FF7A10] text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg shadow-[#FF6A00]/50 hover:shadow-xl hover:shadow-[#FF6A00]/70 inline-flex items-center justify-center space-x-2 group"
                >
                  <span className="text-lg">Call Now: {companyInfo.phone}</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.a>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Premium Lead Form */}
          <motion.div
            initial={{ opacity: 0, x: 50, rotateY: -15 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="relative"
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl hover:shadow-[#FF6A00]/20 transition-all duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF6A00]/5 to-transparent rounded-3xl"></div>
              
              <div className="relative z-10 space-y-6">
                <div className="text-center space-y-2">
                  <h3 className="text-3xl font-bold text-white">Get Your Free Estimate</h3>
                  <p className="text-white/60">No obligation • Fast response • Expert advice</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      name="name"
                      data-testid="hero-name-input"
                      placeholder="Full Name *"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  <div>
                    <input
                      type="tel"
                      name="phone"
                      data-testid="hero-phone-input"
                      placeholder="Phone Number *"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      name="email"
                      data-testid="hero-email-input"
                      placeholder="Email Address *"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      name="address"
                      data-testid="hero-address-input"
                      placeholder="Property Address *"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                    />
                  </div>
                  <div>
                    <textarea
                      name="issue"
                      data-testid="hero-issue-input"
                      placeholder="Describe Your Roofing Issue *"
                      value={formData.issue}
                      onChange={handleChange}
                      required
                      rows="4"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300 resize-none"
                    />
                  </div>
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ scale: submitting ? 1 : 1.02 }}
                    whileTap={{ scale: submitting ? 1 : 0.98 }}
                    data-testid="hero-lead-submit-btn"
                    className="w-full bg-[#FF6A00] hover:bg-[#FF7A10] disabled:opacity-70 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-[#FF6A00]/50 hover:shadow-xl hover:shadow-[#FF6A00]/70 flex items-center justify-center space-x-2 group"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-lg">Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-lg">Request Free Inspection</span>
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </motion.button>
                </form>

                <p className="text-center text-white/40 text-sm">
                  By submitting, you agree to our terms. We respect your privacy.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 1, repeat: Infinity, repeatType: 'reverse' }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10"
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-[#FF6A00] rounded-full animate-bounce"></div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
