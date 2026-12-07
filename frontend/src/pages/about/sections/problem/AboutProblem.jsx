import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Construction,
  Trash2,
  Lightbulb,
  MessageSquareText,
  Users,
  ArrowDownRight,
  Eye,
} from "lucide-react";
import "./AboutProblem.css";

const civicIssues = [
  {
    icon: Construction,
    category: "ROADS & INFRASTRUCTURE",
    title: "A road that needs attention",
    detail: "Potholes and damaged public spaces affect everyday journeys.",
    tone: "amber",
    tag: "EASY TO OVERLOOK",
  },
  {
    icon: Trash2,
    category: "WASTE & CLEANLINESS",
    title: "Waste left unaddressed",
    detail: "Unresolved dumping can affect the cleanliness of an entire neighbourhood.",
    tone: "green",
    tag: "A SHARED CONCERN",
  },
  {
    icon: Lightbulb,
    category: "PUBLIC AMENITIES",
    title: "A street without proper lighting",
    detail: "Small gaps in public amenities can change how safe a place feels.",
    tone: "blue",
    tag: "NEEDS VISIBILITY",
  },
];

const AboutProblem = () => {
  return (
    <section className="about-problem" id="about-story">
      <div className="about-problem-bg" aria-hidden="true">
        <span className="problem-bg-orb problem-bg-orb-one" />
        <span className="problem-bg-orb problem-bg-orb-two" />
        <span className="problem-bg-grid" />
      </div>

      <div className="about-problem-container">
        <motion.div
          className="about-problem-intro"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
        >
          <div className="about-problem-eyebrow">
            <span />
            02 / THE PROBLEM WE'RE SOLVING
          </div>

          <div className="about-problem-heading-row">
            <h2>
              THE PROBLEM
              <br />
              ISN'T ALWAYS
              <br />
              <span>THE ISSUE.</span>
            </h2>
            <div className="about-problem-side-note">
              <span className="side-note-icon"><AlertTriangle size={18} /></span>
              <p>
                It's what happens <strong>after</strong> someone notices it.
              </p>
            </div>
          </div>

          <p className="about-problem-lead">
            Every neighbourhood has problems that people see every day.
            A damaged road, overflowing waste, a broken streetlight.
            But noticing a problem and getting it addressed are two very
            different things.
          </p>
        </motion.div>

        <div className="about-problem-content">
          <div className="about-issue-list">
            {civicIssues.map((issue, index) => {
              const Icon = issue.icon;
              return (
                <motion.article
                  className={`about-issue-card issue-${issue.tone}`}
                  key={issue.title}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: index * 0.12 }}
                >
                  <div className="issue-icon-wrap"><Icon size={21} /></div>
                  <div className="issue-copy">
                    <span className="issue-category">{issue.category}</span>
                    <h3>{issue.title}</h3>
                    <p>{issue.detail}</p>
                  </div>
                  <span className="issue-tag">{issue.tag}</span>
                </motion.article>
              );
            })}
          </div>

          <motion.div
            className="about-problem-gap"
            initial={{ opacity: 0, y: 25, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <div className="gap-topline">
              <span className="gap-live-dot" />
              THE ACCOUNTABILITY GAP
            </div>

            <div className="gap-flow">
              <div className="gap-step">
                <span className="gap-step-icon"><Eye size={20} /></span>
                <div>
                  <strong>Someone notices</strong>
                  <small>A civic issue appears in the neighbourhood.</small>
                </div>
              </div>
              <div className="gap-connector"><ArrowDownRight size={18} /></div>
              <div className="gap-step gap-step-muted">
                <span className="gap-step-icon"><MessageSquareText size={20} /></span>
                <div>
                  <strong>A report gets lost</strong>
                  <small>Concerns can remain scattered and difficult to follow.</small>
                </div>
              </div>
              <div className="gap-connector"><ArrowDownRight size={18} /></div>
              <div className="gap-step gap-step-muted">
                <span className="gap-step-icon"><Users size={20} /></span>
                <div>
                  <strong>People are left waiting</strong>
                  <small>It can be hard to know whether action is happening.</small>
                </div>
              </div>
            </div>

            <div className="gap-bottom-note">
              <span className="gap-note-line" />
              <p>THE VOICE EXISTS. THE FOLLOW-THROUGH IS WHAT'S MISSING.</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="about-problem-footer"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="problem-footer-mark">“</span>
          <p>
            Civic issues shouldn't disappear into silence just because one
            person reported them.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutProblem;
