import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  MoveUpRight,
  Radio,
  UsersRound,
  MapPin,
  Sparkles,
  HeartHandshake,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./AboutClosing.css";

const ease = [0.22, 1, 0.36, 1];

const AboutClosing = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="about-closing" id="about-closing">
      <div className="closing-atmosphere" aria-hidden="true">
        <div className="closing-starfield" />
        <motion.div
          className="closing-ambient-orb closing-orb-left"
          animate={reduceMotion ? {} : { x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.12, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="closing-ambient-orb closing-orb-right"
          animate={reduceMotion ? {} : { x: [0, -24, 0], y: [0, 22, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="closing-shell">
        <motion.div
          className="closing-overline"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="closing-overline-dot" />
          06 / THE FUTURE IS COLLECTIVE
          <span className="closing-overline-rule" />
          <span className="closing-overline-note">CIVICPULSE · EST. FOR CHANGE</span>
        </motion.div>

        <div className="closing-main">
          <motion.div
            className="closing-copy"
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease }}
          >
            <span className="closing-kicker"><Sparkles size={14} /> EVERY VOICE HAS A PLACE HERE</span>
            <h2>
              THE CITY IS<br />
              <span>OURS</span> TO<br />
              SHAPE.
            </h2>
            <p>
              A better city doesn't happen by chance. It begins when people
              care enough to speak up — and have a way to move forward together.
            </p>

            <div className="closing-actions">
              <Link to="/signup" className="closing-primary-cta">
                <span>Be part of the change</span>
                <span className="closing-cta-icon"><ArrowUpRight size={18} /></span>
              </Link>
              <Link to="/#how-it-works" className="closing-secondary-cta">
                See how CivicPulse works <ArrowRight size={15} />
              </Link>
            </div>

            <div className="closing-signoff">
              <HeartHandshake size={17} />
              <span>BUILT FOR PEOPLE. POWERED BY COLLECTIVE ACTION.</span>
            </div>
          </motion.div>

          <motion.div
            className="closing-art"
            initial={{ opacity: 0, scale: 0.82, rotate: -5 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.05, ease, delay: 0.12 }}
          >
            <div className="closing-art-label closing-label-top">
              <span className="closing-label-pulse" /> A SHARED DIRECTION
            </div>

            <div className="closing-city-scene">
              <motion.div
                className="closing-orbit-track closing-track-one"
                animate={reduceMotion ? {} : { rotate: 360 }}
                transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="closing-orbit-track closing-track-two"
                animate={reduceMotion ? {} : { rotate: -360 }}
                transition={{ duration: 29, repeat: Infinity, ease: "linear" }}
              />
              <div className="closing-city-glow" />

              <div className="closing-city-buildings" aria-hidden="true">
                <div className="city-building building-one"><i /><i /><i /><i /></div>
                <div className="city-building building-two"><i /><i /><i /><i /><i /><i /></div>
                <div className="city-building building-three"><i /><i /><i /><i /></div>
                <div className="city-building building-four"><i /><i /><i /><i /><i /></div>
                <div className="city-building building-five"><i /><i /><i /></div>
              </div>

              <motion.div
                className="closing-city-pin pin-one"
                animate={reduceMotion ? {} : { y: [0, -7, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              ><MapPin size={15} /></motion.div>
              <motion.div
                className="closing-city-pin pin-two"
                animate={reduceMotion ? {} : { y: [0, 6, 0] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: .5 }}
              ><UsersRound size={15} /></motion.div>
              <motion.div
                className="closing-city-pin pin-three"
                animate={reduceMotion ? {} : { y: [0, -5, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: .9 }}
              ><Radio size={15} /></motion.div>

              <motion.div
                className="closing-city-center"
                animate={reduceMotion ? {} : { boxShadow: ["0 0 25px rgba(79,230,202,.15)", "0 0 55px rgba(79,230,202,.35)", "0 0 25px rgba(79,230,202,.15)"] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="closing-center-inner"><HeartHandshake size={27} /></div>
                <span>ONE CITY<br />MANY VOICES</span>
              </motion.div>

              <motion.div
                className="closing-signal-sweep"
                animate={reduceMotion ? {} : { rotate: 360 }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              />
            </div>

            <div className="closing-art-label closing-label-bottom">
              <span>01</span> PEOPLE <i /> <span>02</span> PARTICIPATION <i /> <span>03</span> PROGRESS
            </div>
          </motion.div>
        </div>

        <motion.div
          className="closing-footer-line"
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease, delay: .25 }}
        >
          <span>THE NEXT CHAPTER ISN'T WRITTEN BY ONE VOICE.</span>
          <strong>IT'S WRITTEN BY ALL OF US.</strong>
          <MoveUpRight size={18} />
        </motion.div>
      </div>
    </section>
  );
};

export default AboutClosing;
