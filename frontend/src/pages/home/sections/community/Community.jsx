import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";

import {
  UserRound,
  MessageCircle,
  HeartHandshake,
  ShieldCheck,
  ArrowUpRight,
  CheckCircle2,
  Radio,
  Network,
  HandHeart,
  Sparkles,
  Users,
  Plus,
  RotateCcw,
  Pause,
  Play,
} from "lucide-react";

import "./Community.css";

/* =====================================================
   CONTENT
   The "five citizens" threshold is the heart of this
   section, so the whole section is one interactive
   moment: five voices join, a ring closes, and the
   three community ideas unlock along the way.
===================================================== */

const communityFeatures = [
  {
    icon: Users,
    unlock: 1,
    label: "ONE COMMUNITY",
    title: "Every citizen has a voice.",
    description:
      "Anyone can report a civic issue and contribute to making their neighbourhood better. Every observation matters.",
  },
  {
    icon: Network,
    unlock: 3,
    label: "CONNECTED REPORTS",
    title: "Stronger together.",
    description:
      "CivicPulse connects similar reports from different citizens, creating a unified picture of problems affecting a community.",
  },
  {
    icon: ShieldCheck,
    unlock: 5,
    label: "SHARED ACCOUNTABILITY",
    title: "Progress everyone can follow.",
    description:
      "Connected civic cases make it easier to follow complaint progress, authority responses and verified outcomes.",
  },
];

const citizens = [
  { id: 1, name: "Citizen 01", initials: "C1" },
  { id: 2, name: "Citizen 02", initials: "C2" },
  { id: 3, name: "Citizen 03", initials: "C3" },
  { id: 4, name: "Citizen 04", initials: "C4" },
  { id: 5, name: "Citizen 05", initials: "C5" },
];

const CAPTIONS = [
  "Nobody has reported this issue yet.",
  "One voice reports it. Easy to overlook.",
  "Two voices. A pattern starts to show.",
  "Three voices. Reports connect into one shared civic case.",
  "Four voices. One more unique citizen to go.",
  "Five unique citizens. The complaint can now be generated.",
];

const HEADLINE = [
  ["CHANGE", "DOESN’T"],
  ["HAPPEN", "ALONE."],
];

/* =====================================================
   SCENE GEOMETRY
   A wide layout for desktop and a compact one for phones
===================================================== */

const LAYOUT = {
  wide: { W: 760, H: 380, cx: 380, cy: 184, rx: 290, ry: 122, hubR: 44, ringR: 60, nodeR: 23 },
  compact: { W: 360, H: 400, cx: 180, cy: 186, rx: 125, ry: 125, hubR: 38, ringR: 52, nodeR: 20 },
};

const polar = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

