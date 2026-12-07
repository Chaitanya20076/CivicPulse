import { useRef } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useVelocity,
  useSpring,
  useMotionValue,
  useAnimationFrame,
  useReducedMotion,
} from "framer-motion";
import {
  Construction,
  Lightbulb,
  Trash2,
  Droplets,
  ArrowUpRight,
  MessageCircle,
  Eye,
  Unplug,
} from "lucide-react";

import "./Problem.css";

/* =========================================================
   ANIMATED SCENES (SVG, no photos)
   They only run while their card is on screen.
   ========================================================= */

const RoadScene = () => (
  <svg className="scene" viewBox="0 0 400 195" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A road with a growing pothole and spreading cracks">
    <polygon points="165,0 235,0 400,195 0,195" className="road-bed" />
    <path d="M165 0 L0 195 M235 0 L400 195" className="road-edge" />
    <path d="M200 0 V195" className="road-centre" />
    <g className="pothole">
      <ellipse cx="228" cy="140" rx="36" ry="12" className="hole" />
      <ellipse cx="228" cy="142" rx="22" ry="6" className="hole-inner" />
    </g>
    <path pathLength="1" d="M228 140 L262 118 L282 124" className="crack c1" />
    <path pathLength="1" d="M228 140 L190 160 L168 156" className="crack c2" />
    <path pathLength="1" d="M228 140 L238 168 L230 190" className="crack c3" />
  </svg>
);

const LightScene = () => (
  <svg className="scene" viewBox="0 0 400 195" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A flickering streetlight beside a dead one">
    {[[40, 30], [90, 14], [320, 24], [360, 60], [250, 12], [30, 80]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="1.6" className="star" style={{ animationDelay: `${i * 0.5}s` }} />
    ))}
    <polygon points="150,50 172,50 236,192 84,192" className="cone" />
    <path d="M112 192 V62 Q112 44 134 44 H160" className="pole" />
    <rect x="150" y="40" width="26" height="8" rx="3" className="lamp-head" />
    <circle cx="163" cy="52" r="3.5" className="bulb" />
    <path d="M300 192 V62 Q300 44 322 44 H340" className="pole dead" />
    <rect x="334" y="40" width="26" height="8" rx="3" className="lamp-head dead" />
    <circle cx="347" cy="52" r="3.5" className="bulb-dead" />
    <path d="M0 176 H400" className="ground" />
  </svg>
);

const bags = [
  { x: 130, y: 135, w: 48, h: 30 },
  { x: 184, y: 130, w: 52, h: 35 },
  { x: 152, y: 102, w: 46, h: 33 },
  { x: 206, y: 96, w: 44, h: 34 },
  { x: 178, y: 66, w: 40, h: 32 },
];

