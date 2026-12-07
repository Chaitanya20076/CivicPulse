import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Users,
  ScanSearch,
  Layers3,
  FileCheck2,
  Send,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  RadioTower,
} from "lucide-react";
import "./AboutDifferent.css";

const ease = [0.22, 1, 0.36, 1];

const differentiators = [
  {
    number: "01",
    icon: Users,
    title: "Many voices. One stronger report.",
    description:
      "Similar reports are brought together, helping a shared neighbourhood concern become harder to overlook.",
    accent: "mint",
  },
  {
    number: "02",
    icon: ScanSearch,
    title: "AI that understands the issue.",
    description:
      "Reports are analysed and classified by issue type and severity, giving each concern useful structure.",
    accent: "blue",
  },
  {
    number: "03",
    icon: FileCheck2,
    title: "The right authority. A clear complaint.",
    description:
      "CivicPulse researches the responsible authority and prepares a formal complaint with supporting evidence.",
    accent: "gold",
  },
  {
    number: "04",
    icon: RefreshCw,
    title: "Follow-through, not just submission.",
    description:
      "The process keeps attention on responses, follow-ups and whether the reported issue has actually been resolved.",
    accent: "violet",
  },
];

const citizenNodes = [
  { x: "10%", y: "16%", delay: 0.1 },
  { x: "4%", y: "47%", delay: 0.28 },
  { x: "12%", y: "79%", delay: 0.46 },
  { x: "30%", y: "5%", delay: 0.64 },
  { x: "31%", y: "91%", delay: 0.82 },
];

const AboutDifferent = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="about-different" id="about-different">
      <div className="different-bg" aria-hidden="true">
        <div className="different-grid" />
        <motion.span
          className="different-glow"
          animate={reduceMotion ? {} : { scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="different-shell">
        <motion.header
          className="different-header"
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease }}
        >
          <div className="different-eyebrow"><span />04 / THE CIVICPULSE DIFFERENCE</div>
          <div className="different-heading-line">
            <h2>WE DON'T STOP<br />AT <span>"REPORT<br className="different-mobile-break" /> SUBMITTED."</span></h2>
            <div className="different-heading-aside">
              <Sparkles size={19} />
              <p>We connect the dots between a citizen noticing a problem and a community pushing for change.</p>
            </div>
          </div>
        </motion.header>

        <div className="different-feature-layout">
          <motion.div
            className="different-visual"
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease }}
          >
            <div className="different-visual-top">
              <span><RadioTower size={14} /> CIVIC SIGNAL / LIVE MODEL</span>
              <span className="visual-status"><i /> CONNECTED</span>
            </div>

            <div className="signal-stage">
              <svg className="signal-lines" viewBox="0 0 520 390" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="signalGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0aa58f" stopOpacity=".12" />
                    <stop offset="55%" stopColor="#0aa58f" stopOpacity=".75" />
                    <stop offset="100%" stopColor="#0aa58f" stopOpacity=".2" />
                  </linearGradient>
                </defs>
                <path d="M 58 68 C 145 68, 150 190, 265 190" />
                <path d="M 30 190 C 135 190, 165 190, 265 190" />
                <path d="M 60 316 C 145 316, 150 190, 265 190" />
                <path d="M 165 28 C 205 28, 205 130, 265 190" />
                <path d="M 165 355 C 205 355, 205 250, 265 190" />
                <path d="M 265 190 C 355 190, 370 190, 455 190" className="signal-outgoing" />
              </svg>

              {citizenNodes.map((node, index) => (
                <motion.div
                  className="citizen-node"
                  key={index}
                  style={{ left: node.x, top: node.y }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: node.delay, duration: 0.55, ease }}
                  animate={reduceMotion ? {} : { y: [0, -5, 0] }}
                >
                  <Users size={15} />
                  <span>VOICE 0{index + 1}</span>
                </motion.div>
              ))}

              <motion.div
                className="signal-merge"
                initial={{ opacity: 0, scale: 0.65 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.8, duration: 0.7, ease }}
              >
                <motion.div
                  className="merge-rings"
                  animate={reduceMotion ? {} : { rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                />
                <div className="merge-core"><Layers3 size={25} /></div>
                <span className="merge-label">COLLECTIVE<br />SIGNAL</span>
              </motion.div>

              <motion.div
                className="authority-node"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 1.05, duration: 0.6, ease }}
              >
                <div className="authority-icon"><Send size={18} /></div>
                <span>FORMAL<br />ACTION</span>
              </motion.div>

              <motion.div
                className="signal-scan"
                animate={reduceMotion ? {} : { x: ["-5%", "105%"] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "linear", repeatDelay: 1.2 }}
              />
            </div>

            <div className="different-visual-bottom">
              <div><span className="visual-bottom-dot" /> MULTIPLE CITIZENS</div>
              <ArrowRight size={15} />
              <div><span className="visual-bottom-dot visual-bottom-dot-bright" /> ONE COLLECTIVE VOICE</div>
            </div>
          </motion.div>

          <div className="different-points">
            {differentiators.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.article
                  className={`different-point different-${item.accent}`}
                  key={item.number}
                  initial={{ opacity: 0, x: 36 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: index * 0.12, ease }}
                  whileHover={reduceMotion ? {} : { x: 7, transition: { duration: 0.2 } }}
                >
                  <div className="different-point-icon"><Icon size={19} /></div>
                  <div className="different-point-copy">
                    <div className="different-point-meta"><span>{item.number} / DIFFERENT BY DESIGN</span><CheckCircle2 size={14} /></div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        <motion.div
          className="different-bottom-line"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, delay: 0.2, ease }}
        >
          <ShieldCheck size={20} />
          <p><strong>THE GOAL ISN'T MORE COMPLAINTS.</strong> IT'S MORE MEANINGFUL ACTION.</p>
          <span className="different-bottom-accent" />
        </motion.div>
      </div>
    </section>
  );
};

export default AboutDifferent;
