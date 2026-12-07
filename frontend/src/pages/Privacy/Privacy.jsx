import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  LockKeyhole,
  UserRound,
  MapPin,
  Camera,
  Bot,
  Database,
  Share2,
  Clock3,
  Cookie,
  Mail,
  Eye,
  FileText,
  CheckCircle2,
} from "lucide-react";
import "./Privacy.css";

const lastUpdated = "December 2026";

const sections = [
  {
    id: "overview",
    number: "01",
    title: "Our approach to privacy",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          CivicPulse is built to help people report local civic issues and
          support collective action. Privacy matters because reports can
          contain personal details, photographs, and information about the
          places where people live and work.
        </p>
        <p>
          This Privacy Policy explains the categories of information that may
          be handled when you use CivicPulse, why that information may be
          needed, and the choices and precautions available to you.
        </p>
      </>
    ),
  },
  {
    id: "information",
    number: "02",
    title: "Information we may collect",
    icon: Database,
    content: (
      <>
        <p>Depending on the features you use, CivicPulse may process the following categories of information:</p>
        <ul>
          <li><strong>Account information:</strong> details you provide when registering or signing in, such as your name, email address, and account identifiers.</li>
          <li><strong>Issue reports:</strong> descriptions, categories, timestamps, status updates, and other details you submit about a civic issue.</li>
          <li><strong>Photos and attachments:</strong> images or files you choose to upload as evidence for a report.</li>
          <li><strong>Location information:</strong> a location you enter or permit the Platform to use so that a report can be associated with the relevant area.</li>
          <li><strong>Communications:</strong> messages, feedback, support requests, and other information you send to us.</li>
          <li><strong>Technical information:</strong> limited device, browser, diagnostic, and usage information that may be generated when you access the Platform.</li>
        </ul>
        <p>
          The exact information collected depends on the features enabled in
          the version of CivicPulse you use and the information you choose to
          provide.
        </p>
      </>
    ),
  },
  {
    id: "use",
    number: "03",
    title: "How information may be used",
    icon: Eye,
    content: (
      <>
        <p>Information may be used for purposes connected with operating and improving CivicPulse, including to:</p>
        <ul>
          <li>Create and manage user accounts and provide requested features.</li>
          <li>Receive, organise, and display civic issue reports.</li>
          <li>Identify similar reports and understand patterns across an area.</li>
          <li>Assess and classify report details to help prioritise civic concerns.</li>
          <li>Prepare complaint drafts and identify potentially relevant public authorities.</li>
          <li>Send updates, respond to support requests, and maintain report status information.</li>
          <li>Protect the Platform, investigate misuse, troubleshoot issues, and improve reliability.</li>
        </ul>
        <p>
          We aim to use information that is relevant to these purposes and avoid
          requesting details that are not reasonably needed for the feature.
        </p>
      </>
    ),
  },
  {
    id: "location",
    number: "04",
    title: "Location and uploaded photographs",
    icon: MapPin,
    content: (
      <>
        <p>
          Location details help CivicPulse understand where an issue has been
          reported and may help identify the public authority responsible for
          that area. You may be able to enter a location manually or provide it
          through a device permission, depending on the available feature.
        </p>
        <p>
          Photographs can provide useful context, but they may also contain
          faces, vehicle registration numbers, house numbers, or other
          identifying details. Before uploading an image, check that it does
          not reveal information you do not intend to share. Avoid including
          people or private property where it is unnecessary.
        </p>
      </>
    ),
  },
  {
    id: "ai",
    number: "05",
    title: "AI-assisted features",
    icon: Bot,
    content: (
      <>
        <p>
          CivicPulse may use AI-assisted tools to classify issue reports,
          summarise descriptions, identify similar submissions, research
          potentially relevant authorities, and prepare draft complaint
          messages.
        </p>
        <p>
          Where these tools are enabled, relevant report information may be
          processed by the AI or search service providers configured for the
          Platform. Their processing may be subject to their own privacy terms
          and practices. We recommend reviewing the applicable provider
          policies before submitting information that is highly sensitive.
        </p>
        <p>
          AI-generated results can be inaccurate or incomplete. They are used
          to assist the workflow and should not be treated as an official
          decision or a guarantee that an authority has accepted a complaint.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    number: "06",
    title: "When information may be shared",
    icon: Share2,
    content: (
      <>
        <p>
          CivicPulse does not treat every report as permission to publish every
          detail about the person who submitted it. Information may be shared
          only where it is reasonably connected with operating the service,
          supporting the reporting process, or meeting a legal requirement.
        </p>
        <p>This may include sharing relevant information:</p>
        <ul>
          <li>With a public authority or its designated contact channel when a report or complaint is submitted to that authority.</li>
          <li>With service providers that help host, secure, maintain, or operate the Platform.</li>
          <li>With AI, search, communication, or other technical providers when their services are used to deliver a requested feature.</li>
          <li>Where disclosure is required by applicable law or is reasonably necessary to protect users, the public, or the Platform.</li>
        </ul>
        <p>
          The information included in a complaint should be limited to what is
          relevant to describing and addressing the civic issue. Review the
          details shown to you before submitting or forwarding a complaint.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    number: "07",
    title: "Data storage and retention",
    icon: Clock3,
    content: (
      <>
        <p>
          Information may be stored for as long as needed to provide the
          Platform, maintain report history, support follow-ups, protect
          security, resolve disputes, or comply with applicable legal
          requirements.
        </p>
        <p>
          Retention periods may differ by information type and by the purpose
          for which the information was collected. CivicPulse should define
          and publish specific retention periods as its storage and deletion
          practices are finalised. Deleting an account or report may not remove
          copies that must be retained for legitimate operational, security,
          or legal reasons.
        </p>
      </>
    ),
  },
  {
    id: "security",
    number: "08",
    title: "How we protect information",
    icon: LockKeyhole,
    content: (
      <>
        <p>
          We aim to use reasonable technical and organisational safeguards to
          protect information handled by CivicPulse against unauthorised
          access, loss, misuse, or alteration.
        </p>
        <p>
          No website, application, or method of electronic storage can be
          guaranteed to be completely secure. You can help protect your
          information by keeping your account credentials private, using a
          secure device, and avoiding unnecessary sensitive details in reports.
        </p>
      </>
    ),
  },
  {
    id: "choices",
    number: "09",
    title: "Your choices and requests",
    icon: UserRound,
    content: (
      <>
        <p>
          You can choose what information to include in a report and should
          provide only what is relevant. You may also control device
          permissions, such as location access, through your browser or device
          settings. Some features may not work as intended if the relevant
          permission is disabled.
        </p>
        <p>
          Subject to applicable law and the Platform's technical capabilities,
          you may contact us to request access to, correction of, or deletion
          of personal information associated with you. We may need to verify
          your request before acting on it and may retain certain information
          where legally or operationally necessary.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    number: "10",
    title: "Cookies and similar technologies",
    icon: Cookie,
    content: (
      <>
        <p>
          CivicPulse or the services it uses may rely on cookies, local storage,
          or similar technologies to support essential functionality,
          remember preferences, maintain sessions, and understand technical
          performance.
        </p>
        <p>
          The specific technologies used depend on the Platform configuration.
          You can manage cookies through your browser settings, although
          disabling certain technologies may affect sign-in or other features.
          If analytics or optional tracking tools are introduced, this policy
          should be updated to identify them and explain the available choices.
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    number: "11",
    title: "Third-party services and external links",
    icon: ArrowUpRight,
    content: (
      <>
        <p>
          CivicPulse may connect to third-party infrastructure, authentication,
          AI, search, email, or other services. It may also link to external
          public authority websites and resources. Those services are
          independently operated and governed by their own terms and privacy
          policies.
        </p>
        <p>
          We encourage you to review the privacy information of a third-party
          service before using it. CivicPulse cannot control the privacy or
          security practices of external websites and providers.
        </p>
      </>
    ),
  },
  {
    id: "children",
    number: "12",
    title: "Children's privacy",
    icon: ShieldCheck,
    content: (
      <>
        <p>
          CivicPulse is not designed to knowingly collect personal information
          from children without appropriate authorisation or safeguards. If
          you believe a child has provided personal information to the
          Platform inappropriately, contact us so that we can review the
          situation and take appropriate steps.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    number: "13",
    title: "Changes to this Privacy Policy",
    icon: FileText,
    content: (
      <>
        <p>
          We may update this Privacy Policy as CivicPulse develops, as its
          service providers or features change, or to reflect changes in
          applicable requirements. The “Last updated” date at the top of this
          page indicates when the current version was published.
        </p>
        <p>
          We encourage you to review this page periodically. Where a change
          materially affects how information is handled, we will aim to
          provide an appropriate notice through the Platform or another
          reasonable channel.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    number: "14",
    title: "Contact us about privacy",
    icon: Mail,
    content: (
      <>
        <p>
          If you have a privacy question, want to raise a concern, or wish to
          make a request about your information, please contact the CivicPulse
          team through the <Link to="/contact">Contact page</Link>.
        </p>
        <p>
          Please do not include passwords, authentication codes, or other
          sensitive credentials in a privacy request.
        </p>
      </>
    ),
  },
];

const Privacy = () => {
  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <main className="privacy-page">
      <div className="privacy-shell">
        <nav className="privacy-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">
            <ArrowLeft size={15} strokeWidth={2} />
            Back to CivicPulse
          </Link>
          <span className="privacy-breadcrumb-separator">/</span>
          <span>Legal</span>
          <span className="privacy-breadcrumb-separator">/</span>
          <span className="privacy-breadcrumb-current">Privacy Policy</span>
        </nav>

        <header className="privacy-hero">
          <div className="privacy-hero-copy">
            <div className="privacy-eyebrow">
              <span className="privacy-eyebrow-dot" />
              CIVICPULSE · YOUR PRIVACY
            </div>
            <h1>
              Your voice.
              <br />
              <span>Your privacy.</span>
            </h1>
            <p className="privacy-hero-description">
              Civic participation should never mean giving up control of your
              personal information. Here's how information may be handled
              when you use CivicPulse.
            </p>
            <div className="privacy-meta-row">
              <span className="privacy-updated">
                <CheckCircle2 size={15} />
                Last updated: {lastUpdated}
              </span>
              <button className="privacy-print-button" type="button" onClick={handlePrint}>
                <FileText size={15} />
                Print this page
              </button>
            </div>
          </div>

          <div className="privacy-hero-art" aria-hidden="true">
            <div className="privacy-art-orbit privacy-art-orbit-one" />
            <div className="privacy-art-orbit privacy-art-orbit-two" />
            <div className="privacy-art-glow" />
            <div className="privacy-art-core">
              <LockKeyhole size={48} strokeWidth={1.35} />
            </div>
            <div className="privacy-art-tag privacy-art-tag-top">
              <ShieldCheck size={14} />
              PRIVACY FIRST
            </div>
            <div className="privacy-art-tag privacy-art-tag-bottom">
              <UserRound size={14} />
              PEOPLE IN CONTROL
            </div>
            <span className="privacy-art-cross privacy-art-cross-one">+</span>
            <span className="privacy-art-cross privacy-art-cross-two">+</span>
          </div>
        </header>

        <div className="privacy-content-layout">
          <aside className="privacy-sidebar">
            <div className="privacy-sidebar-title">ON THIS PAGE</div>
            <nav aria-label="Privacy policy sections">
              {sections.map((section) => (
                <a href={`#${section.id}`} key={section.id}>
                  <span>{section.number}</span>
                  {section.title}
                </a>
              ))}
            </nav>
            <div className="privacy-help-card">
              <div className="privacy-help-icon">
                <Mail size={17} />
              </div>
              <strong>Privacy question?</strong>
              <p>Contact the CivicPulse team if you need help or want to raise a concern.</p>
              <Link to="/contact">
                Contact us <ArrowUpRight size={14} />
              </Link>
            </div>
          </aside>

          <div className="privacy-document">
            <div className="privacy-intro-note">
              <div className="privacy-intro-icon">
                <ShieldCheck size={19} />
              </div>
              <p>
                We aim to collect and use information responsibly, explain
                when it may be shared, and give you practical ways to protect
                the details you submit.
              </p>
            </div>

            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <section className="privacy-section" id={section.id} key={section.id}>
                  <div className="privacy-section-heading">
                    <span className="privacy-section-number">{section.number}</span>
                    <div className="privacy-section-icon">
                      <Icon size={18} strokeWidth={1.8} />
                    </div>
                    <h2>{section.title}</h2>
                  </div>
                  <div className="privacy-section-body">{section.content}</div>
                </section>
              );
            })}

            <div className="privacy-endnote">
              <div className="privacy-endnote-icon">
                <ShieldCheck size={21} />
              </div>
              <div>
                <strong>Your trust matters.</strong>
                <p>
                  Thank you for helping build a more responsive civic
                  community while taking care with the information you share.
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="privacy-footer">
          <span>© {new Date().getFullYear()} CivicPulse</span>
          <div>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/">Home</Link>
          </div>
        </footer>
      </div>
    </main>
  );
};

export default Privacy;
