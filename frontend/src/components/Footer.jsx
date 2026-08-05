import React from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter, Linkedin } from 'lucide-react';
import { companyInfo } from '../mock';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-[#0F0F0F] border-t border-white/10">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-white">
                <span className="text-[#FF6A00]">Florida</span> Premier Roofing
              </h3>
              <p className="text-white/60 mt-3 leading-relaxed">
                Florida's most trusted roofing company. Licensed, insured, and dedicated to protecting your home.
              </p>
            </div>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {[
                { icon: Facebook, href: companyInfo.socialLinks.facebook },
                { icon: Instagram, href: companyInfo.socialLinks.instagram },
                { icon: Twitter, href: companyInfo.socialLinks.twitter },
                { icon: Linkedin, href: companyInfo.socialLinks.linkedin }
              ].map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-white/5 hover:bg-[#FF6A00] border border-white/10 hover:border-[#FF6A00] rounded-full flex items-center justify-center text-white/60 hover:text-white transition-all duration-300"
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { label: 'Home', href: '#home' },
                { label: 'Our Services', href: '#services' },
                { label: 'Reviews', href: '#reviews' },
                { label: 'FAQ', href: '#faq' },
                { label: 'Contact Us', href: '#contact' }
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-white/60 hover:text-[#FF6A00] transition-colors duration-300 inline-flex items-center group"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-[#FF6A00] mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Our Services</h4>
            <ul className="space-y-3">
              {[
                'Emergency Roof Repair',
                'Roof Replacement',
                'Storm Damage Repair',
                'Roof Inspection',
                'Insurance Claims'
              ].map((service, index) => (
                <li key={index}>
                  <span className="text-white/60 hover:text-[#FF6A00] transition-colors duration-300 cursor-default inline-flex items-center group">
                    <span className="w-0 group-hover:w-2 h-0.5 bg-[#FF6A00] mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {service}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Contact Us</h4>
            <div className="space-y-4">
              <a
                href={`tel:${companyInfo.phone}`}
                className="flex items-start space-x-3 text-white/60 hover:text-[#FF6A00] transition-colors duration-300 group"
              >
                <Phone className="w-5 h-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div>
                  <div className="font-semibold text-white mb-1">Phone</div>
                  <div>{companyInfo.phone}</div>
                  <div className="text-sm mt-1">{companyInfo.hours}</div>
                </div>
              </a>

              <a
                href={`mailto:${companyInfo.email}`}
                className="flex items-start space-x-3 text-white/60 hover:text-[#FF6A00] transition-colors duration-300 group"
              >
                <Mail className="w-5 h-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div>
                  <div className="font-semibold text-white mb-1">Email</div>
                  <div className="break-all">{companyInfo.email}</div>
                </div>
              </a>

              <div className="flex items-start space-x-3 text-white/60">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white mb-1">Address</div>
                  <div>{companyInfo.address}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-white/50 text-sm text-center md:text-left">
              © {currentYear} Florida Premier Roofing. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-white/50 hover:text-[#FF6A00] transition-colors duration-300">
                Privacy Policy
              </a>
              <a href="#" className="text-white/50 hover:text-[#FF6A00] transition-colors duration-300">
                Terms of Service
              </a>
              <a href="#" className="text-white/50 hover:text-[#FF6A00] transition-colors duration-300">
                Sitemap
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Floating CTA Button - Mobile Only */}
      <motion.a
        href={`tel:${companyInfo.phone}`}
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="md:hidden fixed bottom-6 right-6 z-40 bg-[#FF6A00] hover:bg-[#FF7A10] text-white p-4 rounded-full shadow-2xl shadow-[#FF6A00]/50 flex items-center justify-center group"
      >
        <Phone className="w-6 h-6 animate-pulse" />
      </motion.a>
    </footer>
  );
};

export default Footer;
