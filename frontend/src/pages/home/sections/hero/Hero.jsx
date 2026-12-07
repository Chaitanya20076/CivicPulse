import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Activity,
  ShieldCheck,
  Zap,
  Sparkles,
  Check,
} from "lucide-react";
import "./Hero.css";

/*
  THE STORY (loops on the right, drives the headline)
  1-5  Citizens report the same issue. Each pin drops, a route runs to
       the hub, and the heartbeat line spikes harder with every report.
  5    AI merges the five reports into one case.
  6    ACTION: a shockwave leaves the hub, the city blocks light up in a
       wave, the roads start to flow, the hub turns into a tick.
  The outlined "REAL CHANGE." fills with colour as reports arrive.
  Tap / click the map to drop your own ping.
*/

const TOTAL = 5;
const ACTION = 6;

// SVG viewBox is 500 x 430. Hub = 250,190.
const reports = [
  { x: 120, y: 150, path: "M120 150 H190 V190 H250" },
  { x: 385, y: 135, path: "M385 135 H320 V190 H250" },
  { x: 100, y: 275, path: "M100 275 H170 V190 H250" },
  { x: 390, y: 285, path: "M390 285 H330 V190 H250" },
  { x: 250, y: 315, path: "M250 315 V190" },
];

// City blocks that light up in a wave from the hub at the action stage
const blocks = [];
for (let i = 0; i < 9; i++) {
  for (let j = 0; j < 7; j++) {
    const x = 26 + i * 52;
    const y = 28 + j * 52;
    const dist = Math.hypot(x + 17 - 250, y + 14 - 190);
    if (dist > 62) blocks.push({ x, y, delay: Math.round(dist * 4.2) });
  }
}

// Heartbeat line: same structure every time so framer can morph it
const beats = [120, 190, 310, 380];
const ecg = (a) => {
  const y = 355;
  let d = `M60 ${y}`;
  beats.forEach((b) => {
    d += ` L${b - 16} ${y} L${b - 11} ${y - 3 * a} L${b - 6} ${y} L${b - 2} ${y + 4 * a}`;
    d += ` L${b + 2} ${y - 30 * a} L${b + 7} ${y + 10 * a} L${b + 11} ${y}`;
    d += ` L${b + 20} ${y - 6 * a} L${b + 28} ${y}`;
  });
  return `${d} L440 ${y}`;
};

const aiText = [
  "Listening for reports",
  "Matching similar reports",
  "Matching similar reports",
  "Matching similar reports",
  "Matching similar reports",
  "5 reports merged into 1 case",
  "Sent to the responsible office",
];

const ticker = [
  "Pothole · Indiranagar · 5 reports",
  "Streetlight out · Jayanagar · 3 reports",
  "Overflowing drain · Whitefield · 8 reports",
  "Garbage pile · HSR Layout · 4 reports",
  "Broken footpath · Malleshwaram · 6 reports",
  "Waterlogging · Bellandur · 11 reports",
];

