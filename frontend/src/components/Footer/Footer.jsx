
import React from "react";
import { motion } from "framer-motion";
import "./Footer.css";

const footerLinks = [
  {
    title: "Platform",
    links: [
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Our Impact", href: "/#impact" },
      { label: "Community", href: "/#community" },
      { label: "Get Started", href: "/#cta" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Our Mission", href: "/#problem" },
      { label: "Citizen Power", href: "/#community" },
      { label: "Take Action", href: "/#cta" },
    ],
  },
];

const socialLinks = [
  { label: "GH", name: "GitHub", href: "https://github.com" },
  { label: "IG", name: "Instagram", href: "https://instagram.com" },
  { label: "in", name: "LinkedIn", href: "https://linkedin.com" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut",
    },
  },
};

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="cp-footer" id="footer">
      {/* Background effects */}
      <div className="footer-glow footer-glow-one" />
      <div className="footer-glow footer-glow-two" />
      <div className="footer-grid-bg" />

      <div className="footer-container">

        {/* Top banner */}
        <motion.div
          className="footer-top-strip"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="footer-top-content">
            <span className="footer-live-dot" />
            <span>Every voice matters. Every action counts.</span>
          </div>

          <a href="/#cta" className="footer-top-link">
            Be the change
            <span className="footer-arrow">↗</span>
          </a>
        </motion.div>

        {/* Main footer */}
        <motion.div
          className="footer-main"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >

          {/* Brand */}
          <motion.div
            className="footer-brand-column"
            variants={itemVariants}
          >
            <a href="/" className="footer-brand">
              <div className="footer-brand-icon">
                <span>⌁</span>
              </div>

              <span className="footer-brand-name">
                Civic<span>Pulse</span>
              </span>
            </a>

            <p className="footer-brand-description">
              Turning citizen voices into collective action.
              Together, we can build cleaner, safer, and better
              communities for everyone.
            </p>

            <div className="footer-location">
              <span className="footer-symbol">⌖</span>
              <span>Built for communities, everywhere.</span>
            </div>

            {/* Social links */}
            <div className="footer-socials">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  whileHover={{ y: -5, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span>{social.label}</span>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Navigation columns */}
          {footerLinks.map((group) => (
            <motion.div
              className="footer-links-column"
              key={group.title}
              variants={itemVariants}
            >
              <h3>{group.title}</h3>

              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>
                      <span>{link.label}</span>
                      <span className="footer-arrow">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          {/* Contact */}
          <motion.div
            className="footer-contact-column"
            variants={itemVariants}
          >
            <h3>Stay Connected</h3>

            <p>
              Have an idea, suggestion, or want to collaborate?
              Be a part of the change.
            </p>

            <a href="/contact" className="footer-contact-link">
              <span className="footer-contact-icon">✉</span>
              <span>Connect with CivicPulse</span>
              <span className="footer-arrow">↗</span>
            </a>

            <div className="footer-community-note">
              <span>◎</span>
              <span>Powered by people. Driven by change.</span>
            </div>
          </motion.div>

        </motion.div>

        {/* Divider */}
        <div className="footer-divider" />

        {/* Bottom section */}
        <motion.div
          className="footer-bottom"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="footer-copyright">
            © {currentYear} CivicPulse. All rights reserved.
          </p>

          <p className="footer-made-with">
            Made with <span className="footer-heart">♥</span> for
            better communities.
          </p>

          <motion.button
            className="footer-back-top"
            onClick={scrollToTop}
            whileHover={{ y: -4, scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Back to top"
          >
            Back to top
            <span>↑</span>
          </motion.button>
        </motion.div>

      </div>
    </footer>
  );
};

export default Footer;
