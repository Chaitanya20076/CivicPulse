import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

import {
  Camera,
  BrainCircuit,
  Users,
  Mail,
  ShieldCheck,
  MapPin,
  FileText,
  CheckCircle2,
  ArrowUpRight,
  Zap,
  Activity,
  Send,
  ImagePlus,
  Check,
} from "lucide-react";

import "./HowItWorks.css";

/* =========================================================
   WHAT'S NEW
   - A spine that fills with your scroll, with a glowing head
   - The step nearest the middle of the screen "wakes up":
     its border gets swept by light and its visual replays
   - Every visual is a small live scene that tells its step
   - "TO REAL CHANGE." decodes itself like the AI would
   ========================================================= */

const steps = [
  {
    id: "01",
    label: "THE REPORT",
    title: "Spot it. Capture it. Report it.",
    description:
      "See a pothole, broken streetlight or overflowing drain? Capture the problem, upload a photograph and share its geotagged location. Your identity stays private.",
    icon: Camera,
    tag: "CITIZEN INITIATED",
    details: [
      "Geotagged photograph upload",
      "Automatic location extraction",
      "Private citizen identity",
    ],
  },
  {
    id: "02",
    label: "AI INTELLIGENCE",
    title: "AI understands the problem.",
    description:
      "Our Sarvam AI agent analyses the uploaded evidence, identifies the civic issue, classifies its category and evaluates its severity.",
    icon: BrainCircuit,
    tag: "SARVAM AI",
    details: [
      "Image and issue analysis",
      "Issue classification",
      "Severity assessment",
    ],
  },
  {
    id: "03",
    label: "COMMUNITY POWER",
    title: "Five voices. One unified case.",
    description:
      "Similar reports from different citizens are merged into one civic case. When five unique citizens report the same problem, the complaint generation process is triggered.",
    icon: Users,
    tag: "COLLECTIVE ACTION",
    details: [
      "Geospatial duplicate detection",
      "Unique citizen verification",
      "Five-report complaint threshold",
    ],
  },
  {
    id: "04",
    label: "AUTOMATED ACTION",
    title: "The right authority gets notified.",
    description:
      "Tavily researches the responsible government department and its publicly listed contact details. Sarvam prepares the formal complaint, and CivicPulse sends it with supporting evidence.",
    icon: Mail,
    tag: "AUTOMATED COMPLAINT",
    details: [
      "Authority and jurisdiction research",
      "AI-generated formal complaint",
      "Evidence-backed email dispatch",
    ],
  },
  {
    id: "05",
    label: "ACCOUNTABILITY",
    title: "Until the issue gets resolved.",
    description:
      "CivicPulse monitors official responses, follow-ups and fresh evidence. Resolution intelligence evaluates whether the reported problem has actually been fixed.",
    icon: ShieldCheck,
    tag: "RESOLUTION TRACKING",
    details: [
      "Government response monitoring",
      "Automated follow-ups",
      "Multi-source resolution verification",
    ],
  },
];

/* ---------- heading: text that decodes itself ---------- */

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&";

const Scramble = ({ text, still }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!inView || still) return undefined;
    let tick = 0;
    const id = setInterval(() => {
      tick += 1;
      const locked = Math.floor(tick / 2.2);
      if (locked >= text.length) {
        clearInterval(id);
        setOut(text);
        return;
      }
      setOut(
        text
          .split("")
          .map((c, i) =>
            c === " " || c === "." || i < locked
              ? c
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          )
          .join("")
      );
    }, 45);
    return () => clearInterval(id);
  }, [inView, still, text]);

  return (
    <span ref={ref} className="scramble" aria-label={text}>
      <span className="scramble-ghost" aria-hidden="true">{text}</span>
      <span className="scramble-live" aria-hidden="true">{out}</span>
    </span>
  );
};

/* ---------- shared road + pothole drawing ---------- */