const WasteScene = () => (
  <svg className="scene" viewBox="0 0 400 195" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Garbage bags piling up with flies circling">
    <path d="M0 165 H400" className="ground" />
    {bags.map((b, i) => (
      <g key={i} className="bag" style={{ animationDelay: `${i * 0.7}s` }}>
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="11" />
        <path d={`M${b.x + b.w / 2 - 6} ${b.y} L${b.x + b.w / 2} ${b.y - 8} L${b.x + b.w / 2 + 6} ${b.y}`} />
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${170 + i * 28} 66 q-6 -8 0 -16 t0 -16`} className="stink" style={{ animationDelay: `${i * 0.9}s` }} />
    ))}
    <g className="fly" style={{ animationDuration: "3.2s" }}><circle cx="200" cy="38" r="1.8" /></g>
    <g className="fly" style={{ animationDuration: "4.6s", animationDirection: "reverse" }}><circle cx="200" cy="30" r="1.6" /></g>
    <g className="fly" style={{ animationDuration: "2.6s" }}><circle cx="200" cy="46" r="1.4" /></g>
  </svg>
);

const wavePath =
  "M0 0 Q50 -12 100 0 T200 0 T300 0 T400 0 T500 0 T600 0 T700 0 T800 0 V120 H0 Z";

const WaterScene = () => (
  <svg className="scene" viewBox="0 0 400 195" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Rain and a drain overflowing as the water level rises">
    {[60, 110, 160, 250, 300, 345].map((x, i) => (
      <path key={x} d={`M${x} 0 v14`} className="rain" style={{ animationDelay: `${i * 0.35}s` }} />
    ))}
    <rect x="18" y="30" width="100" height="12" rx="3" className="pipe" />
    <circle cx="104" cy="48" r="2.6" className="drip" />
    <g transform="translate(0 150)">
      <g className="water-level">
        <g className="wave wave-back"><path d={wavePath} className="water-back" /></g>
        <g className="wave wave-front"><path d={wavePath} className="water-front" /></g>
      </g>
    </g>
    <ellipse cx="200" cy="162" rx="20" ry="6" className="ripple" />
    <ellipse cx="200" cy="162" rx="20" ry="6" className="ripple r2" />
  </svg>
);

const issues = [
  { id: "01", title: "Damaged Roads", description: "Potholes and broken roads create daily risks for commuters, cyclists and pedestrians.", icon: Construction, category: "INFRASTRUCTURE", Scene: RoadScene },
  { id: "02", title: "Broken Streetlights", description: "Dark streets compromise public safety and make neighbourhoods less accessible.", icon: Lightbulb, category: "PUBLIC SAFETY", Scene: LightScene },
  { id: "03", title: "Waste Accumulation", description: "Unattended garbage piles affect public health, cleanliness and the environment.", icon: Trash2, category: "SANITATION", Scene: WasteScene },
  { id: "04", title: "Water & Drainage", description: "Leaking pipelines, blocked drains and waterlogging disrupt everyday life.", icon: Droplets, category: "WATER MANAGEMENT", Scene: WaterScene },
];

const consequences = [
  { icon: MessageCircle, title: "Scattered Complaints", description: "Individual voices often remain disconnected, making collective action difficult.", stop: "74%" },
  { icon: Eye, title: "Limited Visibility", description: "Citizens often have no transparent way to track what happens after reporting.", stop: "50%" },
  { icon: Unplug, title: "Disconnected Systems", description: "Reports, responsible authorities and resolution updates rarely come together.", stop: "66px" },
];

const tickerText = [
  "EVERY REPORT MATTERS",
  "EVERY STREET COUNTS",
  "EVERY VOICE DESERVES TO BE HEARD",
  "ACCOUNTABILITY STARTS HERE",
];

/* =========================================================
   ISSUE CARD
   ========================================================= */

const IssueCard = ({ issue, index }) => {
  const ref = useRef(null);
  const live = useInView(ref, { margin: "-8% 0px -8% 0px" });
  const Icon = issue.icon;
  const Scene = issue.Scene;

  const handleMove = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--cx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--cy", `${e.clientY - r.top}px`);
  };

  return (
    <motion.article
      ref={ref}
      className="problem-card"
      data-live={live}
      onPointerMove={handleMove}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="card-scan" aria-hidden="true" />

      <div className="problem-card-image">
        <Scene />
        <span className="problem-number">{issue.id}</span>
        <div className="problem-image-icon">
          <Icon size={21} />
        </div>
      </div>

      <div className="problem-card-content">
        <span className="problem-category">{issue.category}</span>

        <div className="problem-card-title">
          <h3>{issue.title}</h3>
          <ArrowUpRight size={19} />
        </div>

        <p>{issue.description}</p>

        <div className="problem-card-footer">
          <span>AN EVERYDAY CHALLENGE</span>
          {/* reported, then waiting: only the first step ever lights up */}
          <span className="status-trail" aria-hidden="true">
            <i className="on" />
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>
    </motion.article>
  );
};

/* =========================================================
   SECTION
   ========================================================= */

const Problem = () => {
  const still = useReducedMotion();

  /* heading: "BIG CONSEQUENCES." fills as you scroll */
  const headRef = useRef(null);
  const { scrollYProgress: hp } = useScroll({ target: headRef, offset: ["start 85%", "end 55%"] });
  const bigScale = useTransform(hp, [0, 1], [0.86, 1]);
  const bigFill = useTransform(hp, [0.1, 0.9], ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]);

  /* gap block: lines wake up one after another */
  const gapRef = useRef(null);
  const { scrollYProgress: gp } = useScroll({ target: gapRef, offset: ["start 80%", "center 50%"] });
  const l1 = useTransform(gp, [0, 0.45], [0.18, 1]);
  const l2 = useTransform(gp, [0.2, 0.75], [0.18, 1]);
  const l3Fill = useTransform(gp, [0.5, 1], ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"]);

  /* ticker speeds up and leans with scroll speed */
  const tx = useMotionValue(0);
  const trackRef = useRef(null);
  const { scrollY } = useScroll();
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const skew = useTransform(smooth, [-2500, 2500], [-7, 7], { clamp: true });

  useAnimationFrame((_, delta) => {
    if (still || !trackRef.current) return;
    const half = trackRef.current.scrollWidth / 2;
    const boost = 1 + Math.min(Math.abs(smooth.get()) / 350, 6);
    let next = tx.get() - 0.06 * delta * boost;
    if (next <= -half) next += half;
    tx.set(next);
  });

  return (
    <section className="problem-section" id="problem">
      {/* SECTION INTRO */}
      <div className="problem-container">
        <div className="problem-heading" ref={headRef}>
          <motion.div
            className="problem-eyebrow"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6 }}
          >
            <motion.span
              className="problem-eyebrow-line"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            />
            02 / THE REALITY
          </motion.div>

          <h2 aria-label="Small issues. Big consequences.">
            <span className="h2-small" aria-hidden="true">SMALL ISSUES.</span>
            <motion.span
              className="h2-big"
              aria-hidden="true"
              style={still ? undefined : { scale: bigScale }}
            >
              <span className="h2-outline">
                BIG CONSEQUENCES.
                <motion.span className="h2-fill" style={still ? undefined : { clipPath: bigFill }}>
                  BIG CONSEQUENCES.
                </motion.span>
              </span>
            </motion.span>
          </h2>
        </div>

        <motion.div
          className="problem-intro"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <p>
            Every day, communities face civic problems that affect safety,
            accessibility and quality of life. But reporting an issue is only
            the beginning.
          </p>

          <div className="problem-intro-line">
            <span />
            <strong>THE GAP BETWEEN REPORTING AND RESOLUTION</strong>
          </div>
        </motion.div>
      </div>

      {/* ISSUE CARDS */}
      <div className="problem-container">
        <div className="problem-grid">
          {issues.map((issue, index) => (
            <IssueCard key={issue.id} issue={issue} index={index} />
          ))}
        </div>
      </div>

      {/* THE BIGGER PROBLEM */}
      <div className="problem-container">
        <motion.div
          className="problem-gap"
          ref={gapRef}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8 }}
        >
          <div className="problem-gap-left">
            <span className="problem-gap-label">BUT THERE'S A BIGGER PROBLEM</span>

            <h3 aria-label="The problem isn't just what's broken. It's what happens next.">
              <motion.span className="gap-line" aria-hidden="true" style={still ? undefined : { opacity: l1 }}>
                THE PROBLEM ISN'T
              </motion.span>
              <motion.span className="gap-line" aria-hidden="true" style={still ? undefined : { opacity: l2 }}>
                JUST WHAT'S BROKEN.
              </motion.span>
              <span className="gap-line gap-last" aria-hidden="true">
                IT'S WHAT HAPPENS NEXT.
                <motion.span className="gap-fill" style={still ? undefined : { clipPath: l3Fill }}>
                  IT'S WHAT HAPPENS NEXT.
                </motion.span>
              </span>
            </h3>

            <p>
              Citizens report. Complaints get scattered. Updates disappear.
              Accountability becomes difficult to follow.
            </p>
          </div>

          {/* each signal starts out and dies before it arrives */}
          <div className="problem-consequences">
            {consequences.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  className="consequence-item"
                  style={{ "--stop": item.stop, "--pd": `${index * 1.1}s` }}
                  initial={{ opacity: 0, x: 35 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.16, duration: 0.6 }}
                >
                  <div className="consequence-icon">
                    <Icon size={20} />
                  </div>

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* TICKER */}
      <div className="problem-ticker">
        <motion.div
          ref={trackRef}
          className="problem-ticker-track"
          style={{ x: tx, skewX: still ? 0 : skew }}
        >
          {[0, 1].map((repeat) => (
            <div className="problem-ticker-group" key={repeat} aria-hidden={repeat === 1}>
              {tickerText.map((text) => (
                <span key={text}>
                  {text}
                  <i />
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Problem;