const arcPath = (cx, cy, r, a0, a1) => {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

const useCompact = () => {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 700px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return compact;
};

/* =====================================================
   COMPONENT
===================================================== */

const Community = () => {
  const reduce = useReducedMotion();
  const compact = useCompact();
  const L = compact ? LAYOUT.compact : LAYOUT.wide;

  const panelRef = useRef(null);
  const inView = useInView(panelRef, { amount: 0.35 });

  const [count, setCount] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);

  const paused = userPaused || hoverPaused || focusPaused;
  const running = inView && !paused && !reduce;

  useEffect(() => {
    if (reduce) setCount(5);
  }, [reduce]);

  useEffect(() => {
    if (!running) return undefined;
    const delay = count === 5 ? 4800 : count === 0 ? 1200 : 1500;
    const timer = setTimeout(() => setCount((c) => (c >= 5 ? 0 : c + 1)), delay);
    return () => clearTimeout(timer);
  }, [count, running]);

  const complete = count === 5;

  /* geometry */
  const nodes = citizens.map((_, i) => {
    const a = -90 + 72 * i;
    const [x, y] = polar(L.cx, L.cy, 1, a);
    return {
      a,
      x: L.cx + L.rx * (x - L.cx),
      y: L.cy + L.ry * (y - L.cy),
    };
  });

  const spokes = nodes.map((n) => {
    const [tx, ty] = polar(L.cx, L.cy, L.ringR + 5, n.a);
    const dx = tx - n.x;
    const dy = ty - n.y;
    const len = Math.hypot(dx, dy);
    const sx = n.x + (dx / len) * L.nodeR;
    const sy = n.y + (dy / len) * L.nodeR;
    return `M${sx.toFixed(1)} ${sy.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)}`;
  });

  const edges = nodes.map((n, i) => {
    const m = nodes[(i + 1) % 5];
    const dx = m.x - n.x;
    const dy = m.y - n.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    return `M${(n.x + ux * L.nodeR).toFixed(1)} ${(n.y + uy * L.nodeR).toFixed(1)} L${(
      m.x -
      ux * L.nodeR
    ).toFixed(1)} ${(m.y - uy * L.nodeR).toFixed(1)}`;
  });

  const iconSize = Math.round(L.nodeR * 0.62);
  const hubIcon = Math.round(L.hubR * 0.5);

  return (
    <section className="cmty-section" id="community">
      {/* BACKGROUND */}
      <div className="cmty-background">
        <div className="cmty-glow cmty-glow-one" />
        <div className="cmty-glow cmty-glow-two" />
        <div className="cmty-grid" />
        <div className="cmty-orb cmty-orb-one" />
        <div className="cmty-orb cmty-orb-two" />
      </div>

      <div className="cmty-container">
        {/* HEADER */}
        <div className="cmty-heading">
          <div className="cmty-eyebrow">
            <span />
            05 / COMMUNITY POWER
          </div>

          <h2 aria-label="Change doesn’t happen alone.">
            {HEADLINE.map((line, li) => (
              <span
                className={`cmty-line${li === 1 ? " is-accent" : ""}`}
                key={li}
                aria-hidden="true"
              >
                {line.map((word, wi) => (
                  <React.Fragment key={word}>
                    <motion.span
                      className="cmty-word"
                      initial={reduce ? false : { opacity: 0, y: 26, filter: "blur(10px)" }}
                      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: 0.85,
                        delay: (li * 2 + wi) * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {word}
                    </motion.span>{" "}
                  </React.Fragment>
                ))}
              </span>
            ))}
          </h2>

          <p>
            A single voice can report a problem. A community can make it impossible to
            ignore. CivicPulse transforms individual reports into collective civic
            participation.
          </p>
        </div>

        {/* NETWORK PANEL */}
        <div
          className="cmty-network"
          ref={panelRef}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHoverPaused(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setHoverPaused(false)}
          onFocusCapture={() => setFocusPaused(true)}
          onBlurCapture={() => setFocusPaused(false)}
        >
          <div className="network-top-label">
            <div>
              <Radio size={16} />
              <span>THE POWER OF CONNECTED CITIZENS</span>
            </div>

            <span className="network-live-indicator">
              <i />
              COMMUNITY NETWORK
            </span>
          </div>

          <div className="network-body">
            {/* COPY + CONTROLS */}
            <div className="network-copy">
              <div className="network-copy-icon">
                <MessageCircle size={22} />
              </div>

              <span className="network-copy-label">COLLECTIVE REPORTING</span>

              <h3>
                Five unique citizens.
                <br />
                One stronger complaint.
              </h3>

              <p>
                When five unique citizens report the same issue, CivicPulse can trigger
                the complaint generation process.
              </p>

              <p className="network-count">
                <b>{count}</b> of 5 unique citizens
              </p>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={count}
                  className="network-caption"
                  initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                  transition={{ duration: reduce ? 0 : 0.26 }}
                >
                  {CAPTIONS[count]}
                </motion.p>
              </AnimatePresence>

              <div className="network-controls">
                <button
                  type="button"
                  className="network-btn"
                  onClick={() => setCount((c) => (c >= 5 ? 0 : c + 1))}
                >
                  {complete ? <RotateCcw size={16} /> : <Plus size={17} />}
                  {complete ? "Replay" : "Add a voice"}
                </button>

                <button
                  type="button"
                  className="network-toggle"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={userPaused ? "Play the animation" : "Pause the animation"}
                >
                  {userPaused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              </div>

              <div className="network-reached-wrap">
                <AnimatePresence>
                  {complete && (
                    <motion.span
                      className="network-reached"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.5 }}
                    >
                      <CheckCircle2 size={16} />
                      THRESHOLD REACHED
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* SCENE */}
            <div className="network-stage" style={{ aspectRatio: `${L.W} / ${L.H}` }}>
              <AnimatePresence>
                {count >= 3 && (
                  <motion.div
                    className="network-floating-card"
                    initial={{ opacity: 0, x: reduce ? 0 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: reduce ? 0 : -10 }}
                    transition={{ duration: reduce ? 0 : 0.5 }}
                  >
                    <div className="floating-card-icon">
                      <CheckCircle2 size={17} />
                    </div>

                    <div>
                      <strong>Reports connected</strong>
                      <span>One shared civic case</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <svg
                className="network-svg"
                viewBox={`0 0 ${L.W} ${L.H}`}
                role="img"
                aria-label={`${count} of 5 unique citizens have reported the issue. ${CAPTIONS[count]}`}
              >
                {/* orbit guide */}
                <ellipse cx={L.cx} cy={L.cy} rx={L.rx} ry={L.ry} className="cm-orbit" />

                {/* network between citizens */}
                {edges.map((d, i) => {
                  const on = i < 4 ? count >= i + 2 : count >= 5;
                  return (
                    <g key={`edge-${i}`}>
                      <path d={d} className="cm-edge-ghost" />
                      <path
                        d={d}
                        pathLength={1}
                        className="cm-edge"
                        style={{ strokeDashoffset: on ? 0 : 1, opacity: on ? 1 : 0 }}
                      />
                    </g>
                  );
                })}

                {/* voices travelling to the hub */}
                {spokes.map((d, i) => (
                  <g key={`spoke-${i}`}>
                    <path d={d} className="cm-spoke-ghost" />
                    <path
                      d={d}
                      pathLength={1}
                      className="cm-spoke"
                      style={{ strokeDashoffset: i < count ? 0 : 1, opacity: i < count ? 1 : 0 }}
                    />
                  </g>
                ))}

                {count > 0 && !reduce && (
                  <circle key={`packet-${count}`} r="4" className="cm-packet">
                    <animateMotion
                      dur="0.9s"
                      repeatCount="1"
                      fill="freeze"
                      path={spokes[count - 1]}
                    />
                    <animate
                      attributeName="opacity"
                      values="1;1;0"
                      keyTimes="0;0.8;1"
                      dur="0.9s"
                      fill="freeze"
                    />
                  </circle>
                )}

                {/* the five-part ring */}
                <g className={`cm-ring${complete ? " is-complete" : ""}`}>
                  {nodes.map((n, i) => (
                    <g key={`arc-${i}`}>
                      <path
                        d={arcPath(L.cx, L.cy, L.ringR, n.a - 32, n.a + 32)}
                        className="cm-arc-base"
                      />
                      <path
                        d={arcPath(L.cx, L.cy, L.ringR, n.a - 32, n.a + 32)}
                        pathLength={1}
                        className="cm-arc"
                        style={{ strokeDashoffset: i < count ? 0 : 1, opacity: i < count ? 1 : 0 }}
                      />
                    </g>
                  ))}
                </g>

                {/* shockwave when the threshold is reached */}
                {complete && !reduce && (
                  <g>
                    {[0, 0.25, 0.5].map((delay) => (
                      <circle
                        key={delay}
                        cx={L.cx}
                        cy={L.cy}
                        r={L.ringR}
                        className="cm-wave"
                        style={{ animationDelay: `${delay}s` }}
                      />
                    ))}
                  </g>
                )}

                {/* central hub */}
                <circle
                  cx={L.cx}
                  cy={L.cy}
                  r={L.hubR}
                  className={`cm-hub${complete ? " is-done" : ""}`}
                  style={{ "--lit": count / 5 }}
                />
                <Users
                  x={L.cx - hubIcon / 2}
                  y={L.cy - L.hubR * 0.62}
                  size={hubIcon}
                  className={`cm-hub-icon${complete ? " is-done" : ""}`}
                />
                <text
                  x={L.cx}
                  y={L.cy + L.hubR * 0.42}
                  textAnchor="middle"
                  className={`cm-hub-count${complete ? " is-done" : ""}`}
                >
                  {count}/5
                </text>

                <text x={L.cx} y={L.cy + L.ringR + 24} textAnchor="middle" className="cm-hub-name">
                  CivicPulse
                </text>
                <text x={L.cx} y={L.cy + L.ringR + 38} textAnchor="middle" className="cm-hub-sub">
                  {complete ? "COMPLAINT TRIGGERED" : "CONNECTED COMMUNITY"}
                </text>

                {/* citizens */}
                {nodes.map((n, i) => {
                  const on = i < count;
                  return (
                    <g
                      key={citizens[i].id}
                      transform={`translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`}
                    >
                      <title>{citizens[i].name}</title>

                      {on && i === count - 1 && !reduce && (
                        <circle key={`join-${count}`} r={L.nodeR} className="cm-join" />
                      )}

                      <g className="cm-float" style={{ animationDelay: `${i * 0.7}s` }}>
                        <circle r={L.nodeR} className={`cm-node-bg${on ? " is-on" : ""}`} />
                        <UserRound
                          x={-iconSize / 2}
                          y={-iconSize - 1}
                          size={iconSize}
                          className={`cm-node-icon${on ? " is-on" : ""}`}
                        />
                        <text
                          y={iconSize * 0.95}
                          textAnchor="middle"
                          className={`cm-node-text${on ? " is-on" : ""}`}
                        >
                          {citizens[i].initials}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* NETWORK FOOTER */}
          <div className="network-footer">
            <div className="network-footer-icon">
              <HeartHandshake size={19} />
            </div>

            <p>
              Different voices. Shared concerns.
              <strong> One stronger community.</strong>
            </p>

            <Sparkles size={19} className="network-sparkle" />
          </div>
        </div>

        {/* WHAT EACH VOICE UNLOCKS */}
        <div className="cmty-unlocks">
          {communityFeatures.map((feature) => {
            const Icon = feature.icon;
            const on = count >= feature.unlock;

            return (
              <button
                type="button"
                key={feature.label}
                className={`cmty-unlock${on ? " is-on" : ""}`}
                onClick={() => setCount(feature.unlock)}
              >
                <span className="unlock-bar" aria-hidden="true" />

                <span className="unlock-top">
                  <span className="unlock-icon">
                    <Icon size={22} />
                  </span>

                  <span className="unlock-tag">
                    {on
                      ? "Unlocked"
                      : `Unlocks at ${feature.unlock} ${feature.unlock === 1 ? "voice" : "voices"}`}
                  </span>
                </span>

                <span className="unlock-label">{feature.label}</span>
                <strong className="unlock-title">{feature.title}</strong>
                <span className="unlock-desc">{feature.description}</span>
              </button>
            );
          })}
        </div>

        {/* BOTTOM MESSAGE */}
        <div className="cmty-bottom">
          <div className="cmty-bottom-head">
            <div className="cmty-bottom-icon">
              <HandHeart size={25} />
            </div>

            <span>THE POWER BELONGS TO THE PEOPLE</span>
          </div>

          <h3>
            {["Your neighbourhood.", "Your voice.", "Your impact."].map((text, i) => (
              <motion.span
                key={text}
                className={`bottom-line bottom-line-${i + 1}`}
                initial={reduce ? false : { opacity: 0, x: -28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.75, delay: i * 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {text}
                {i === 2 && (
                  <>
                    <ArrowUpRight className="cmty-bottom-arrow" aria-hidden="true" />
                    <motion.i
                      className="bottom-underline"
                      initial={reduce ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </>
                )}
              </motion.span>
            ))}
          </h3>
        </div>
      </div>
    </section>
  );
};

export default Community;