const Scene = ({ className }) => (
  <svg className={className} viewBox="0 0 230 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <polygon points="92,0 138,0 230,140 0,140" fill="currentColor" opacity=".08" />
    <path d="M92 0 L0 140 M138 0 L230 140" stroke="currentColor" strokeWidth="1.5" opacity=".5" fill="none" />
    <path d="M115 0 V140" stroke="currentColor" strokeWidth="2" strokeDasharray="8 12" opacity=".45" fill="none" />
    <ellipse cx="128" cy="100" rx="26" ry="8" fill="var(--how-panel)" stroke="currentColor" strokeWidth="1.5" />
    <path d="M128 100 L152 86 L166 90 M128 100 L104 112 L90 110" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity=".8" />
  </svg>
);

/* ---------- the five live scenes ---------- */

const CaptureVisual = () => (
  <div className="how-upload-visual">
    <div className="vf">
      <Scene className="vf-scene" />
      <i className="vf-c tl" />
      <i className="vf-c tr" />
      <i className="vf-c bl" />
      <i className="vf-c br" />
      <span className="upload-scan" />
      <span className="vf-flash" />
      <span className="vf-pin"><MapPin size={20} /></span>
      <span className="vf-label"><i />ISSUE CAPTURED</span>
    </div>

    <div className="upload-location">
      <MapPin size={15} />
      <span>GPS LOCATION ATTACHED</span>
      <CheckCircle2 size={15} />
    </div>
    <div className="upload-coords">12.9716° N · 77.5946° E</div>
  </div>
);

const AiVisual = () => (
  <div className="how-ai-visual">
    <div className="ai-orbit ai-orbit-one" />
    <div className="ai-orbit ai-orbit-two" />

    <div className="ai-shot">
      <Scene className="ai-scene" />
      <span className="ai-beam" />
      <span className="ai-box">
        <b className="ai-tag"><Check size={9} strokeWidth={3} /> POTHOLE · 96%</b>
      </span>
    </div>

    <div className="ai-meter">
      <span>SEVERITY</span>
      <div className="ai-bars">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} style={{ "--i": i }} />
        ))}
      </div>
      <strong>HIGH</strong>
    </div>

    <div className="ai-scan-label">
      <BrainCircuit size={15} />
      AI ANALYSIS
    </div>
  </div>
);

const voices = [
  { x: -118, y: -30 },
  { x: -62, y: 36 },
  { x: 0, y: -46 },
  { x: 62, y: 36 },
  { x: 118, y: -30 },
];

const CommunityVisual = () => (
  <div className="how-community-visual">
    <div className="community-heading">
      <Users size={18} />
      COMMUNITY SUPPORT
    </div>

    <div className="community-stage">
      <span className="case-ring" />
      <span className="case-core"><Users size={20} /></span>
      {voices.map((v, i) => (
        <span key={i} className="voice" style={{ "--x": v.x, "--y": v.y, "--i": i }}>
          <Users size={15} />
        </span>
      ))}
    </div>

    <div className="community-count">
      <strong className="count-num" aria-hidden="true" />
      <span>UNIQUE CITIZENS</span>
    </div>

    <div className="community-progress">
      <div />
    </div>

    <span className="community-trigger">
      <Zap size={14} />
      COMPLAINT TRIGGER REACHED
    </span>
  </div>
);

const DispatchVisual = () => (
  <div className="how-email-visual">
    <div className="email-visual-top">
      <div className="email-window-dots">
        <i />
        <i />
        <i />
      </div>
      <span>NEW COMPLAINT</span>
    </div>

    <div className="email-document">
      <div className="email-icon">
        <FileText size={23} />
      </div>
      <div>
        <strong>Official complaint</strong>
        <span>CP-2026-00142</span>
      </div>
    </div>

    <div className="email-lines">
      {[0, 1, 2].map((i) => (
        <span key={i} style={{ "--i": i }} />
      ))}
    </div>

    <div className="email-attach">
      <ImagePlus size={13} />
      EVIDENCE ATTACHED
    </div>

    <div className="email-sent">
      <span className="sent-a"><Send size={16} />EMAIL READY FOR DISPATCH</span>
      <span className="sent-b"><CheckCircle2 size={16} />DISPATCHED TO AUTHORITY</span>
    </div>

    <span className="email-plane" aria-hidden="true"><Send size={18} /></span>
  </div>
);

