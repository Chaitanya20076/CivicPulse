import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import "./Login.css";

/* ------------------------------------------------------------------ */
/*  FIREBASE + BREVO AUTH SERVICE                                      */
/* ------------------------------------------------------------------ */
import { auth } from "../services/firebase";
import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signInWithCustomToken,
} from "firebase/auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const POST_AUTH_ROUTE = "/dashboard";

async function authRequest(path, payload) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed. Please try again.");
  return data;
}

const authService = {
  async login(email, password) {
    return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  },
  async googleSignIn() {
    return signInWithPopup(auth, new GoogleAuthProvider());
  },
  async sendResetEmail(email) {
    return sendPasswordResetEmail(auth, email.trim().toLowerCase());
  },
  async sendOtp(email) {
    return authRequest("/api/auth/send-otp", { email: email.trim().toLowerCase() });
  },
  async verifyOtpAndCreate(email, password, code) {
    const data = await authRequest("/api/auth/verify-otp", {
      email: email.trim().toLowerCase(),
      password,
      code,
    });
    if (!data.customToken) throw new Error("Account was created, but sign-in could not be completed. Please sign in.");
    return signInWithCustomToken(auth, data.customToken);
  },
};

/* ------------------------------------------------------------------ */
/*  Icons                                                               */
/* ------------------------------------------------------------------ */
const Ico = {
  mail: (<svg className="lg-ico" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3.5" /><path d="m4.5 7.5 7.5 5.5 7.5-5.5" /></svg>),
  lock: (<svg className="lg-ico" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="3" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>),
  eye: (<svg className="lg-ico" viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></svg>),
  eyeOff: (<svg className="lg-ico" viewBox="0 0 24 24"><path d="M3 3l18 18" /><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3.2 3.9M6.6 6.9A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.4 0 2.7-.4 3.9-.9" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>),
  back: (<svg className="lg-ico" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>),
  check: (<svg className="lg-ico" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>),
  shield: (<svg className="lg-ico" viewBox="0 0 24 24"><path d="M12 3 5 6v5.5c0 4.4 2.9 8 7 9.5 4.1-1.5 7-5.1 7-9.5V6l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>),
  alert: (<svg className="lg-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16v.01" /></svg>),
  replay: (<svg className="lg-ico" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4" /></svg>),
};

const GoogleG = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5Z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5Z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1Z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48Z" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  INTRO helpers                                                       */
/* ------------------------------------------------------------------ */
const SCENES = [
  { id: "problem", ms: 3600 },
  { id: "voices", ms: 3900 },
  { id: "engine", ms: 4000 },
  { id: "action", ms: 4300 },
  { id: "brand", ms: 4200 },
];
const TOTAL_MS = SCENES.reduce((a, s) => a + s.ms, 0); // 20 seconds

const sceneMotion = {
  initial: { opacity: 0, y: 40, filter: "blur(16px)", scale: 0.97 },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", scale: 1 },
  exit: { opacity: 0, y: -40, filter: "blur(16px)", scale: 1.03 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

/* words slide up out of a mask */
const Words = ({ text, delay = 0 }) => (
  <span className="lg-words">
    {text.split(" ").map((w, i) => (
      <span className="lg-word-mask" key={i}>
        <motion.span
          className="lg-word"
          initial={{ y: "115%", rotate: 5 }}
          animate={{ y: "0%", rotate: 0 }}
          transition={{ duration: 0.8, delay: delay + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
        >
          {w}&nbsp;
        </motion.span>
      </span>
    ))}
  </span>
);

/* text that decodes from random characters */
const Scramble = ({ text, delay = 0, className = "" }) => {
  const [out, setOut] = useState("");
  useEffect(() => {
    const chars = "abcdefghijklmnopqrstuvwxyz#%&*";
    const start = performance.now() + delay * 1000;
    let raf;
    const tick = (now) => {
      if (now < start) { raf = requestAnimationFrame(tick); return; }
      const p = Math.min(1, (now - start) / 1100);
      const reveal = Math.floor(p * text.length);
      setOut(text.split("").map((c, i) => (c === " " || i < reveal ? c : chars[Math.floor(Math.random() * chars.length)])).join(""));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay]);
  return <span className={`lg-scramble ${className}`} aria-label={text}>{out || "\u00a0"}</span>;
};

/* typewriter with caret */
const Typed = ({ text, delay = 0, speed = 28, className = "" }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    let iv;
    const t = setTimeout(() => {
      iv = setInterval(() => setN((v) => { if (v >= text.length) { clearInterval(iv); return v; } return v + 1; }), speed);
    }, delay * 1000);
    return () => { clearTimeout(t); clearInterval(iv); };
  }, [text, delay, speed]);
  return <span className={className}>{text.slice(0, n)}<i className="lg-caret" /></span>;
};

const Burst = () => (
  <div className="lg-burst" aria-hidden="true">
    {Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2;
      const r = i % 2 ? 150 : 105;
      return (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: 0.2 }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      );
    })}
  </div>
);

const Particles = () => {
  const dots = useMemo(() => Array.from({ length: 30 }, (_, i) => ({
    x: (i * 37 + 11) % 100, s: 2 + (i % 4), d: 9 + ((i * 7) % 11), dl: -((i * 13) % 17),
  })), []);
  return (
    <div className="lg-particles" aria-hidden="true">
      {dots.map((d, i) => (
        <span key={i} style={{ left: `${d.x}%`, width: d.s, height: d.s, animationDuration: `${d.d}s`, animationDelay: `${d.dl}s` }} />
      ))}
    </div>
  );
};

const MARQ = "Potholes / Garbage / Drainage / Streetlights / Footpaths / Water leaks / Public spaces / ";

/* ------------------------------------------------------------------ */
/*  INTRO scenes                                                        */
/* ------------------------------------------------------------------ */
const PINS = [
  { x: 11, y: 24, l: "Pothole" },
  { x: 82, y: 18, l: "Garbage dump" },
  { x: 18, y: 72, l: "Overflowing drain" },
  { x: 78, y: 70, l: "Dead streetlight" },
  { x: 50, y: 88, l: "Broken footpath" },
  { x: 90, y: 44, l: "Water leakage" },
  { x: 6, y: 48, l: "Damaged road" },
];

const SceneProblem = () => (
  <motion.div className="lg-scene" {...sceneMotion}>
    <div className="lg-pin-field" aria-hidden="true">
      {PINS.map((p, i) => (
        <div className="lg-pin" key={p.l} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <motion.div
            className="lg-pin-in"
            initial={{ y: -80, opacity: 0, scale: 0.4 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 13, delay: 0.35 + i * 0.26 }}
          >
            <span className="lg-pin-dot"><i /><i /></span>
            <span className="lg-pin-chip">{p.l}</span>
          </motion.div>
        </div>
      ))}
    </div>
    <div className="lg-copy">
      <motion.span className="lg-chip" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
        Look around your street
      </motion.span>
      <h2>
        <Words text="Every city has" delay={0.3} />
        <br />
        <span className="lg-serif lg-glitch"><Words text="problems." delay={0.75} /></span>
      </h2>
      <p><Scramble text="Everyone sees them. Few know where to report them." delay={1.5} /></p>
    </div>
  </motion.div>
);

const NODES = [
  { x: 70, y: 50 }, { x: 530, y: 55 }, { x: 45, y: 235 }, { x: 555, y: 240 }, { x: 300, y: 22 },
];
const nodePath = (n) => `M${n.x} ${n.y} Q ${(n.x + 300) / 2} ${(n.y + 150) / 2 + 30} 300 150`;

const SceneVoices = () => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timers = NODES.map((_, i) => setTimeout(() => setCount(i + 1), 900 + i * 450));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <motion.div className="lg-scene" {...sceneMotion}>
      <div className="lg-copy">
        <h2>
          <span className="lg-stroke lg-fill"><Words text="Five voices." /></span>
          <br />
          <span className="lg-serif lg-accent"><Words text="One issue." delay={0.55} /></span>
        </h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
          When five different citizens report the same problem, it becomes a collective complaint.
        </motion.p>
      </div>

      <div className="lg-voices-wrap">
        <svg className="lg-voices" viewBox="0 0 600 270" aria-hidden="true">
          {NODES.map((n, i) => (
            <motion.path
              key={`l${i}`} d={nodePath(n)} className="lg-voice-line"
              initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.7 + i * 0.45, ease: "easeInOut" }}
            />
          ))}
          {NODES.map((n, i) => (
            <circle key={`p${i}`} r="4" className="lg-pulse-dot" style={{ animationDelay: `${1.5 + i * 0.45}s` }}>
              <animateMotion dur="1.5s" begin={`${1.5 + i * 0.45}s`} repeatCount="indefinite" path={nodePath(n)} />
            </circle>
          ))}
          {NODES.map((n, i) => (
            <motion.g
              key={`n${i}`}
              initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
              transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.5 + i * 0.45 }}
            >
              <circle cx={n.x} cy={n.y} r="22" className="lg-node" />
              <circle cx={n.x} cy={n.y - 4} r="5.5" className="lg-node-ic" />
              <path d={`M${n.x - 9} ${n.y + 11} a9 7 0 0 1 18 0`} className="lg-node-ic" />
            </motion.g>
          ))}
          <circle cx="300" cy="150" r="30" className={`lg-core-ring ${count === 5 ? "on" : ""}`} />
          <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformOrigin: "300px 150px" }} transition={{ type: "spring", delay: 0.3 }}>
            <circle cx="300" cy="150" r="30" className="lg-core" />
            <path d="M300 138a9 9 0 0 1 9 9c0 7-9 16-9 16s-9-9-9-16a9 9 0 0 1 9-9Z" className="lg-core-pin" />
            <circle cx="300" cy="147" r="3" className="lg-core-hole" />
          </motion.g>
        </svg>
        {count === 5 && <Burst />}
      </div>

      <div className="lg-counter">
        <span className="lg-roll">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.b
              key={count} className="lg-counter-num"
              initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.3 }}
            >{count}</motion.b>
          </AnimatePresence>
        </span>
        <span>of 5 unique citizens</span>
        <AnimatePresence>
          {count === 5 && (
            <motion.span className="lg-counter-ok" initial={{ opacity: 0, scale: 0.5, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}>
              Complaint unlocked
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const STEPS = [
  { t: "Report", d: "Photo, place, description", tag: "" },
  { t: "AI understands", d: "Category and severity", tag: "Sarvam AI" },
  { t: "Reports grouped", d: "Unique citizens counted", tag: "" },
  { t: "Authority found", d: "Official channels", tag: "Tavily" },
  { t: "Complaint drafted", d: "Formal, with evidence", tag: "Sarvam AI" },
];

const SceneEngine = () => (
  <motion.div className="lg-scene" {...sceneMotion}>
    <div className="lg-copy">
      <h2>
        <Words text="AI does the" />
        <br />
        <span className="lg-serif lg-accent"><Words text="paperwork." delay={0.4} /></span>
      </h2>
    </div>
    <div className="lg-steps">
      <span className="lg-scan" aria-hidden="true" />
      {STEPS.map((s, i) => (
        <div className="lg-step-wrap" key={s.t}>
          {i > 0 && (<span className="lg-conn"><span className="lg-conn-fill" style={{ animationDelay: `${0.5 + i * 0.6}s` }} /></span>)}
          <div className="lg-step" style={{ animationDelay: `${0.4 + i * 0.6}s` }}>
            <span className="lg-step-ic" style={{ animationDelay: `${0.8 + i * 0.6}s` }}>{Ico.check}</span>
            <strong>{s.t}</strong>
            <span>{s.d}</span>
            {s.tag && <em>{s.tag}</em>}
          </div>
        </div>
      ))}
    </div>
    <motion.div className="lg-term" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
      <span className="lg-term-dot" />
      <Typed text="category: road_infrastructure   severity: high   citizens: 5" delay={1.3} speed={26} />
    </motion.div>
  </motion.div>
);

const DOC_LINES = [
  "Subject: Dangerous pothole, 12th Main Road",
  "Reported by 5 unique citizens",
  "Evidence: 5 photographs and location",
  "Request: Repair and written response",
];
const TRACK = ["Submitted", "Acknowledged", "Action started", "Resolved", "Verified"];

const SceneAction = () => (
  <motion.div className="lg-scene" {...sceneMotion}>
    <div className="lg-copy">
      <h2>
        <span className="lg-serif"><Words text="Sent." /></span>
        <Words text="Tracked." delay={0.3} />
        <span className="lg-stroke"><Words text="Followed up." delay={0.6} /></span>
      </h2>
    </div>
    <div className="lg-action">
      <div className="lg-doc">
        <div className="lg-doc-head"><span /><span /><span /><b>Formal complaint</b></div>
        <div className="lg-doc-body">
          {DOC_LINES.map((l, i) => (
            <div className="lg-type" key={l} style={{ animationDelay: `${0.5 + i * 0.5}s` }}>{l}</div>
          ))}
          <div className="lg-skel"><i /><i /><i /></div>
        </div>
        <span className="lg-stamp">Sent</span>
      </div>
      <ul className="lg-track">
        {TRACK.map((t, i) => (
          <li key={t} style={{ animationDelay: `${1 + i * 0.4}s` }}>
            <span className="lg-track-dot">{Ico.check}</span>{t}
          </li>
        ))}
      </ul>
    </div>
  </motion.div>
);

const SceneBrand = () => (
  <motion.div className="lg-scene" {...sceneMotion}>
    <div className="lg-copy lg-brand">
      <div className="lg-logo">
        <span className="lg-ring r1" /><span className="lg-ring r2" /><span className="lg-ring r3" />
        <svg viewBox="0 0 80 80" className="lg-logo-mark">
          <defs>
            <linearGradient id="lgGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#16B8A6" /><stop offset="1" stopColor="#0C9F91" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="72" height="72" rx="22" fill="url(#lgGrad)" />
          <path className="lg-pulse-path" d="M14 42h13l6-16 10 30 7-22 4 8h12" />
        </svg>
      </div>
      <h1 className="lg-wordmark" aria-label="CivicPulse">
        {"CivicPulse".split("").map((c, i) => (
          <motion.span
            key={i}
            className={`lg-letter ${i >= 5 ? "p2" : ""}`}
            style={{ animationDelay: `${1.5 + i * 0.12}s` }}
            initial={{ y: 60, opacity: 0, filter: "blur(12px)", rotate: i % 2 ? 6 : -6 }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)", rotate: 0 }}
            transition={{ duration: 0.75, delay: 0.5 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
          >{c}</motion.span>
        ))}
      </h1>
      <motion.p className="lg-tagline lg-serif" initial={{ opacity: 0, y: 14, letterSpacing: "0.2em" }} animate={{ opacity: 1, y: 0, letterSpacing: "0em" }} transition={{ delay: 1.7, duration: 1 }}>
        Cities change when people are heard.
      </motion.p>
      <motion.span className="lg-enter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.8 }}>
        <Typed text="loading sign in..." delay={2.8} speed={45} />
      </motion.span>
    </div>
  </motion.div>
);

const Intro = ({ onDone }) => {
  const [scene, setScene] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      if (scene >= SCENES.length - 1) onDone();
      else setScene((s) => s + 1);
    }, SCENES[scene].ms);
    return () => clearTimeout(t);
  }, [scene, onDone]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" || e.key === "Enter") onDone(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      className="lg-intro"
      onMouseMove={onMove}
      initial={{ clipPath: "circle(150% at 50% 50%)" }}
      animate={{ clipPath: "circle(150% at 50% 50%)" }}
      exit={{ clipPath: "circle(0% at 50% 50%)" }}
      transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="lg-intro-bg" aria-hidden="true"><span className="b1" /><span className="b2" /><span className="b3" /></div>
      <div className="lg-spot" aria-hidden="true" />
      <div className="lg-marq" aria-hidden="true">
        <div className="lg-marq-row"><span>{MARQ.repeat(6)}</span></div>
        <div className="lg-marq-row rev"><span>{MARQ.repeat(6)}</span></div>
      </div>
      <Particles />

      <div className="lg-chrome-top">
        <span className="lg-mini-brand">CivicPulse</span>
        <button className="lg-skip" onClick={onDone} aria-label="Skip intro">Skip intro</button>
      </div>

      <AnimatePresence mode="wait">
        {scene === 0 && <SceneProblem key="s0" />}
        {scene === 1 && <SceneVoices key="s1" />}
        {scene === 2 && <SceneEngine key="s2" />}
        {scene === 3 && <SceneAction key="s3" />}
        {scene === 4 && <SceneBrand key="s4" />}
      </AnimatePresence>

      {scene > 0 && (
        <motion.div
          key={`c${scene}`} className="lg-curtain" aria-hidden="true"
          initial={{ x: "-101%" }} animate={{ x: ["-101%", "0%", "101%"] }}
          transition={{ duration: 1, times: [0, 0.5, 1], ease: "easeInOut" }}
        />
      )}

      <div className="lg-chrome-bottom">
        <div className="lg-dots">
          {SCENES.map((s, i) => (<span key={s.id} className={i === scene ? "on" : i < scene ? "done" : ""} />))}
        </div>
        <div className="lg-progress">
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: TOTAL_MS / 1000, ease: "linear" }} />
        </div>
      </div>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  AUTH                                                                */
/* ------------------------------------------------------------------ */
const Field = ({ id, label, type = "text", value, onChange, icon, right, autoComplete, invalid }) => (
  <div className={`lg-field ${invalid ? "invalid" : ""}`}>
    <span className="lg-field-ico">{icon}</span>
    <input id={id} type={type} value={value} onChange={onChange} placeholder=" " autoComplete={autoComplete} />
    <label htmlFor={id}>{label}</label>
    {right}
  </div>
);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const scorePw = (p) =>
  (p.length >= 8 ? 1 : 0) + (/[a-z]/.test(p) && /[A-Z]/.test(p) ? 1 : 0) + (/\d/.test(p) ? 1 : 0) + (/[^A-Za-z0-9]/.test(p) ? 1 : 0);
const PW_LABELS = ["Too short", "Weak", "Okay", "Good", "Strong"];

const viewMotion = {
  initial: { opacity: 0, x: 28, filter: "blur(6px)" },
  animate: { opacity: 1, x: 0, filter: "blur(0px)" },
  exit: { opacity: 0, x: -28, filter: "blur(6px)" },
  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
};

const AuthPanel = ({ mode }) => {
  const navigate = useNavigate();
  const [view, setView] = useState(mode); // login | signup | otp | forgot | sent | success
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bad, setBad] = useState("");
  const [resend, setResend] = useState(0);
  const shaker = useAnimationControls();
  const [successMsg, setSuccessMsg] = useState("");
  const refs = useRef([]);

  useEffect(() => { setView(mode); setError(""); setBad(""); }, [mode]);

  const go = (v) => { setError(""); setBad(""); setView(v); };
  const fail = (msg, field = "") => {
    setError(msg); setBad(field);
    shaker.start({ x: [0, -9, 9, -6, 6, 0], transition: { duration: 0.45 } });
  };

  useEffect(() => {
    if (resend <= 0) return;
    const t = setTimeout(() => setResend((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resend]);

  useEffect(() => {
    if (view !== "success") return;
    const t = setTimeout(() => navigate(POST_AUTH_ROUTE), 1900);
    return () => clearTimeout(t);
  }, [view, navigate]);

  useEffect(() => {
    if (view === "otp") setTimeout(() => refs.current[0]?.focus(), 450);
  }, [view]);

  const run = async (fn) => {
    setLoading(true); setError(""); setBad("");
    try { await fn(); } catch (e) { fail(e.message || "Something went wrong. Try again."); }
    finally { setLoading(false); }
  };

  const onLogin = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.", "email");
    if (!password) return fail("Enter your password.", "password");
    run(async () => { await authService.login(email, password); setSuccessMsg("Welcome back."); setView("success"); });
  };

  const onGoogle = () =>
    run(async () => { await authService.googleSignIn(); setSuccessMsg("Signed in with Google."); setView("success"); });

  const onSignup = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return fail("Enter a valid email address.", "email");
    if (password.length < 8) return fail("Use at least 8 characters for your password.", "password");
    if (scorePw(password) < 2) return fail("Make your password stronger: mix letters, numbers or symbols.", "password");
    if (password !== confirm) return fail("The two passwords don't match.", "confirm");
    run(async () => {
      await authService.sendOtp(email);
      setOtp(Array(6).fill(""));
      setResend(30);
      setView("otp");
    });
  };

  const onResend = () => {
    if (resend > 0) return;
    run(async () => { await authService.sendOtp(email); setResend(30); setOtp(Array(6).fill("")); refs.current[0]?.focus(); });
  };

  const fillOtp = (start, digits) => {
    const next = [...otp];
    digits.split("").forEach((d, k) => { if (start + k < 6) next[start + k] = d; });
    setOtp(next);
    refs.current[Math.min(start + digits.length, 5)]?.focus();
  };
  const onOtpChange = (i, v) => {
    const d = v.replace(/\D/g, "");
    if (!d) { const n = [...otp]; n[i] = ""; setOtp(n); return; }
    fillOtp(i, d.length > 1 ? d : d.slice(-1));
  };
  const onOtpKey = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };
  const onOtpPaste = (e) => {
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!d) return;
    e.preventDefault();
    fillOtp(0, d);
  };

  const onVerify = (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) return fail("Enter all 6 digits of the code.");
    run(async () => {
      await authService.verifyOtpAndCreate(email, password, code);
      setSuccessMsg("Your account is ready.");
      setView("success");
    });
  };

  const onForgot = (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return fail("Enter the email you signed up with.", "email");
    run(async () => { await authService.sendResetEmail(email); setView("sent"); });
  };

  const pwScore = scorePw(password);
  const masked = email.replace(/^(.{2}).*(@.*)$/, "$1•••$2");

  const eyeBtn = (
    <button type="button" className="lg-eye" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? "Hide password" : "Show password"}>
      {showPw ? Ico.eyeOff : Ico.eye}
    </button>
  );

  const errorBanner = (
    <AnimatePresence>
      {error && (
        <motion.div className="lg-error" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
          {Ico.alert}<span>{error}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <motion.div
      className="lg-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div animate={shaker}>
        <AnimatePresence mode="wait">
          <motion.div key={view} {...viewMotion}>
            {view === "login" && (
              <form onSubmit={onLogin} noValidate>
                <h2 className="lg-title">Welcome back</h2>
                <p className="lg-sub">Sign in to follow your reports and complaints.</p>
                <button type="button" className="lg-google" onClick={onGoogle} disabled={loading}><GoogleG />Continue with Google</button>
                <div className="lg-or"><span>or use your email</span></div>
                {errorBanner}
                <Field id="l-email" label="Email" type="email" icon={Ico.mail} value={email} autoComplete="email" invalid={bad === "email"} onChange={(e) => setEmail(e.target.value)} />
                <Field id="l-pw" label="Password" type={showPw ? "text" : "password"} icon={Ico.lock} value={password} autoComplete="current-password" invalid={bad === "password"} onChange={(e) => setPassword(e.target.value)} right={eyeBtn} />
                <div className="lg-row-end"><button type="button" className="lg-link" onClick={() => go("forgot")}>Forgot password?</button></div>
                <button className="lg-btn" disabled={loading}>{loading ? <span className="lg-spin" /> : "Sign in"}</button>
                <p className="lg-switch">New to CivicPulse?</p>
                <button type="button" className="lg-btn ghost" onClick={() => go("signup")}>Create account</button>
              </form>
            )}

            {view === "signup" && (
              <form onSubmit={onSignup} noValidate>
                <h2 className="lg-title">Create your account</h2>
                <p className="lg-sub">Your name stays private when you report. We verify your email first.</p>
                <button type="button" className="lg-google" onClick={onGoogle} disabled={loading}><GoogleG />Sign up with Google</button>
                <div className="lg-or"><span>or use your email</span></div>
                {errorBanner}
                <Field id="s-email" label="Email" type="email" icon={Ico.mail} value={email} autoComplete="email" invalid={bad === "email"} onChange={(e) => setEmail(e.target.value)} />
                <Field id="s-pw" label="Password" type={showPw ? "text" : "password"} icon={Ico.lock} value={password} autoComplete="new-password" invalid={bad === "password"} onChange={(e) => setPassword(e.target.value)} right={eyeBtn} />
                {password && (
                  <div className="lg-strength" data-s={pwScore}>
                    <div>{[0, 1, 2, 3].map((n) => (<i key={n} className={n < pwScore ? "on" : ""} />))}</div>
                    <span>{PW_LABELS[pwScore]}</span>
                  </div>
                )}
                <Field id="s-cf" label="Confirm password" type={showPw ? "text" : "password"} icon={Ico.lock} value={confirm} autoComplete="new-password" invalid={bad === "confirm"} onChange={(e) => setConfirm(e.target.value)} />
                <button className="lg-btn" disabled={loading}>{loading ? <span className="lg-spin" /> : "Send verification code"}</button>
                <p className="lg-switch">Already have an account?</p>
                <button type="button" className="lg-btn ghost" onClick={() => go("login")}>Sign in instead</button>
              </form>
            )}

            {view === "otp" && (
              <form onSubmit={onVerify} noValidate>
                <button type="button" className="lg-back" onClick={() => go("signup")}>{Ico.back}Change email</button>
                <div className="lg-otp-badge">{Ico.shield}</div>
                <h2 className="lg-title">Check your email</h2>
                <p className="lg-sub">We sent a 6-digit code to <b>{masked}</b>. It expires in 10 minutes.</p>
                {errorBanner}
                <div className="lg-otp" onPaste={onOtpPaste}>
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => (refs.current[i] = el)}
                      className={d ? "filled" : ""}
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      maxLength={6}
                      value={d}
                      aria-label={`Digit ${i + 1}`}
                      onChange={(e) => onOtpChange(i, e.target.value)}
                      onKeyDown={(e) => onOtpKey(i, e)}
                      onFocus={(e) => e.target.select()}
                    />
                  ))}
                </div>
                <p className="lg-demo">Enter the 6-digit code sent to your email.</p>
                <button className="lg-btn" disabled={loading || otp.join("").length < 6}>{loading ? <span className="lg-spin" /> : "Verify and create account"}</button>
                <p className="lg-switch">
                  Didn't get it?{" "}
                  <button type="button" className="lg-link" onClick={onResend} disabled={resend > 0 || loading}>
                    {resend > 0 ? `Resend in ${resend}s` : "Resend code"}
                  </button>
                </p>
              </form>
            )}

            {view === "forgot" && (
              <form onSubmit={onForgot} noValidate>
                <button type="button" className="lg-back" onClick={() => go("login")}>{Ico.back}Back to sign in</button>
                <h2 className="lg-title">Reset your password</h2>
                <p className="lg-sub">Enter your email and we'll send you a link to set a new password.</p>
                {errorBanner}
                <Field id="f-email" label="Email" type="email" icon={Ico.mail} value={email} autoComplete="email" invalid={bad === "email"} onChange={(e) => setEmail(e.target.value)} />
                <button className="lg-btn" disabled={loading}>{loading ? <span className="lg-spin" /> : "Send reset link"}</button>
              </form>
            )}

            {view === "sent" && (
              <div className="lg-center">
                <div className="lg-tick">{Ico.mail}</div>
                <h2 className="lg-title">Reset link sent</h2>
                <p className="lg-sub">If an account exists for <b>{email}</b>, a reset link is on its way. Check your spam folder too.</p>
                <button className="lg-btn" onClick={() => go("login")}>Back to sign in</button>
              </div>
            )}

            {view === "success" && (
              <div className="lg-center">
                <svg className="lg-big-tick" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" className="c" /><path d="m25 41 10 10 21-22" className="t" />
                </svg>
                <h2 className="lg-title">{successMsg}</h2>
                <p className="lg-sub">Taking you to CivicPulse…</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

const Showcase = ({ onReplay }) => (
  <motion.aside
    className="lg-showcase"
    initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
  >
    <div className="lg-show-glow" aria-hidden="true" />
    <svg className="lg-show-pulse" viewBox="0 0 400 80" aria-hidden="true"><path d="M0 40h90l22-30 34 62 26-44 18 12h210" /></svg>
    <div className="lg-show-copy">
      <h2>Cities change when people are heard.</h2>
      <p>Report a problem once. CivicPulse joins it with your neighbours' reports and takes it to the right authority.</p>
    </div>
    <ul className="lg-show-list">
      <li><b>5</b><span>unique citizens trigger a formal complaint</span></li>
      <li><b>AI</b><span>drafts it and finds the responsible office</span></li>
      <li><b>Live</b><span>status from sent to verified resolved</span></li>
    </ul>
    <button className="lg-replay" onClick={onReplay}>{Ico.replay}Replay intro</button>
  </motion.aside>
);

/* ------------------------------------------------------------------ */
/*  PAGE                                                                */
/*  <Login />                  -> intro, then sign in                   */
/*  <Login mode="signup" />    -> straight to create account            */
/* ------------------------------------------------------------------ */
const Login = ({ mode = "login" }) => {
  const { theme } = useTheme();
  const [showIntro, setShowIntro] = useState(mode === "login");
  const done = useCallback(() => setShowIntro(false), []);

  useEffect(() => {
    if (!showIntro) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [showIntro]);

  return (
    <div className="lg-root" data-lg-theme={theme === "dark" ? "dark" : "light"}>
      <AnimatePresence>{showIntro && <Intro key="intro" onDone={done} />}</AnimatePresence>
      {!showIntro && (
        <main className="lg-shell">
          <div className="lg-page-bg" aria-hidden="true" />
          <Showcase onReplay={() => setShowIntro(true)} />
          <section className="lg-side"><AuthPanel mode={mode} /></section>
        </main>
      )}
    </div>
  );
};

export default Login;