import React, { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  ArrowUpRight,
  MapPin,
  Users,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import "./CTA.css";

const floatingParticles = [
  { id: 1, x: "8%", y: "20%", delay: 0 },
  { id: 2, x: "18%", y: "75%", delay: 0.5 },
  { id: 3, x: "32%", y: "12%", delay: 1 },
  { id: 4, x: "68%", y: "18%", delay: 0.3 },
  { id: 5, x: "85%", y: "70%", delay: 0.8 },
  { id: 6, x: "94%", y: "25%", delay: 1.2 },
  { id: 7, x: "50%", y: "85%", delay: 0.6 },
];

const principles = [
  {
    icon: MapPin,
    title: "Report",
    description: "Make local problems visible.",
  },
  {
    icon: Users,
    title: "Unite",
    description: "Bring citizens together.",
  },
  {
    icon: ShieldCheck,
    title: "Transform",
    description: "Drive civic accountability.",
  },
];

/* the heartbeat that runs under the headline */
const ECG = "M0 14 H92 l10 -4 l8 4 l8 -12 l10 24 l8 -12 l8 0 H280";

const EASE = [0.22, 1, 0.36, 1];

/* each headline line rises out of its own mask */
const headVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13 } },
};

const lineVariants = {
  hidden: { y: "112%" },
  visible: { y: "0%", transition: { duration: 0.95, ease: EASE } },
};

/* the trigger lives on the h2 (not on the clipped line), so it always fires */
const HeadLine = ({ children, className }) => (
  <span className={`cta-line ${className}`} aria-hidden="true">
    <motion.span className="cta-line-inner" variants={lineVariants}>
      {children}
    </motion.span>
  </span>
);

const CTA = () => {
  const reduce = useReducedMotion();
  const bgRef = useRef(null);

  /* a soft light follows the cursor and brightens the grid under it */
  const onMove = (e) => {
    if (reduce || e.pointerType === "touch" || !bgRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const el = bgRef.current;
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.style.setProperty("--glow", "1");
  };

  const onLeave = () => {
    bgRef.current?.style.setProperty("--glow", "0");
  };

  return (
    <section
      className="cta-section"
      id="get-involved"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {/* BACKGROUND */}
      <div className="cta-background" ref={bgRef}>
        <div className="cta-glow cta-glow-one" />
        <div className="cta-glow cta-glow-two" />
        <div className="cta-grid" />
        <div className="cta-grid-lit" />
        <div className="cta-torch" />

        {floatingParticles.map((particle) => (
          <motion.span
            key={particle.id}
            className="cta-particle"
            style={{
              left: particle.x,
              top: particle.y,
            }}
            animate={{
              y: [0, -22, 0],
              opacity: [0.25, 0.9, 0.25],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 4 + particle.delay,
              repeat: Infinity,
              delay: particle.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="cta-container">
        {/* TOP LABEL */}
        <motion.div
          className="cta-eyebrow"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Sparkles size={15} />
          06 / BE THE CHANGE
        </motion.div>

        {/* MAIN HEADING */}
        <div className="cta-heading">
          <motion.h2
            aria-label="Your city. Your voice. Your CivicPulse."
            variants={headVariants}
            initial={reduce ? "visible" : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <HeadLine className="cta-line-plain">YOUR CITY.</HeadLine>
            <HeadLine className="cta-line-accent">YOUR VOICE.</HeadLine>
            <HeadLine className="cta-line-outline">YOUR CIVICPULSE.</HeadLine>
          </motion.h2>

          {/* the "pulse": draws itself, then a spark keeps travelling along it */}
          <svg
            className="cta-ecg"
            viewBox="0 0 280 28"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d={ECG}
              className="cta-ecg-base"
              initial={reduce ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, delay: 0.9, ease: "easeInOut" }}
            />
            <path d={ECG} pathLength="100" className="cta-ecg-scan" />
          </svg>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
          >
            Don't let everyday civic problems go unnoticed.
            Take the first step, raise your voice and help
            build a city that listens to its people.
          </motion.p>
        </div>

        {/* CTA BUTTONS */}
        <motion.div
          className="cta-actions"
          initial={reduce ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.25 }}
        >
          <motion.a
            href="#how-it-works"
            className="cta-primary-button"
            whileHover={{
              scale: 1.045,
              boxShadow: "0 0 35px rgba(67,238,224,0.3)",
            }}
            whileTap={{ scale: 0.96 }}
          >
            <span>Discover how it works</span>
            <ArrowUpRight size={19} />
          </motion.a>

          <motion.a
            href="#community"
            className="cta-secondary-button"
            whileHover={{
              scale: 1.04,
              borderColor: "rgba(67,238,224,0.7)",
            }}
            whileTap={{ scale: 0.96 }}
          >
            <Users size={18} />
            <span>Explore the community</span>
          </motion.a>
        </motion.div>

        {/* PRINCIPLES */}
        <motion.div
          className="cta-principles"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.15,
              },
            },
          }}
        >
          {/* edge lines draw in from the centre */}
          {["top", "bottom"].map((edge) => (
            <motion.span
              key={edge}
              className={`cta-rule cta-rule-${edge}`}
              variants={{
                hidden: { scaleX: 0 },
                visible: {
                  scaleX: 1,
                  transition: { duration: 1.2, ease: EASE },
                },
              }}
            />
          ))}

          {principles.map((principle, index) => {
            const Icon = principle.icon;

            return (
              <React.Fragment key={principle.title}>
                <motion.div
                  className="cta-principle"
                  variants={{
                    hidden: { opacity: 0, y: 25 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.6 },
                    },
                  }}
                >
                  {/* Report → Unite → Transform: the icons light up in turn */}
                  <div
                    className="cta-principle-icon"
                    style={{ "--i": index }}
                  >
                    <Icon size={20} />
                  </div>

                  <div>
                    <strong>{principle.title}</strong>
                    <span>{principle.description}</span>
                  </div>
                </motion.div>

                {index !== principles.length - 1 && (
                  <div className="cta-principle-divider" />
                )}
              </React.Fragment>
            );
          })}
        </motion.div>

        {/* FINAL STATEMENT */}
        <motion.div
          className="cta-final-message"
          initial={reduce ? false : { opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="cta-heart-icon"
            animate={{
              scale: [1, 1.12, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <span className="cta-heart-ring" />
            <span className="cta-heart-ring" />
            <Heart size={18} />
          </motion.div>

          <p>
            Built around people. Driven by accountability.
            <strong> Powered by collective action.</strong>
          </p>
        </motion.div>

        {/* DECORATIVE ORBIT */}
        <motion.div
          className="cta-orbit"
          animate={{ rotate: 360 }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <span />
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;