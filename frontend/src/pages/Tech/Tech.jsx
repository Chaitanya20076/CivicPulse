import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Activity, ArrowDownRight, ArrowUpRight, BrainCircuit, CheckCircle2,Cloud, Code2,
  Database, Globe2, Mail, MapPinned, Radar, Satellite, Search,
  ShieldCheck, Sparkles, Workflow, Zap, Camera, Server, Layers3
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import "./Tech.css";

/*
 * CivicPulse technology showcase.
 * Logos are loaded from Simple Icons CDN using official brand slugs.
 * For brands without a reliable Simple Icons mark, use a Lucide icon tile.
 */
const technologyGroups = [
  {
    id: "frontend", number: "01", title: "Frontend & user experience",
    description: "The interface citizens use to submit reports, review evidence and follow the progress of civic complaints.",
    accent: "cyan",
    items: [
      { name: "React.js", role: "UI library", logo: "https://cdn.simpleicons.org/react/61DAFB" },
      { name: "Vite", role: "Frontend build tool", logo: "https://cdn.simpleicons.org/vite/646CFF" },
      { name: "JavaScript", role: "Application language", logo: "https://cdn.simpleicons.org/javascript/F7DF1E" },
      { name: "CSS3", role: "Styling & responsive layouts", logo: "https://cdn.simpleicons.org/css3/1572B6" },
      { name: "Framer Motion", role: "UI animation", logo: "https://cdn.simpleicons.org/framer/0055FF" },
      { name: "Lucide React", role: "Interface icon library", logo: "https://cdn.simpleicons.org/lucide/F56565" },
    ],
  },
  {
    id: "backend", number: "02", title: "Backend & APIs",
    description: "The server-side layer that coordinates authentication, evidence processing, AI services, geospatial checks and email delivery.",
    accent: "green",
    items: [
      { name: "Node.js", role: "JavaScript runtime", logo: "https://cdn.simpleicons.org/nodedotjs/5FA04E" },
      { name: "Express.js", role: "REST API framework", logo: "https://cdn.simpleicons.org/express/777777" },
      { name: "Axios", role: "HTTP client", logo: "https://cdn.simpleicons.org/axios/5A29E4" },
      { name: "Multer", role: "Multipart file uploads", icon: Server },
      { name: "Sharp", role: "Image processing", logo: "https://cdn.simpleicons.org/sharp/99CC00" },
    ],
  },
  {
    id: "identity", number: "03", title: "Authentication & database",
    description: "Secure identity, trusted server access and real-time complaint records power the citizen dashboard and tracking experience.",
    accent: "yellow",
    items: [
      { name: "Firebase", role: "Authentication platform", logo: "https://cdn.simpleicons.org/firebase/FFCA28" },
      { name: "Cloud Firestore", role: "Realtime NoSQL database", logo: "https://cdn.simpleicons.org/googlecloud/4285F4" },
      { name: "Firebase Admin SDK", role: "Privileged backend access", logo: "https://cdn.simpleicons.org/firebase/FFCA28" },
    ],
  },
  {
    id: "ai", number: "04", title: "AI & web intelligence",
    description: "AI assists with understanding submitted evidence and preparing complaint content. Web research helps discover relevant public authorities.",
    accent: "violet",
    items: [
      { name: "Sarvam AI", role: "AI language & vision services", icon: BrainCircuit, custom: "S" },
      { name: "Tavily", role: "Web search & source discovery", icon: Search, custom: "T" },
    ],
  },
  {
    id: "geo", number: "05", title: "Geospatial & satellite intelligence",
    description: "Location services ground each report in a real place. Earth-observation imagery can help flag potential changes over time.",
    accent: "blue",
    items: [
      { name: "OpenStreetMap", role: "Open map data", logo: "https://cdn.simpleicons.org/openstreetmap/7EBC6F" },
      { name: "Nominatim", role: "Reverse geocoding", logo: "https://cdn.simpleicons.org/openstreetmap/7EBC6F" },
      { name: "Copernicus Sentinel-2", role: "Earth-observation imagery", logo: "https://cdn.simpleicons.org/copernicus/003399" },
      { name: "Microsoft Planetary Computer", role: "Satellite data catalogue", logo: "https://cdn.simpleicons.org/microsoft/737373" },
      { name: "STAC API", role: "Geospatial data discovery", icon: Globe2 },
    ],
  },
  {
    id: "communication", number: "06", title: "Storage & communication",
    description: "Evidence images are hosted securely, email OTP supports verification and complaint emails are sent only after citizen confirmation.",
    accent: "orange",
    items: [
      { name: "ImageKit", role: "Image hosting & delivery", logo: "https://cdn.simpleicons.org/imagekit/00A8E8" },
      { name: "Brevo", role: "Email OTP delivery", logo: "https://cdn.simpleicons.org/brevo/0B996E" },
      { name: "Nodemailer", role: "Transactional email service", icon: Mail },
      { name: "Gmail SMTP", role: "Outgoing email transport", logo: "https://cdn.simpleicons.org/gmail/EA4335" },
    ],
  },
  {
    id: "deployment", number: "07", title: "Deployment & developer tools",
    description: "The development workflow uses source control, package management and cloud hosting to build and deliver CivicPulse.",
    accent: "slate",
    items: [
      { name: "Render", role: "Cloud application hosting", logo: "https://cdn.simpleicons.org/render/46E3B7" },
      { name: "GitHub", role: "Source control & collaboration", logo: "https://cdn.simpleicons.org/github/181717" },
      { name: "Visual Studio Code", role: "Development environment", logo: "https://cdn.simpleicons.org/visualstudiocode/007ACC" },
      { name: "npm", role: "Package manager", logo: "https://cdn.simpleicons.org/npm/CB3837" },
    ],
  },
];

