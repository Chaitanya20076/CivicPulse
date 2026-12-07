import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

import {
  Activity,
  Building2,
  HeartHandshake,
  MapPin,
  Pause,
  Play,
  ShieldCheck,
  Users,
} from "lucide-react";

import "./Impact.css";

/* =====================================================
   CONTENT
   The four impact cards and the four flow steps are the
   same story, so they now live together as one journey:
   a report travelling from a street corner to a fix.
===================================================== */

const STAGE_MS = 5600;

const STAGES = [
  {
    id: "01",
    icon: MapPin,
    verb: "Report",
    flow: "Capture a local issue",
    label: "VISIBILITY",
    title: "Every issue becomes visible",
    description:
      "Citizens can bring overlooked civic problems into the spotlight with location-based reports and photographic evidence.",
    caption: "Five reports from five corners of the ward. Each one alone.",
    status: "Unheard",
  },
  {
    id: "02",
    icon: Users,
    verb: "Unite",
    flow: "Connect citizen reports",
    label: "COMMUNITY POWER",
    title: "Individual voices become collective action",
    description:
      "Similar reports are connected, helping communities build stronger evidence around shared local problems.",
    caption: "Similar reports find each other and become one strong case.",
    status: "Gathering",
  },
  {
    id: "03",
    icon: Building2,
    verb: "Act",
    flow: "Notify the right authority",
    label: "ACCOUNTABILITY",
    title: "Authorities gain actionable information",
    description:
      "Structured complaints help direct civic issues towards the relevant government departments and authorities.",
    caption: "One structured complaint, sent to the department that owns it.",
    status: "Escalated",
  },
  {
    id: "04",
    icon: ShieldCheck,
    verb: "Resolve",
    flow: "Verify the outcome",
    label: "REAL CHANGE",
    title: "Resolution can be verified",
    description:
      "Follow-ups and supporting evidence help determine whether a reported civic issue has actually been addressed.",
    caption: "Follow-ups and photos confirm the problem is truly fixed.",
    status: "Resolved",
  },
];

/* =====================================================
   SCENE DATA  (viewBox 0 0 400 360)
===================================================== */

const STREETS = [
  "M-10 78 C 80 70 150 96 230 84 S 360 60 410 70",
  "M-10 190 C 90 184 160 200 250 194 S 360 206 410 198",
  "M-10 296 C 90 286 190 306 410 282",
  "M78 -10 C 88 90 70 200 92 370",
  "M205 -10 C 196 100 214 230 202 370",
  "M326 -10 C 330 110 312 220 322 370",
  "M-10 352 L 160 222 L 410 122",
];

const RIVER = "M-10 240 C 110 222 170 322 410 318";

const PINS = [
  { scatter: [62, 118], cluster: [178, 204], label: "Pothole", side: 1 },
  { scatter: [120, 290], cluster: [200, 216], label: "Garbage", side: 1 },
  { scatter: [318, 236], cluster: [222, 204], label: "Streetlight", side: -1 },
  { scatter: [118, 188], cluster: [189, 190], label: "Open drain", side: 1 },
  { scatter: [292, 300], cluster: [211, 190], label: "Footpath", side: -1 },
];

const MAIN_PIN = 4;
const MERGE = [200, 198];
const HEAD = [200, 166];
const DEPT = [330, 70];
const ROUTE = "M224 142 C 250 126, 276 114, 308 90";

const BURST = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const f = (r) => (r).toFixed(1);
  return {
    x1: f(HEAD[0] + Math.cos(a) * 42),
    y1: f(HEAD[1] + Math.sin(a) * 42),
    x2: f(HEAD[0] + Math.cos(a) * 55),
    y2: f(HEAD[1] + Math.sin(a) * 55),
  };
});

/* neighbourhood pulse: erratic at first, steady once resolved */
const ECG_Y = [
  [28, 28, 22, 34, 28, 10, 46, 28, 28, 18, 38, 28, 28, 6, 50, 28, 24, 32, 28, 28, 14, 42, 28, 28],
  [28, 22, 34, 28, 12, 44, 28, 24, 32, 28, 28, 10, 46, 28, 22, 34, 28, 28, 8, 48, 28, 28, 26, 28],
  [28, 26, 24, 30, 10, 46, 28, 28, 26, 24, 30, 28, 8, 48, 28, 26, 28, 24, 28, 30, 6, 50, 28, 28],
  [28, 28, 24, 28, 6, 50, 28, 28, 28, 24, 28, 28, 6, 50, 28, 28, 28, 24, 28, 28, 6, 50, 28, 28],
];