const ResolveVisual = () => (
  <div className="how-resolution-visual">
    <div className="resolution-circle">
      <div className="resolution-svg">
        <svg viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="49" fill="none" stroke="var(--how-line)" strokeWidth="3" />
          <circle
            className="res-arc"
            cx="60"
            cy="60"
            r="49"
            pathLength="1"
            fill="none"
            stroke="var(--how-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
          />
        </svg>
      </div>

      <ShieldCheck className="resolution-shield" size={37} />
      <span className="res-badge"><Check size={16} strokeWidth={3.2} /></span>
    </div>

    <div className="res-sources">
      <span><i />Official reply</span>
      <span><i />Follow-up</span>
      <span><i />Fresh evidence</span>
    </div>

    <div className="resolution-label">
      <strong>RESOLUTION MONITOR</strong>
      <span>Evidence-based verification</span>
    </div>
  </div>
);

const visuals = [CaptureVisual, AiVisual, CommunityVisual, DispatchVisual, ResolveVisual];

/* ---------- one timeline step ---------- */

const Step = ({ step, index, activeStep, setActiveStep }) => {
  const ref = useRef(null);
  const centered = useInView(ref, { margin: "-42% 0px -42% 0px" });
  const Visual = visuals[index];

  useEffect(() => {
    if (centered) setActiveStep(index);
  }, [centered, index, setActiveStep]);

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--cx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--cy", `${e.clientY - r.top}px`);
  };

  const isActive = activeStep === index;
  const isPassed = index < activeStep;

  return (
    <motion.article
      ref={ref}
      className={`how-step ${isActive ? "how-step-active" : ""} ${isPassed ? "how-step-passed" : ""}`}
      initial={{ opacity: 0, y: 55 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setActiveStep(index)}
    >
      <div className="how-step-marker">
        <div className="how-marker-ring">
          <span>{step.id}</span>
        </div>
      </div>

      <div className="how-step-content" onPointerMove={handleMove}>
        <div className="how-step-meta">
          <span>{step.label}</span>
          <span className="how-step-tag">{step.tag}</span>
        </div>

        <h3>{step.title}</h3>
        <p>{step.description}</p>

        <div className="how-step-details">
          {step.details.map((detail, di) => (
            <div key={detail} style={{ "--i": di }}>
              <CheckCircle2 size={14} />
              <span>{detail}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="how-step-visual">
        <Visual />
      </div>
    </motion.article>
  );
};

/* ---------- section ---------- */

const HowItWorks = () => {
  const still = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 55%", "end 55%"],
  });
  const spring = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const p = still ? scrollYProgress : spring;
  const headTop = useTransform(p, [0, 1], ["0%", "100%"]);

  return (
    <section className="how-section" id="how-it-works">
      <div className="how-background">
        <div className="how-background-glow" />
        <div className="how-background-grid" />
      </div>

      <div className="how-container">
        <motion.div
          className="how-heading"
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <div className="how-eyebrow">
            <span />
            03 / HOW IT WORKS
          </div>

          <h2>
            FROM REPORT
            <br />
            <span>
              <Scramble text="TO REAL CHANGE." still={still} />
            </span>
          </h2>

          <p>
            A simple citizen report sets an intelligent process in motion.
            Here's how CivicPulse transforms individual observations into
            collective civic action.
          </p>
        </motion.div>

        <div className="how-timeline" ref={timelineRef}>
          <div className="how-timeline-track" aria-hidden="true">
            <motion.div className="how-track-fill" style={{ scaleY: p }} />
            <motion.span className="how-track-head" style={{ top: headTop }} />
          </div>

          {steps.map((step, index) => (
            <Step
              key={step.id}
              step={step}
              index={index}
              activeStep={activeStep}
              setActiveStep={setActiveStep}
            />
          ))}
        </div>

        <motion.div
          className="how-bottom-message"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="how-bottom-icon">
            <Activity size={22} />
          </div>

          <div>
            <span>ONE CONNECTED ECOSYSTEM</span>
            <h3>Because reporting should lead to accountability.</h3>
          </div>

          <div className="how-bottom-arrow">
            <ArrowUpRight size={24} />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;