const pipeline = [
  { icon: Camera, title: "Citizen report", detail: "Issue description, GPS location and photo evidence", tech: "React · Firebase · ImageKit" },
  { icon: ShieldCheck, title: "Evidence validation", detail: "Location, image and complaint context checks", tech: "Node.js · Sarvam AI · Sharp" },
  { icon: BrainCircuit, title: "AI understanding", detail: "Assess evidence and structure complaint information", tech: "Sarvam AI" },
  { icon: Search, title: "Authority discovery", detail: "Research relevant public departments and sources", tech: "Tavily · Nominatim" },
  { icon: Mail, title: "Citizen-approved email", detail: "Review first, then confirm official email delivery", tech: "Nodemailer · Gmail SMTP" },
  { icon: Satellite, title: "Follow-up & tracking", detail: "Live status and possible satellite-observed change", tech: "Firestore · Sentinel-2 · STAC" },
];

function LogoTile({ item, index }) {
  const Icon = item.icon || Layers3;
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <motion.article
      className={`cpt-tech-row ${index % 2 === 1 ? "is-reversed" : ""}`}
      initial={{ opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      <div className="cpt-tech-logo-stage">
        <div className="cpt-tech-logo-halo" />
        <div className={`cpt-tech-logo ${item.custom ? "has-custom-mark" : ""}`}>
          {item.logo && !imageFailed ? (
            <img
              src={item.logo}
              alt={`${item.name} logo`}
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : item.custom ? (
            <span>{item.custom}</span>
          ) : (
            <Icon size={76} strokeWidth={1.5} />
          )}
        </div>
        <span className="cpt-tech-logo-index">{String(index + 1).padStart(2, "0")}</span>
      </div>

      <div className="cpt-tech-copy">
        <div className="cpt-eyebrow"><span /> TECHNOLOGY / {item.name.toUpperCase()}</div>
        <h3>{item.name}</h3>
        <p>{item.role}</p>
        <div className="cpt-tech-meta">
          <span><CheckCircle2 size={14} /> PART OF CIVICPULSE</span>
          <ArrowUpRight size={17} />
        </div>
      </div>
    </motion.article>
  );
}

export default function Tech() {
  const { theme } = useTheme();
  return (
    <main className="cpt-page" data-theme={theme === "dark" ? "dark" : "light"}>
      <div className="cpt-background" aria-hidden="true"><span /><span /><i /></div>

      <section className="cpt-hero">
        <div className="cpt-hero-content">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}>
            <div className="cpt-eyebrow"><span /> THE TECHNOLOGY BEHIND CIVICPULSE</div>
            <h1>Technology that<br /><em>moves accountability forward.</em></h1>
            <p>
              A connected ecosystem of modern web technologies, AI services,
              geospatial intelligence and cloud infrastructure — working together
              to make civic reporting more transparent and actionable.
            </p>
            <div className="cpt-hero-buttons">
              <a href="#technology-directory" className="cpt-primary-button">Explore the stack <ArrowDownRight size={17} /></a>
              <a href="#architecture" className="cpt-secondary-button">View architecture <Workflow size={17} /></a>
            </div>
            <div className="cpt-hero-metrics">
              <div><strong>07</strong><span>Technology domains</span></div>
              <div><strong>25+</strong><span>Tools & services</span></div>
              <div><strong>06</strong><span>Connected workflow stages</span></div>
            </div>
          </motion.div>
        </div>

        <motion.div className="cpt-hero-visual" initial={{ opacity: 0, scale: .88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .85, delay: .12 }}>
          <div className="cpt-visual-orbit orbit-a" /><div className="cpt-visual-orbit orbit-b" /><div className="cpt-visual-orbit orbit-c" />
          <div className="cpt-visual-core"><Activity size={43} /><b>CIVICPULSE</b><small>CIVIC INTELLIGENCE PLATFORM</small></div>
          <div className="cpt-float-card float-ai"><BrainCircuit /><span>AI INTELLIGENCE</span></div>
          <div className="cpt-float-card float-geo"><MapPinned /><span>GEOLOCATION</span></div>
          <div className="cpt-float-card float-sat"><Satellite /><span>EARTH OBSERVATION</span></div>
          <div className="cpt-float-card float-data"><Database /><span>LIVE DATA</span></div>
          <div className="cpt-visual-caption"><Zap size={13} /> CONNECTED TECHNOLOGY ECOSYSTEM</div>
        </motion.div>
      </section>

      <section className="cpt-directory" id="technology-directory">
        <header className="cpt-section-heading">
          <div className="cpt-eyebrow"><span /> 01 / TECHNOLOGY DIRECTORY</div>
          <h2>The complete <em>technology stack.</em></h2>
          <p>Every technology used in CivicPulse, grouped by the role it plays in the platform. Explore the logos, names and responsibilities below.</p>
        </header>

        <div className="cpt-tech-showcase">
          {technologyGroups.map((group) => (
            <section className={`cpt-tech-domain cpt-${group.accent}`} key={group.id}>
              <motion.header
                className="cpt-tech-domain-heading"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55 }}
              >
                <span>{group.number} / TECHNOLOGY DOMAIN</span>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
              </motion.header>
              <div className="cpt-tech-list">
                {group.items.map((item, itemIndex) => (
                  <LogoTile
                    key={item.name}
                    item={item}
                    index={technologyGroups
                      .slice(0, technologyGroups.findIndex((entry) => entry.id === group.id))
                      .reduce((total, entry) => total + entry.items.length, 0) + itemIndex}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="cpt-ai-band">
        <div className="cpt-ai-copy">
          <div className="cpt-eyebrow"><span /> 02 / INTELLIGENCE LAYER</div>
          <h2>AI that assists.<br /><em>People stay in control.</em></h2>
          <p>Sarvam AI helps interpret evidence and prepare structured complaint content. Tavily helps discover relevant public authorities and supporting sources. These services assist the workflow — they do not independently decide whether an issue is resolved.</p>
        </div>
        <div className="cpt-ai-cards">
          <article><div className="cpt-ai-symbol sarvam-symbol"><BrainCircuit size={27}/></div><small>AI SERVICE / 01</small><h3>Sarvam AI</h3><p>Vision and language capabilities for evidence assessment and complaint drafting.</p><span>AI ANALYSIS</span></article>
          <article><div className="cpt-ai-symbol tavily-symbol"><Search size={27}/></div><small>WEB SERVICE / 02</small><h3>Tavily</h3><p>Web research to identify relevant departments, authorities and information sources.</p><span>WEB RESEARCH</span></article>
        </div>
      </section>

      <section className="cpt-geo-section">
        <div className="cpt-geo-copy">
          <div className="cpt-eyebrow"><span /> 03 / GEOSPATIAL INTELLIGENCE</div>
          <h2>Grounded in location.<br /><em>Connected to the real world.</em></h2>
          <p>GPS validation and reverse geocoding help locate a reported issue. Sentinel-2 observations can be compared across dates to flag possible visual change around a complaint location.</p>
          <div className="cpt-geo-points">
            <div><CheckCircle2/> GPS coordinate validation</div>
            <div><CheckCircle2/> OCR-based geotag checks</div>
            <div><CheckCircle2/> Scene Classification Layer masking</div>
            <div><CheckCircle2/> RGB pixel and temporal comparison</div>
          </div>
          <div className="cpt-human-note"><ShieldCheck size={18}/> Satellite observations can prompt a follow-up. Resolution is confirmed by the citizen.</div>
        </div>
        <div className="cpt-earth-panel">
          <div className="cpt-earth-panel-top"><span><Globe2 size={15}/> EARTH OBSERVATION PIPELINE</span><b>CONCEPT VISUAL</b></div>
          <div className="cpt-earth-art"><div className="cpt-earth-lines"/><div className="cpt-earth-continent continent-one"/><div className="cpt-earth-continent continent-two"/><div className="cpt-earth-scan"/><div className="cpt-earth-marker"><MapPinned/></div></div>
          <div className="cpt-earth-sources"><div><small>IMAGERY</small><b>Sentinel-2</b></div><div><small>CATALOGUE</small><b>Planetary Computer</b></div><div><small>DISCOVERY</small><b>STAC API</b></div></div>
          <p>Illustrative visualization — not a live satellite feed.</p>
        </div>
      </section>

      <section className="cpt-architecture" id="architecture">
        <header className="cpt-section-heading">
          <div className="cpt-eyebrow"><span /> 04 / HOW IT ALL CONNECTS</div>
          <h2>From a citizen report to <em>real-world follow-up.</em></h2>
          <p>A connected workflow, with clear human approval points at the moments that matter.</p>
        </header>
        <div className="cpt-pipeline">
          {pipeline.map((step, index) => {
            const Icon = step.icon;
            return <motion.article key={step.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .45, delay: index * .06 }}>
              <div className="cpt-pipeline-top"><b>{String(index + 1).padStart(2, "0")}</b><Icon size={22}/></div>
              <h3>{step.title}</h3><p>{step.detail}</p><div className="cpt-pipeline-tech">{step.tech}</div>
            </motion.article>;
          })}
        </div>
      </section>

      <section className="cpt-cta">
        <div className="cpt-cta-glow"/>
        <div className="cpt-eyebrow"><span/> TECHNOLOGY WITH A PURPOSE</div>
        <h2>Not technology for technology's sake.<br/><em>Technology for civic impact.</em></h2>
        <p>CivicPulse combines intelligence, evidence and transparency to make the civic reporting journey more accountable.</p>
        <Link to="/login" className="cpt-primary-button">Experience CivicPulse <ArrowUpRight size={17}/></Link>
      </section>
    </main>
  );
}