/* Letters rise one by one out of a mask */
const Chars = ({ text, base, still }) =>
  text.split("").map((c, i) => (
    <motion.span
      key={i}
      className="char"
      initial={still ? false : { y: "115%", rotate: 9, opacity: 0 }}
      animate={{ y: "0%", rotate: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: base + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
    >
      {c === " " ? "\u00A0" : c}
    </motion.span>
  ));

const Hero = () => {
  const still = useReducedMotion();
  const [step, setStep] = useState(still ? ACTION : 0);
  const [pings, setPings] = useState([]);
  const sectionRef = useRef(null);
  const visualRef = useRef(null);

  /* story loop */
  useEffect(() => {
    if (still) {
      setStep(ACTION);
      return undefined;
    }
    const wait = step === ACTION ? 4200 : step === TOTAL ? 1700 : step === 0 ? 1000 : 1150;
    const t = setTimeout(() => setStep((s) => (s >= ACTION ? 0 : s + 1)), wait);
    return () => clearTimeout(t);
  }, [step, still]);

  /* cursor spotlight + depth parallax (mouse only) */
  const handleMove = (e) => {
    if (e.pointerType !== "mouse" || still) return;
    const section = sectionRef.current;
    const vis = visualRef.current;
    if (section) {
      const r = section.getBoundingClientRect();
      section.style.setProperty("--mx", `${e.clientX - r.left}px`);
      section.style.setProperty("--my", `${e.clientY - r.top}px`);
      section.style.setProperty("--spot", "1");
    }
    if (vis) {
      const m = vis.getBoundingClientRect();
      const clamp = (n) => Math.max(-1, Math.min(1, n));
      vis.style.setProperty("--px", clamp((e.clientX - (m.left + m.width / 2)) / 600));
      vis.style.setProperty("--py", clamp((e.clientY - (m.top + m.height / 2)) / 450));
    }
  };

  const handleLeave = () => {
    sectionRef.current?.style.setProperty("--spot", "0");
    visualRef.current?.style.setProperty("--px", "0");
    visualRef.current?.style.setProperty("--py", "0");
  };

  /* tap the map: your own ping */
  const dropPing = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setPings((p) => [
      ...p.slice(-4),
      { id, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 },
    ]);
    setTimeout(() => setPings((p) => p.filter((q) => q.id !== id)), 1400);
  };

  const merged = step >= TOTAL;
  const action = step === ACTION;
  const shown = Math.min(step, TOTAL);

  const float = (y, duration) =>
    still
      ? {}
      : { animate: { y: [0, y, 0] }, transition: { duration, repeat: Infinity, ease: "easeInOut" } };

  const lineRise = (i) => ({
    initial: still ? false : { y: "112%" },
    animate: { y: "0%" },
    transition: { duration: 0.9, delay: 0.15 + i * 0.14, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <section
      ref={sectionRef}
      className="hero-section"
      data-stage={action ? "action" : "idle"}
      aria-label="CivicPulse introduction"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {/* BACKGROUND */}
      <div className="hero-background" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-grid hero-grid-lit" />
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="hero-grain" />
      </div>

      <div className="hero-container">
        {/* LEFT */}
        <div className="hero-content">
          <motion.div
            className="hero-eyebrow"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            <span className="eyebrow-dot" />
            TECHNOLOGY FOR BETTER COMMUNITIES
          </motion.div>

          <h1 className="hero-heading" aria-label="Your city. Your voice. Real change.">
            <span className="h-line" aria-hidden="true">
              <Chars text="YOUR CITY." base={0.2} still={still} />
            </span>

            <span className="h-line h-accent" aria-hidden="true">
              <Chars text="YOUR VOICE." base={0.55} still={still} />
            </span>

            <span className="h-line" aria-hidden="true">
              <motion.span className="h-inner" {...lineRise(3)}>
                <span className="hero-heading-outline">
                  REAL CHANGE.
                  <span
                    className="outline-fill"
                    style={{ clipPath: `inset(0 ${100 - (shown / TOTAL) * 100}% 0 0)` }}
                  >
                    REAL CHANGE.
                  </span>
                </span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
          >
            A pothole. A broken streetlight. An overflowing drain. Every civic
            issue deserves attention. CivicPulse uses AI to turn citizen
            reports into collective action and accountable change.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.7 }}
          >
            <Link to="/signup" className="hero-primary-btn">
              <span>Report an issue</span>
              <ArrowUpRight size={18} />
            </Link>

            <Link to="/technology" className="hero-secondary-btn">
              <span>Explore technology</span>
              <ArrowRight size={17} />
            </Link>
          </motion.div>

          <motion.div
            className="hero-trust"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.7 }}
          >
            <div className="trust-icon">
              <ShieldCheck size={17} />
            </div>
            <span>
              Private citizen identities.
              <strong> Collective civic impact.</strong>
            </span>
          </motion.div>
        </div>

        {/* RIGHT */}
        <motion.div
          ref={visualRef}
          className="hero-visual"
          role="img"
          aria-label="Five citizen reports converge on one case, which turns into collective action"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />

          <div className="hero-map-tilt">
            <div
              className={`hero-map ${merged ? "is-done" : ""} ${action ? "is-action" : ""}`}
              onPointerDown={dropPing}
            >
              <div className="map-radar" />

              <svg className="map-lines" viewBox="0 0 500 430" fill="none" aria-hidden="true">
                {/* city blocks: light up in a wave on action */}
                {blocks.map((b) => (
                  <rect
                    key={`${b.x}-${b.y}`}
                    className="block"
                    x={b.x}
                    y={b.y}
                    width="34"
                    height="28"
                    rx="3"
                    style={{ "--d": `${b.delay}ms` }}
                  />
                ))}

                {/* main roads */}
                <path d="M-20 100 L140 180 L250 110 L370 170 L520 80" stroke="currentColor" strokeWidth="16" opacity=".12" />
                <path d="M20 340 L130 240 L250 290 L360 210 L500 320" stroke="currentColor" strokeWidth="13" opacity=".1" />
                <path d="M120 -20 L180 130 L150 270 L230 460" stroke="currentColor" strokeWidth="11" opacity=".1" />
                <path d="M380 -20 L310 110 L350 270 L280 460" stroke="currentColor" strokeWidth="11" opacity=".1" />

                {/* current flowing along the roads once action starts */}
                {[
                  "M-20 100 L140 180 L250 110 L370 170 L520 80",
                  "M20 340 L130 240 L250 290 L360 210 L500 320",
                  "M120 -20 L180 130 L150 270 L230 460",
                  "M380 -20 L310 110 L350 270 L280 460",
                ].map((d) => (
                  <path key={d} d={d} className="road-flow" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ))}

                {/* range rings */}
                {[70, 130, 190].map((r) => (
                  <circle key={r} cx="250" cy="190" r={r} stroke="currentColor" strokeWidth="1" strokeDasharray="2 7" opacity=".28" />
                ))}

                {/* report routes */}
                {reports.map((p, i) => (
                  <g key={p.path}>
                    <path d={p.path} stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 7" opacity=".22" />
                    <motion.path
                      d={p.path}
                      className="route-live"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{ pathLength: step > i ? 1 : 0 }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                  </g>
                ))}

                {/* the civic heartbeat: spikes harder with every report */}
                <motion.path
                  d={ecg(0.12)}
                  animate={{ d: ecg(action ? 1.35 : 0.12 + 0.18 * shown) }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  opacity=".3"
                />
                <motion.path
                  className="ecg-head"
                  pathLength="1"
                  d={ecg(0.12)}
                  animate={{ d: ecg(action ? 1.35 : 0.12 + 0.18 * shown) }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>

              {/* pins */}
              {reports.map((p, i) => (
                <div
                  key={p.path}
                  className="report-pin"
                  style={{ left: `${(p.x / 500) * 100}%`, top: `${(p.y / 430) * 100}%` }}
                >
                  <AnimatePresence>
                    {step > i && (
                      <motion.span
                        className="pin-body"
                        initial={{ scale: 0, opacity: 0, y: -26 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 420, damping: 15 }}
                      >
                        <span className="pin-ripple" />
                        <MapPin size={17} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {step <= i && <span className="pin-ghost" />}
                </div>
              ))}

              {/* your own pings */}
              {pings.map((p) => (
                <span key={p.id} className="user-ping" style={{ left: `${p.x}%`, top: `${p.y}%` }} />
              ))}

              {/* shockwave when action starts */}
              {action &&
                [0, 1, 2].map((i) => (
                  <span key={i} className="shock" style={{ "--sd": `${i * 0.38}s` }} />
                ))}

              {/* hub */}
              <div className="central-pulse">
                <div className="pulse-ring" />
                <div className="pulse-ring pulse-ring-two" />
                <div className="pulse-core">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={action ? "ok" : "live"}
                      className="core-icon"
                      initial={{ scale: 0.3, rotate: -90, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      exit={{ scale: 0.3, rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {action ? <Check size={34} strokeWidth={3} /> : <Activity size={32} />}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              <div className="map-coordinate">
                <span>LOCATION INTELLIGENCE</span>
                <strong>12.9716° N · 77.5946° E</strong>
              </div>
            </div>
          </div>

          {/* issue card */}
          <motion.div className="floating-issue-card" {...float(-10, 4)}>
            <div className="issue-card-top">
              <div className="issue-card-icon">
                <MapPin size={17} />
              </div>
              <span className="issue-live">
                <i /> LIVE CASE
              </span>
            </div>

            <div className="issue-card-title">Road infrastructure issue</div>

            <div className="issue-card-location">
              <MapPin size={12} />
              Bengaluru, Karnataka
            </div>

            <div className="issue-card-divider" />

            <div className="issue-card-bottom">
              <div className="issue-count">
                <div className="count-window">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.strong
                      key={shown}
                      initial={{ y: 24, opacity: 0, filter: "blur(4px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={{ y: -24, opacity: 0, filter: "blur(4px)" }}
                      transition={{ duration: 0.3 }}
                    >
                      {String(shown).padStart(2, "0")}
                    </motion.strong>
                  </AnimatePresence>
                </div>
                <span>Citizens reported</span>
              </div>

              <div className={`issue-card-status ${merged ? "is-lit" : ""}`}>
                <Zap size={14} />
                {action ? "Action started" : merged ? "Case merged" : "Collecting"}
              </div>
            </div>

            <div className="issue-segments" aria-hidden="true">
              {Array.from({ length: TOTAL }, (_, i) => (
                <span key={i} className={i < shown ? "on" : ""} />
              ))}
            </div>
          </motion.div>

          {/* AI card */}
          <motion.div className="floating-ai-card" {...float(9, 3.5)}>
            <div className="ai-card-icon">
              <Sparkles size={17} />
            </div>
            <div>
              <strong>AI powered</strong>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={aiText[step]}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2 }}
                >
                  {aiText[step]}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="ai-status-dot" />
          </motion.div>

          <div className="visual-caption">
            <span className="caption-line" />
            INTELLIGENCE MEETS CIVIC ACTION
          </div>
        </motion.div>
      </div>

      {/* BOTTOM STRIP */}
      <motion.div
        className="hero-bottom"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.7 }}
      >
        <div className="hero-bottom-inner">
          <span>BUILT FOR COMMUNITIES</span>
          <div className="bottom-feature">
            <ShieldCheck size={15} />
            Privacy first
          </div>
          <div className="bottom-feature">
            <Zap size={15} />
            AI powered
          </div>
          <div className="bottom-feature">
            <Activity size={15} />
            Accountability driven
          </div>
        </div>

        <div className="hero-ticker" aria-label="Examples of recent civic reports">
          <div className="ticker-track">
            {[...ticker, ...ticker].map((t, i) => (
              <span key={i} className="ticker-item" aria-hidden={i >= ticker.length}>
                <i />
                {t}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;