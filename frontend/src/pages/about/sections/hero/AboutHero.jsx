import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Activity,
  Radio,
  Users,
  ShieldCheck,
} from "lucide-react";
import "./AboutHero.css";

const floatingSignals = [
  { id: 1, left: "12%", top: "22%", delay: 0 },
  { id: 2, left: "82%", top: "18%", delay: 0.7 },
  { id: 3, left: "74%", top: "76%", delay: 1.2 },
  { id: 4, left: "21%", top: "79%", delay: 0.4 },
  { id: 5, left: "91%", top: "49%", delay: 1.6 },
];

/* the three voices that feed the city's pulse */
const nodes = [
  { key: "top", icon: Users, label: "COMMUNITY" },
  { key: "right", icon: Radio, label: "REPORTS" },
  { key: "bottom", icon: ShieldCheck, label: "ACCOUNTABILITY" },
];

const EASE = [0.22, 1, 0.36, 1];

/* headline: each line rises out of its own mask, one after another.
   (driven on mount, so it never waits on a scroll trigger) */
const headVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13, delayChildren: 0.25 } },
};

const lineVariants = {
  hidden: { y: "112%" },
  visible: { y: "0%", transition: { duration: 0.95, ease: EASE } },
};

const AboutHero = () => {
  const reduce = useReducedMotion();
  const [pulses, setPulses] = useState([]);

  const scrollToStory = () => {
    document.getElementById("about-story")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  /* click / tap the visual to add your own voice to the city */
  const addVoice = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const id = `${Date.now()}-${Math.round(e.clientX)}`;
    setPulses((p) => [
      ...p.slice(-3),
      {
        id,
        x: ((e.clientX - r.left) / r.width) * 100,
        y: ((e.clientY - r.top) / r.height) * 100,
      },
    ]);
  };

  const dropVoice = (id) => setPulses((p) => p.filter((v) => v.id !== id));

  return (
    <section className="about-hero" id="about">
      {/* Atmospheric background */}
      <div className="about-hero-background" aria-hidden="true">
        <div className="about-hero-glow about-hero-glow-one" />
        <div className="about-hero-glow about-hero-glow-two" />
        <div className="about-hero-grid" />
        <div className="about-hero-orbit about-hero-orbit-one" />
        <div className="about-hero-orbit about-hero-orbit-two" />

        {floatingSignals.map((signal) => (
          <motion.span
            key={signal.id}
            className="about-hero-signal"
            style={{ left: signal.left, top: signal.top }}
            animate={{
              y: [0, -12, 0],
              opacity: [0.25, 0.8, 0.25],
              scale: [0.8, 1.15, 0.8],
            }}
            transition={{
              duration: 3.5 + signal.delay,
              delay: signal.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <div className="about-hero-container">
        <div className="about-hero-content">
          <motion.div
            className="about-hero-eyebrow"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            <span className="about-hero-eyebrow-dot" />
            <span>01 / THE STORY BEHIND CIVICPULSE</span>
          </motion.div>

          <motion.h1
            aria-label="Cities change when people are heard."
            variants={headVariants}
            initial={reduce ? "visible" : "hidden"}
            animate="visible"
          >
            <span className="about-line" aria-hidden="true">
              <motion.span className="about-line-inner" variants={lineVariants}>
                CITIES CHANGE
              </motion.span>
            </span>

            <span className="about-line" aria-hidden="true">
              <motion.span className="about-line-inner" variants={lineVariants}>
                WHEN <span className="about-hl">PEOPLE</span>
              </motion.span>
            </span>

            <span className="about-line about-line-outline" aria-hidden="true">
              <motion.span className="about-line-inner" variants={lineVariants}>
                ARE HEARD.
                {/* the voice gets heard: the outline fills, then lets go */}
                <span className="about-heard">ARE HEARD.</span>
              </motion.span>
            </span>
          </motion.h1>

          <motion.p
            className="about-hero-description"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.7 }}
          >
            CivicPulse brings citizens together to make civic issues visible,
            connect shared concerns and turn everyday voices into meaningful
            collective action.
          </motion.p>

          <motion.div
            className="about-hero-actions"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
          >
            <button
              type="button"
              className="about-hero-primary"
              onClick={scrollToStory}
            >
              <span>Discover our story</span>
              <ArrowUpRight size={18} />
            </button>

            <a className="about-hero-secondary" href="/#how-it-works">
              <span className="about-hero-play">
                <Activity size={17} />
              </span>
              <span>See what drives us</span>
            </a>
          </motion.div>
        </div>

        {/* CivicPulse identity visual: voices flow into the core,
            every arrival sends a pulse out through the city */}
        <motion.div
          className="about-hero-visual"
          initial={reduce ? false : { opacity: 0, scale: 0.88, x: 25 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: EASE }}
          onPointerDown={addVoice}
        >
          <div className="about-visual-ring about-visual-ring-outer" />
          <div className="about-visual-ring about-visual-ring-inner" />

          <div className="about-visual-connection connection-one" />
          <div className="about-visual-connection connection-two" />
          <div className="about-visual-connection connection-three" />

          <span className="about-packet packet-one" />
          <span className="about-packet packet-two" />
          <span className="about-packet packet-three" />

          <div className="about-visual-core">
            <span className="about-pulse" />
            <span className="about-pulse about-pulse-late" />

            <div className="about-visual-core-icon">
              <Activity size={42} strokeWidth={1.7} />
            </div>
            <strong>CivicPulse</strong>
            <span className="about-core-tag">THE PEOPLE'S SIGNAL</span>
          </div>

          {nodes.map((node, i) => {
            const Icon = node.icon;
            return (
              <div
                key={node.key}
                className={`about-visual-node about-visual-node-${node.key}`}
                style={{ "--k": i }}
              >
                <motion.div
                  initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: 0.7 + i * 0.14,
                    type: "spring",
                    stiffness: 220,
                    damping: 17,
                  }}
                >
                  <div className="about-node-float">
                    <div className="about-node-icon">
                      <span className="about-node-ping" />
                      <Icon size={19} />
                    </div>
                    <span className="about-node-label">{node.label}</span>
                  </div>
                </motion.div>
              </div>
            );
          })}

          <motion.div
            className="about-visual-caption"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.7 }}
          >
            <span className="about-caption-dot" />
            ONE CITY. MANY VOICES. ONE COLLECTIVE PULSE.
          </motion.div>

          {pulses.map((v) => (
            <span
              key={v.id}
              className="about-click-ring"
              style={{ left: `${v.x}%`, top: `${v.y}%` }}
              onAnimationEnd={() => dropVoice(v.id)}
            />
          ))}
        </motion.div>
      </div>

      <motion.button
        type="button"
        className="about-hero-scroll"
        onClick={scrollToStory}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        aria-label="Scroll to the next section"
      >
        <span>SCROLL TO EXPLORE</span>
        <motion.span
          className="about-scroll-icon"
          animate={reduce ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ArrowDown size={16} />
        </motion.span>
      </motion.button>
    </section>
  );
};

export default AboutHero;