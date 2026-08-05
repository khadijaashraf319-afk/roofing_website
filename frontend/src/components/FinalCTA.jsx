import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Phone, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { companyInfo } from '../mock';
import { publicApi } from '../services/api';

const FinalCTA = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1
  });

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await publicApi.createLead({
        ...formData,
        address: 'Not provided',
        issue: 'Requested free inspection via CTA section',
        source: 'cta_form'
      });
      toast.success('Thanks! We\'ll be in touch shortly.', {
        description: 'Expect a response within 2 hours during business hours.'
      });
      setFormData({ name: '', phone: '', email: '' });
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

  return (
    <section id="contact" className="relative py-24 bg-gradient-to-b from-[#0F0F0F] to-[#1A1A1A] overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1513584684374-8bab748fbf90?w=1920&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}></div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F0F]/95 via-[#1A1A1A]/90 to-[#0F0F0F]/95"></div>

      {/* Orange Glow */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#FF6A00]/10 rounded-full blur-[150px]"></div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center space-y-8"
        >
          {/* Header */}
          <div className="space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={inView ? { scale: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-[#FF6A00]/20 rounded-full"
            >
              <div className="w-16 h-16 bg-[#FF6A00] rounded-full flex items-center justify-center animate-pulse">
                <Phone className="w-8 h-8 text-white" />
              </div>
            </motion.div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Ready to Protect Your <span className="text-[#FF6A00]">Home?</span>
            </h2>
            <p className="text-xl sm:text-2xl text-white/70 max-w-3xl mx-auto">
              Schedule your free inspection today. Our experts are standing by to provide you with a no-obligation quote.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
            <motion.a
              href={`tel:${companyInfo.phone}`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[#FF6A00] hover:bg-[#FF7A10] text-white px-10 py-5 rounded-full font-bold text-lg transition-all duration-300 shadow-2xl shadow-[#FF6A00]/50 hover:shadow-[#FF6A00]/70 inline-flex items-center space-x-3 group"
            >
              <Phone className="w-6 h-6" />
              <span>Call Now: {companyInfo.phone}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </div>

          {/* Quick Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 max-w-2xl mx-auto"
          >
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 hover:border-[#FF6A00]/30 transition-all duration-500">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">
                Or Request a Free Inspection
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                  />
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3.5 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all duration-300"
                />
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: submitting ? 1 : 1.02 }}
                  whileTap={{ scale: submitting ? 1 : 0.98 }}
                  data-testid="cta-lead-submit-btn"
                  className="w-full bg-[#FF6A00] hover:bg-[#FF7A10] disabled:opacity-70 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-300 shadow-lg shadow-[#FF6A00]/50 hover:shadow-xl hover:shadow-[#FF6A00]/70 flex items-center justify-center space-x-2 group"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Schedule Free Inspection</span>
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap items-center justify-center gap-8 pt-12 text-white/60"
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#FF6A00] rounded-full"></div>
              <span>No Obligation</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#FF6A00] rounded-full"></div>
              <span>Fast Response</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#FF6A00] rounded-full"></div>
              <span>Licensed & Insured</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#FF6A00] rounded-full"></div>
              <span>Lifetime Warranty</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default FinalCTA;
