import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  UserRound,
  UsersRound,
  MapPinned,
  MessageCircleHeart,
  LockKeyhole,
  HandHeart,
  ArrowUpRight,
  Heart,
  Quote,
} from "lucide-react";
import "./AboutPeople.css";

const ease = [0.22, 1, 0.36, 1];

const communityRoles = [
  {
    id: "01",
    title: "The resident",
    text: "Spots an issue and shares what is happening nearby.",
    icon: UserRound,
    className: "resident",
  },
  {
    id: "02",
    title: "The neighbourhood",
    text: "Adds context and brings similar concerns together.",
    icon: UsersRound,
    className: "neighbourhood",
  },
  {
    id: "03",
    title: "The community",
    text: "Builds a collective voice that can seek meaningful action.",
    icon: HandHeart,
    className: "community",
  },
];

const trustValues = [
  {
    icon: LockKeyhole,
    title: "Privacy matters",
    text: "A citizen's identity should not have to become public to raise a civic concern.",
  },
  {
    icon: MapPinned,
    title: "Grounded in real places",
    text: "Reports connect to the neighbourhoods and public spaces people share.",
  },
  {
    icon: MessageCircleHeart,
    title: "People before process",
    text: "Technology should make participation easier, clearer and more meaningful.",
  },
];

const AboutPeople = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="about-people" id="about-people">
      <div className="people-backdrop" aria-hidden="true">
        <div className="people-backdrop-grid" />
        <motion.div
          className="people-backdrop-glow"
          animate={reduceMotion ? {} : { scale: [1, 1.18, 1], x: [0, 25, 0], y: [0, -18, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="people-shell">
        <motion.header
          className="people-header"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease }}
        >
          <div className="people-eyebrow"><span />05 / BUILT AROUND PEOPLE</div>
          <div className="people-header-layout">
            <h2>BETTER CITIES<br />BEGIN WITH <span>US.</span></h2>
            <p>
              CivicPulse is built around the people who live with civic issues
              every day — because the people closest to a problem should have
              a meaningful way to raise it.
            </p>
          </div>
        </motion.header>

        <div className="people-story">
          <motion.div
            className="people-story-copy"
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease }}
          >
            <span className="people-mini-label">ONE PERSON CAN START IT</span>
            <h3>A small concern<br />can become a<br /><em>shared movement.</em></h3>
            <p>
              A pothole might affect one person's commute today. Tomorrow,
              it could affect an entire street. CivicPulse gives those
              individual experiences a way to come together.
            </p>
            <div className="people-quote">
              <Quote size={19} />
              <span>When people come together, their concerns become harder to ignore.</span>
            </div>
          </motion.div>

          <div className="people-community-visual">
            <div className="community-visual-top">
              <span>THE POWER OF A SHARED VOICE</span>
              <span className="community-live"><i /> COMMUNITY NETWORK</span>
            </div>

            <div className="community-network">
              <svg className="community-connectors" viewBox="0 0 600 430" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="peopleConnection" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#64d8c4" stopOpacity=".12" />
                    <stop offset="100%" stopColor="#64d8c4" stopOpacity=".85" />
                  </linearGradient>
                </defs>
                <path d="M300 210 Q170 85 95 110" />
                <path d="M300 210 Q180 210 80 220" />
                <path d="M300 210 Q170 335 100 330" />
                <path d="M300 210 Q430 85 505 110" />
                <path d="M300 210 Q430 210 520 220" />
                <path d="M300 210 Q430 335 500 330" />
              </svg>

              {[
                { x: "8%", y: "17%", label: "NEIGHBOUR" },
                { x: "3%", y: "46%", label: "RESIDENT" },
                { x: "9%", y: "76%", label: "CITIZEN" },
                { x: "77%", y: "17%", label: "COMMUNITY" },
                { x: "82%", y: "46%", label: "RESIDENT" },
                { x: "77%", y: "76%", label: "NEIGHBOUR" },
              ].map((node, index) => (
                <motion.div
                  className="community-person-node"
                  key={`${node.label}-${index}`}
                  style={{ left: node.x, top: node.y }}
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.12 + index * 0.1, duration: 0.5, ease }}
                  animate={reduceMotion ? {} : { y: [0, index % 2 ? 5 : -5, 0] }}
                >
                  <span className="person-node-avatar"><UserRound size={16} /></span>
                  <span>{node.label}</span>
                </motion.div>
              ))}

              <motion.div
                className="community-heart-core"
                initial={{ opacity: 0, scale: 0.55 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.75, duration: 0.8, ease }}
              >
                <motion.div
                  className="community-heart-ring"
                  animate={reduceMotion ? {} : { rotate: 360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                />
                <div className="community-heart-icon"><Heart size={28} fill="currentColor" /></div>
                <span>ONE<br />COMMUNITY</span>
              </motion.div>

              <motion.div
                className="community-pulse-wave"
                animate={reduceMotion ? {} : { scale: [0.82, 1.35], opacity: [0.5, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
              />
            </div>

            <div className="community-visual-bottom">
              <span>INDIVIDUAL EXPERIENCES</span>
              <span className="community-bottom-arrow">→</span>
              <strong>COLLECTIVE IMPACT</strong>
            </div>
          </div>
        </div>

        <motion.div
          className="people-journey"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease }}
        >
          <div className="people-journey-heading">
            <span>HOW COMMUNITY TAKES SHAPE</span>
            <p>Every meaningful change has a human starting point.</p>
          </div>
          <div className="people-roles">
            {communityRoles.map((role, index) => {
              const Icon = role.icon;
              return (
                <React.Fragment key={role.id}>
                  <motion.article
                    className={`people-role-card people-role-${role.className}`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: index * 0.15, ease }}
                    whileHover={reduceMotion ? {} : { y: -6 }}
                  >
                    <div className="people-role-top"><span>{role.id} / THE HUMAN SIDE</span><Icon size={20} /></div>
                    <h4>{role.title}</h4>
                    <p>{role.text}</p>
                  </motion.article>
                  {index < communityRoles.length - 1 && (
                    <motion.div className="people-role-connector" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.25 + index * 0.15 }}>
                      <ArrowUpRight size={17} />
                    </motion.div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </motion.div>

        <div className="people-values">
          {trustValues.map((value, index) => {
            const Icon = value.icon;
            return (
              <motion.article
                className="people-value"
                key={value.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: index * 0.12, ease }}
              >
                <span className="people-value-icon"><Icon size={18} /></span>
                <div><h4>{value.title}</h4><p>{value.text}</p></div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AboutPeople;
