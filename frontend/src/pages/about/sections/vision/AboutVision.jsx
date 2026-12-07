import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Compass,
  Flag,
  Eye,
  HeartHandshake,
  ArrowUpRight,
  Sparkles,
  MoveUpRight,
  Orbit,
} from "lucide-react";
import "./AboutVision.css";

const ease = [0.22, 1, 0.36, 1];

const visionPoints = [
  "A city where every citizen can be heard.",
  "Public issues that stay visible until action is taken.",
  "Communities that turn shared concerns into collective progress.",
];

const missionSteps = [
  { number: "01", title: "Make voices visible", text: "Give citizens a clear way to report what is happening around them." },
  { number: "02", title: "Turn reports into collective action", text: "Bring similar concerns together so communities can speak with a stronger, unified voice." },
  { number: "03", title: "Push for accountable outcomes", text: "Help move every issue towards the right authority, meaningful follow-up and resolution." },
];

const AboutVision = () => {
  const reduceMotion = useReducedMotion();

  const reveal = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 34 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
  };

  return (
    <section className="about-vision" id="about-vision">
      <div className="vision-atmosphere" aria-hidden="true">
        <div className="vision-grid" />
        <motion.div
          className="vision-glow vision-glow-a"
          animate={reduceMotion ? {} : { x: [0, 28, 0], y: [0, -22, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="vision-glow vision-glow-b"
          animate={reduceMotion ? {} : { x: [0, -24, 0], y: [0, 18, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="about-vision-shell">
        <motion.div
          className="vision-section-head"
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
          <div className="vision-eyebrow"><span className="vision-eyebrow-pulse" />03 / WHAT WE BELIEVE IN</div>
          <div className="vision-head-row">
            <h2>NOT JUST BETTER<br /><span>REPORTING.</span> A BETTER<br />WAY FORWARD.</h2>
            <p>We believe civic participation should lead somewhere. These two ideas guide every part of CivicPulse.</p>
          </div>
        </motion.div>

        <div className="vision-cards">
          <motion.article
            className="vision-card vision-card-main"
            initial={{ opacity: 0, y: 55, rotateX: 8 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease, delay: 0.08 }}
            whileHover={reduceMotion ? {} : { y: -8, transition: { duration: 0.3 } }}
          >
            <div className="vision-card-top">
              <span className="vision-card-index">01 / OUR VISION</span>
              <span className="vision-card-icon"><Eye size={19} /></span>
            </div>
            <div className="vision-orbit-art" aria-hidden="true">
              <motion.div className="orbit orbit-outer" animate={reduceMotion ? {} : { rotate: 360 }} transition={{ duration: 32, repeat: Infinity, ease: "linear" }} />
              <motion.div className="orbit orbit-middle" animate={reduceMotion ? {} : { rotate: -360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }} />
              <div className="orbit-core"><Compass size={31} strokeWidth={1.5} /></div>
              <span className="orbit-node orbit-node-one" />
              <span className="orbit-node orbit-node-two" />
              <span className="orbit-node orbit-node-three" />
            </div>
            <div className="vision-card-copy">
              <span className="vision-kicker">THE FUTURE WE SEE</span>
              <h3>A city where<br /><em>every voice</em><br />moves things forward.</h3>
              <p>We imagine communities where people are not just heard — their concerns are seen, connected and acted upon.</p>
            </div>
            <div className="vision-card-bottom">
              <span>FROM INDIVIDUAL CONCERN TO COLLECTIVE CHANGE</span>
              <MoveUpRight size={17} />
            </div>
          </motion.article>

          <motion.article
            className="vision-card vision-mission-card"
            initial={{ opacity: 0, y: 55, rotateX: 8 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease, delay: 0.22 }}
            whileHover={reduceMotion ? {} : { y: -8, transition: { duration: 0.3 } }}
          >
            <div className="vision-card-top">
              <span className="vision-card-index">02 / OUR MISSION</span>
              <span className="vision-card-icon mission-icon"><Flag size={19} /></span>
            </div>
            <div className="mission-intro">
              <span className="vision-kicker">WHAT WE SET OUT TO DO</span>
              <h3>Make civic action<br /><em>impossible to ignore.</em></h3>
              <p>We turn scattered reports into organised, collective and accountable action.</p>
            </div>
            <div className="mission-steps">
              {missionSteps.map((step, index) => (
                <motion.div
                  className="mission-step"
                  key={step.number}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55, delay: 0.35 + index * 0.13, ease }}
                >
                  <span className="mission-step-number">{step.number}</span>
                  <div><strong>{step.title}</strong><p>{step.text}</p></div>
                  <ArrowUpRight className="mission-step-arrow" size={16} />
                </motion.div>
              ))}
            </div>
            <div className="mission-card-foot"><HeartHandshake size={17} /><span>PEOPLE FIRST. ACCOUNTABILITY ALWAYS.</span></div>
          </motion.article>
        </div>

        <motion.div
          className="vision-principle-strip"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15, ease }}
        >
          <div className="principle-lead"><Sparkles size={17} /><span>OUR NORTH STAR</span></div>
          <div className="principle-points">
            {visionPoints.map((point, index) => (
              <motion.div
                className="principle-point"
                key={point}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 + index * 0.15 }}
              >
                <span>0{index + 1}</span><p>{point}</p>
              </motion.div>
            ))}
          </div>
          <Orbit className="principle-orbit" size={35} strokeWidth={1.2} />
        </motion.div>
      </div>
    </section>
  );
};

export default AboutVision;