const ecgPath = (ys) =>
  ys
    .map((y, i) => `${i === 0 ? "M" : "L"}${((i * 400) / (ys.length - 1)).toFixed(1)} ${y}`)
    .join(" ");

const ECG = ECG_Y.map(ecgPath);

const BELIEF = [
  "A",
  "city",
  "improves",
  "when",
  "its",
  "citizens",
  "refuse",
  "to",
  "stay",
  "unheard.",
];

/* =====================================================
   SMALL SVG HELPERS
===================================================== */

const at = (x, y, s = 1) => `translate(${x}px, ${y}px) scale(${s})`;

const PIN_D = "M0 0 C-3 -6 -11 -12 -11 -22 A11 11 0 0 1 11 -22 C11 -12 3 -6 0 0Z";

const Chip = ({ x, y, text, show, anchor = "middle", alert = false, delay = 0 }) => {
  const w = text.length * 6.4 + 20;
  const left = anchor === "middle" ? -w / 2 : anchor === "end" ? -w : 0;

  return (
    <g
      className={`impact-chip${alert ? " is-alert" : ""}`}
      style={{
        transform: at(x, y),
        transformOrigin: "0 0",
        opacity: show ? 1 : 0,
        transitionDelay: `${show ? delay : 0}s`,
      }}
    >
      <rect x={left} y={-11} width={w} height={22} rx={11} className="impact-chip-bg" />
      <text x={left + w / 2} y={4} textAnchor="middle" className="impact-chip-text">
        {text}
      </text>
    </g>
  );
};

const Pin = ({ pin, index, stage, revealed }) => {
  const main = index === MAIN_PIN;
  const resolved = stage === 3 && main;

  let x;
  let y;
  let s;
  let o;

  if (!revealed) {
    [x, y] = pin.scatter;
    s = 0.4;
    o = 0;
  } else if (stage === 0) {
    [x, y] = pin.scatter;
    s = 1;
    o = 1;
  } else if (stage === 1) {
    [x, y] = pin.cluster;
    s = 0.85;
    o = 1;
  } else {
    [x, y] = MERGE;
    s = main ? 1.45 : 0.5;
    o = main ? 1 : 0;
  }

  return (
    <g
      className="impact-pin"
      style={{
        transform: at(x, y, s),
        transformOrigin: "0 0",
        opacity: o,
        transitionDelay: `${revealed ? index * (stage === 0 ? 0.1 : 0.04) : 0}s`,
      }}
    >
      {stage === 0 && (
        <ellipse
          className="impact-pin-ripple"
          cx="0"
          cy="0"
          rx="16"
          ry="6"
          style={{ animationDelay: `${index * 0.45}s` }}
        />
      )}
      <ellipse cx="0" cy="0" rx="5" ry="2" className="impact-pin-shadow" />
      <path d={PIN_D} className={`impact-pin-body${resolved ? " is-resolved" : ""}`} />
      <circle
        cx="0"
        cy="-22"
        r="4"
        className="impact-pin-dot"
        style={{ opacity: resolved ? 0 : 1 }}
      />
      {main && (
        <path
          d="M-5 -22 L-1.5 -18.5 L5.5 -26"
          pathLength={1}
          className="impact-pin-check"
          style={{ strokeDashoffset: resolved ? 0 : 1 }}
        />
      )}
    </g>
  );
};

/* =====================================================
   WORD THAT GETS LOUDER AS YOU SCROLL
===================================================== */

const Word = ({ children, progress, range, accent, still }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);

  return (
    <motion.span
      className={`impact-word${accent ? " is-accent" : ""}`}
      style={still ? undefined : { opacity }}
    >
      {children}
    </motion.span>
  );
};

/* =====================================================
   COMPONENT
===================================================== */

const Impact = () => {
  const reduce = useReducedMotion();

  const boardRef = useRef(null);
  const mapRef = useRef(null);
  const beliefRef = useRef(null);

  const inView = useInView(boardRef, { amount: 0.3 });

  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [cycle, setCycle] = useState(0);

  const paused = userPaused || hoverPaused || focusPaused;
  const running = inView && !paused && !reduce;

  const { scrollYProgress } = useScroll({
    target: beliefRef,
    offset: ["start 0.9", "start 0.3"],
  });

  useEffect(() => {
    if (inView) setRevealed(true);
  }, [inView]);

  useEffect(() => {
    if (running) setCycle((c) => c + 1);
  }, [running]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setStage((s) => (s + 1) % STAGES.length), STAGE_MS);
    return () => clearTimeout(timer);
  }, [stage, running]);

  const onMapMove = (e) => {
    const el = mapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const onMapLeave = () => {
    const el = mapRef.current;
    if (!el) return;
    el.style.removeProperty("--mx");
    el.style.removeProperty("--my");
  };

  const current = STAGES[stage];
  const dur = reduce ? 0 : 0.8;

  const chipText = ["Authority", "Authority", "Notified", "Resolved"][stage];

  return (
    <section className="impact-section" id="impact">
      {/* BACKGROUND */}
      <div className="impact-background">
        <div className="impact-glow impact-glow-one" />
        <div className="impact-glow impact-glow-two" />
        <div className="impact-grid-pattern" />
      </div>

      <div className="impact-container">
        {/* SECTION HEADER */}
        <header className="impact-head">
          <div className="impact-eyebrow">
            <span />
            04 / THE IMPACT
          </div>

          <h2 aria-label="Small actions. Meaningful change.">
            <span className="impact-line" aria-hidden="true">
              <motion.span
                initial={{ y: "112%" }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: reduce ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
              >
                SMALL ACTIONS.
              </motion.span>
            </span>
            <span className="impact-line is-accent" aria-hidden="true">
              <motion.span
                initial={{ y: "112%" }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{
                  duration: reduce ? 0 : 0.85,
                  delay: reduce ? 0 : 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                MEANINGFUL CHANGE.
              </motion.span>
            </span>
          </h2>

          <div className="impact-head-foot">
            <svg
              className="impact-head-pulse"
              viewBox="0 0 600 40"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="impactPulseGrad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" style={{ stopColor: "var(--impact-accent)" }} />
                  <stop offset="0.55" style={{ stopColor: "var(--impact-accent)" }} />
                  <stop offset="1" style={{ stopColor: "var(--impact-accent)", stopOpacity: 0 }} />
                </linearGradient>
              </defs>
              <motion.path
                d="M0 20 H150 L162 20 L170 8 L182 34 L192 20 H206 L214 15 L222 20 H600"
                fill="none"
                stroke="url(#impactPulseGrad)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: reduce ? 0 : 2, ease: "easeInOut", delay: 0.3 }}
              />
            </svg>

            <p>
              A better city begins when people are heard. CivicPulse connects citizen
              voices, intelligent reporting and public accountability to turn everyday
              observations into meaningful civic action.
            </p>
          </div>
        </header>

        {/* BOARD TITLE */}
        <div className="impact-board-head">
          <span className="impact-mini-label">THE CIVICPULSE EFFECT</span>
          <h3>
            From a single report
            <br />
            to collective progress.
          </h3>
        </div>

        {/* THE JOURNEY */}
        <div
          className="impact-board"
          ref={boardRef}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHoverPaused(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHoverPaused(false)}
          onFocusCapture={() => setFocusPaused(true)}
          onBlurCapture={() => setFocusPaused(false)}
        >
          {/* SCENE */}
          <div className="impact-scene">
            <div className="impact-scene-bar">
              <span className="impact-live">
                <Activity size={15} />
                CONNECTED CIVIC ACTION
              </span>

              <button
                type="button"
                className="impact-toggle"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play the story" : "Pause the story"}
              >
                {userPaused ? <Play size={13} /> : <Pause size={13} />}
              </button>
            </div>

            <div className="impact-map" ref={mapRef} onPointerMove={onMapMove} onPointerLeave={onMapLeave}>
              <svg className="impact-map-base" viewBox="0 0 400 360" aria-hidden="true">
                <path d={RIVER} className="impact-river" />
                {STREETS.map((d) => (
                  <path key={d} d={d} className="impact-street" />
                ))}
              </svg>

              <svg className="impact-map-lit" viewBox="0 0 400 360" aria-hidden="true">
                {STREETS.map((d) => (
                  <path key={d} d={d} className="impact-street-lit" />
                ))}
              </svg>

              <svg
                className="impact-map-stage"
                viewBox="0 0 400 360"
                role="img"
                aria-label={current.caption}
              >
                {/* route to the authority */}
                <path d={ROUTE} className="impact-route-ghost" />
                <path
                  d={ROUTE}
                  pathLength={1}
                  className="impact-route"
                  style={{ strokeDashoffset: stage >= 2 ? 0 : 1, opacity: stage >= 2 ? 1 : 0 }}
                />
                {stage >= 2 && !reduce && (
                  <circle r="4.5" className="impact-packet">
                    <animateMotion dur="1.8s" repeatCount="indefinite" path={ROUTE} />
                  </circle>
                )}

                {/* authority node */}
                <g style={{ transform: at(DEPT[0], DEPT[1]), transformOrigin: "0 0" }}>
                  {stage === 2 && <circle r="26" className="impact-node-pulse" />}
                  <circle
                    r="26"
                    className={`impact-node-bg${stage >= 2 ? " is-on" : ""}${stage === 3 ? " is-done" : ""}`}
                  />
                  <Building2
                    x={-12}
                    y={-12}
                    size={24}
                    className={`impact-node-icon${stage >= 2 ? " is-on" : ""}${stage === 3 ? " is-done" : ""}`}
                  />
                  <g
                    className="impact-pop"
                    style={{
                      transform: at(19, -19, stage === 3 ? 1 : 0.2),
                      transformOrigin: "0 0",
                      opacity: stage === 3 ? 1 : 0,
                    }}
                  >
                    <circle r="9" className="impact-badge-bg" />
                    <path d="M-4 0 L-1 3 L4.5 -3.5" className="impact-badge-check" />
                  </g>
                </g>

                {/* cluster ring (unite) */}
                <g style={{ opacity: stage === 1 ? 1 : 0 }} className="impact-fade">
                  <circle cx="200" cy="184" r="50" className="impact-cluster-ring" />
                </g>
                <g
                  className="impact-pop"
                  style={{
                    transform: at(235, 149, stage === 1 ? 1 : 0.2),
                    transformOrigin: "0 0",
                    opacity: stage === 1 ? 1 : 0,
                    transitionDelay: stage === 1 ? "0.35s" : "0s",
                  }}
                >
                  <circle r="12" className="impact-count-bg" />
                  <text y="4.5" textAnchor="middle" className="impact-count-text">
                    5
                  </text>
                </g>

                {/* resolved ring + burst */}
                <circle
                  cx={HEAD[0]}
                  cy={HEAD[1]}
                  r="32"
                  pathLength={1}
                  transform={`rotate(-90 ${HEAD[0]} ${HEAD[1]})`}
                  className="impact-done-ring"
                  style={{ strokeDashoffset: stage === 3 ? 0 : 1, opacity: stage === 3 ? 1 : 0 }}
                />
                {stage === 3 &&
                  BURST.map((b, i) => (
                    <line
                      key={i}
                      x1={b.x1}
                      y1={b.y1}
                      x2={b.x2}
                      y2={b.y2}
                      pathLength={1}
                      className="impact-burst"
                    />
                  ))}

                {/* reports */}
                {PINS.map((pin, i) => (
                  <Pin key={pin.label} pin={pin} index={i} stage={stage} revealed={revealed} />
                ))}

                {/* labels */}
                {PINS.map((pin, i) => (
                  <Chip
                    key={`chip-${pin.label}`}
                    x={pin.scatter[0] + pin.side * 16}
                    y={pin.scatter[1] - 22}
                    anchor={pin.side > 0 ? "start" : "end"}
                    text={pin.label}
                    alert
                    show={revealed && stage === 0}
                    delay={0.45 + i * 0.1}
                  />
                ))}
                <Chip x={200} y={254} text="5 reports, 1 issue" show={stage === 1} delay={0.4} />
                <Chip x={DEPT[0]} y={DEPT[1] + 42} text={chipText} show />
                <Chip x={200} y={226} text="Fixed and verified" show={stage === 3} delay={0.7} />
              </svg>
            </div>

            <div className="impact-scene-foot" data-stage={stage}>
              <div className="impact-foot-row">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={stage}
                    className="impact-caption"
                    initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                    transition={{ duration: reduce ? 0 : 0.28 }}
                  >
                    {current.caption}
                  </motion.p>
                </AnimatePresence>

                <span className="impact-status">
                  <i />
                  <span key={stage}>{current.status}</span>
                </span>
              </div>

              <svg className="impact-ecg" viewBox="0 0 400 56" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" x2="400" y1="28" y2="28" className="impact-ecg-base" vectorEffect="non-scaling-stroke" />
                <motion.path
                  className="impact-ecg-line"
                  vectorEffect="non-scaling-stroke"
                  initial={false}
                  animate={{ d: ECG[stage] }}
                  transition={{ duration: reduce ? 0 : 0.9, ease: "easeInOut" }}
                />
                <motion.path
                  className="impact-ecg-scan"
                  vectorEffect="non-scaling-stroke"
                  initial={false}
                  animate={{ d: ECG[stage] }}
                  transition={{ duration: reduce ? 0 : 0.9, ease: "easeInOut" }}
                />
              </svg>
            </div>
          </div>

          {/* STEPS */}
          <ol className="impact-steps" style={{ "--impact-ms": `${STAGE_MS}ms` }}>
            {STAGES.map((item, index) => {
              const Icon = item.icon;
              const active = index === stage;
              const done = index < stage;
              const last = index === STAGES.length - 1;

              return (
                <li
                  key={item.id}
                  className={`impact-step${active ? " is-active" : ""}${done ? " is-done" : ""}`}
                >
                  {!last && (
                    <span className="impact-rail" aria-hidden="true">
                      {done && <span className="impact-rail-fill is-full" />}
                      {active && (
                        <span
                          key={`${stage}-${cycle}`}
                          className={`impact-rail-fill${running ? " is-running" : ""}${
                            reduce ? " is-full" : ""
                          }`}
                        />
                      )}
                    </span>
                  )}

                  <button
                    type="button"
                    className="impact-step-btn"
                    aria-expanded={active}
                    aria-controls={`impact-panel-${item.id}`}
                    onClick={() => setStage(index)}
                  >
                    <span className="impact-step-icon">
                      <Icon size={20} />
                    </span>

                    <span className="impact-step-head">
                      <span className="impact-step-verb">{item.verb}</span>
                      <span className="impact-step-flow">{item.flow}</span>
                    </span>

                    <span className="impact-step-index">{item.id}</span>
                  </button>

                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.div
                        id={`impact-panel-${item.id}`}
                        className="impact-step-panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: dur * 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="impact-step-panel-inner">
                          <span className="impact-step-label">{item.label}</span>
                          <h4>{item.title}</h4>
                          <p>{item.description}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </div>

        {/* BELIEF */}
        <div className="impact-belief" ref={beliefRef}>
          <div className="impact-belief-mark" aria-hidden="true">
            <span className="impact-echo" />
            <span className="impact-echo" />
            <span className="impact-echo" />
            <span className="impact-belief-icon">
              <HeartHandshake size={26} />
            </span>
          </div>

          <div className="impact-belief-body">
            <span className="impact-mini-label">OUR BELIEF</span>

            <h3 aria-label="A city improves when its citizens refuse to stay unheard.">
              {BELIEF.map((word, i) => {
                const n = BELIEF.length;
                return (
                  <React.Fragment key={word + i}>
                    <Word
                      progress={scrollYProgress}
                      range={[i / n, (i + 1) / n]}
                      accent={i >= n - 4}
                      still={reduce}
                    >
                      {word}
                    </Word>{" "}
                  </React.Fragment>
                );
              })}
            </h3>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Impact;