import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  FileText,
  Users,
  MapPin,
  Camera,
  Bot,
  Mail,
  Scale,
  AlertTriangle,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";
import "./Terms.css";

const lastUpdated = "December 2026";

const sections = [
  {
    id: "acceptance",
    number: "01",
    title: "Acceptance of these terms",
    icon: FileText,
    content: (
      <>
        <p>
          These Terms and Conditions govern your access to and use of CivicPulse,
          including its website, reporting tools, and related services
          (collectively, the “Platform”). By accessing or using CivicPulse, you
          agree to these Terms. If you do not agree, please do not use the Platform.
        </p>
        <p>
          If you use CivicPulse on behalf of another person or organisation, you
          confirm that you are authorised to accept these Terms on their behalf.
        </p>
      </>
    ),
  },
  {
    id: "purpose",
    number: "02",
    title: "What CivicPulse does",
    icon: MapPin,
    content: (
      <>
        <p>
          CivicPulse is a civic issue reporting and coordination platform. It is
          designed to help people document local issues, bring similar reports
          together, prepare information for the relevant public authority, and
          follow the progress of reported concerns.
        </p>
        <p>
          CivicPulse is an independent platform. Unless we expressly state
          otherwise, we are not a government department, municipal body, public
          authority, emergency service, or official grievance portal. Submitting
          a report through CivicPulse does not guarantee that a public authority
          has received, accepted, or acted on it.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    number: "03",
    title: "Eligibility and your account",
    icon: Users,
    content: (
      <>
        <p>
          You must provide information that is accurate to the best of your
          knowledge when creating or using an account. Keep your sign-in
          credentials secure and do not allow another person to use your account
          in a way that violates these Terms.
        </p>
        <p>
          You are responsible for activity carried out through your account.
          Contact us promptly if you believe your account has been accessed
          without your permission. We may restrict or suspend access where
          reasonably necessary to protect users, the Platform, or the public.
        </p>
      </>
    ),
  },
  {
    id: "submissions",
    number: "04",
    title: "Reports, photographs and other submissions",
    icon: Camera,
    content: (
      <>
        <p>
          When you submit a civic report, photograph, location, description, or
          other material (“Submission”), you confirm that, to the best of your
          knowledge:
        </p>
        <ul>
          <li>The information is genuine, relevant, and not deliberately misleading.</li>
          <li>You have the right or permission to provide any material you upload.</li>
          <li>Your Submission does not violate another person’s rights or applicable law.</li>
          <li>You have taken reasonable care not to expose private or sensitive information about others.</li>
        </ul>
        <p>
          Do not submit fabricated reports, duplicate reports intended to
          manipulate the Platform, threats, harassment, discriminatory content,
          unlawful material, or content that knowingly identifies or targets a
          person without a legitimate reason.
        </p>
        <p>
          You retain ownership of the content you submit. You grant CivicPulse a
          limited, non-exclusive permission to host, process, review, organise,
          analyse, and use that content as necessary to operate the Platform and
          support the civic-reporting process. This permission ends when the
          content is deleted, except where retention is required for legitimate
          operational, security, or legal reasons.
        </p>
      </>
    ),
  },
  {
    id: "ai",
    number: "05",
    title: "AI-assisted processing",
    icon: Bot,
    content: (
      <>
        <p>
          CivicPulse may use automated systems, including artificial
          intelligence, to help categorise reports, assess apparent urgency,
          identify similar submissions, research potentially relevant public
          authorities, and prepare draft communications.
        </p>
        <p>
          These systems can make mistakes. AI-generated classifications,
          summaries, authority suggestions, and draft messages are
          informational aids, not professional, legal, engineering, or
          governmental determinations. We may review or modify automated
          outputs, but we do not guarantee that every output is complete,
          accurate, or current.
        </p>
        <p>
          You should review information presented to you and avoid relying on an
          automated assessment as the sole basis for an urgent or safety-critical
          decision.
        </p>
      </>
    ),
  },
  {
    id: "community",
    number: "06",
    title: "Community standards and acceptable use",
    icon: ShieldCheck,
    content: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Use CivicPulse to submit false, malicious, abusive, or intentionally deceptive reports.</li>
          <li>Impersonate another person, organisation, or public authority.</li>
          <li>Harass, threaten, discriminate against, or publish private information about others.</li>
          <li>Attempt to access accounts, systems, data, or areas of the Platform without authorisation.</li>
          <li>Interfere with the Platform, bypass safeguards, distribute malware, or conduct abusive automated activity.</li>
          <li>Use CivicPulse for unlawful purposes or in a way that could endanger people.</li>
        </ul>
        <p>
          We may review reported misuse and take proportionate action, including
          removing content, limiting features, or suspending accounts.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    number: "07",
    title: "Privacy and information handling",
    icon: LockKeyhole,
    content: (
      <>
        <p>
          We aim to handle personal information responsibly and use it only for
          purposes connected with operating, protecting, and improving
          CivicPulse and supporting the reporting workflow.
        </p>
        <p>
          A report may include location data, photographs, descriptions, and
          information needed to communicate with a relevant authority. Please
          check your Submission before sending it and do not include information
          that is not necessary.
        </p>
        <p>
          These Terms should be read together with our{" "}
          <Link to="/privacy">Privacy Policy</Link>, which explains our
          information-handling practices in more detail.
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    number: "08",
    title: "Third-party services and public authorities",
    icon: ArrowUpRight,
    content: (
      <>
        <p>
          The Platform may rely on third-party services or link to external
          websites, public resources, and authority contact channels. Those
          services are operated independently and may have their own terms,
          privacy practices, availability, and requirements.
        </p>
        <p>
          CivicPulse does not control third-party services or public authority
          response times, decisions, or outcomes. We cannot guarantee that an
          external website, contact detail, or submission channel will remain
          available or up to date.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    number: "09",
    title: "Platform availability and changes",
    icon: AlertTriangle,
    content: (
      <>
        <p>
          We work to keep CivicPulse useful and available, but uninterrupted
          access is not guaranteed. The Platform or some features may
          occasionally be unavailable due to maintenance, updates, technical
          issues, security concerns, or circumstances outside our control.
        </p>
        <p>
          We may add, change, pause, or discontinue features as the Platform
          develops. We may also update these Terms from time to time. The
          “Last updated” date at the top indicates when the current version was
          published. Continued use after updated Terms take effect means you
          accept the revised Terms.
        </p>
      </>
    ),
  },
  {
    id: "disclaimers",
    number: "10",
    title: "Disclaimers and limitation of responsibility",
    icon: Scale,
    content: (
      <>
        <p>
          CivicPulse is provided on an “as is” and “as available” basis, to the
          extent permitted by applicable law. We do not promise that reports
          will result in repairs, official action, a response, or a particular
          resolution.
        </p>
        <p>
          To the extent permitted by applicable law, CivicPulse and its
          contributors will not be responsible for indirect, incidental,
          special, or consequential loss arising from your use of, or inability
          to use, the Platform. Nothing in these Terms excludes or limits
          responsibility where doing so would be unlawful.
        </p>
        <p>
          CivicPulse is not an emergency response service. If there is an
          immediate threat to life, safety, or property, contact the appropriate
          emergency service or public authority directly.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    number: "11",
    title: "Suspension and termination",
    icon: AlertTriangle,
    content: (
      <>
        <p>
          You may stop using CivicPulse at any time. We may suspend or terminate
          access if we reasonably believe that you have breached these Terms,
          created a security or legal risk, misused the Platform, or if we need
          to discontinue the service.
        </p>
        <p>
          Where practical, we will take reasonable steps to explain significant
          access restrictions. Provisions that by their nature should continue
          after termination will remain in effect.
        </p>
      </>
    ),
  },
  {
    id: "law",
    number: "12",
    title: "Governing law and general terms",
    icon: Scale,
    content: (
      <>
        <p>
          These Terms are intended to be interpreted in accordance with the
          laws of India, subject to any mandatory consumer or other legal
          protections that apply to you. Courts with appropriate jurisdiction
          in India will have jurisdiction over disputes, subject to applicable
          law.
        </p>
        <p>
          If any part of these Terms is found to be unenforceable, the remaining
          provisions will continue to apply. If we do not enforce a provision
          immediately, that does not mean we waive our right to enforce it later.
          These Terms, together with the policies they refer to, describe the
          understanding between you and CivicPulse concerning use of the
          Platform.
        </p>
      </>
    ),
  },
];

const Terms = () => {
  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <main className="terms-page">
      <div className="terms-shell">
        <nav className="terms-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">
            <ArrowLeft size={15} strokeWidth={2} />
            Back to CivicPulse
          </Link>
          <span className="terms-breadcrumb-separator">/</span>
          <span>Legal</span>
          <span className="terms-breadcrumb-separator">/</span>
          <span className="terms-breadcrumb-current">Terms &amp; Conditions</span>
        </nav>

        <header className="terms-hero">
          <div className="terms-hero-copy">
            <div className="terms-eyebrow">
              <span className="terms-eyebrow-dot" />
              CIVICPULSE · LEGAL
            </div>
            <h1>
              Terms &amp;
              <br />
              <span>Conditions.</span>
            </h1>
            <p className="terms-hero-description">
              Clear expectations help build a civic space people can trust.
              Please take a moment to understand the terms that apply when you
              use CivicPulse.
            </p>
            <div className="terms-meta-row">
              <span className="terms-updated">
                <CheckCircle2 size={15} />
                Last updated: {lastUpdated}
              </span>
              <button className="terms-print-button" type="button" onClick={handlePrint}>
                <FileText size={15} />
                Print this page
              </button>
            </div>
          </div>

          <div className="terms-hero-art" aria-hidden="true">
            <div className="terms-art-orbit terms-art-orbit-one" />
            <div className="terms-art-orbit terms-art-orbit-two" />
            <div className="terms-art-glow" />
            <div className="terms-art-core">
              <ShieldCheck size={52} strokeWidth={1.35} />
            </div>
            <div className="terms-art-tag terms-art-tag-top">
              <LockKeyhole size={14} />
              TRUST &amp; SAFETY
            </div>
            <div className="terms-art-tag terms-art-tag-bottom">
              <FileText size={14} />
              THE CIVIC PROMISE
            </div>
            <span className="terms-art-cross terms-art-cross-one">+</span>
            <span className="terms-art-cross terms-art-cross-two">+</span>
          </div>
        </header>

        <div className="terms-content-layout">
          <aside className="terms-sidebar">
            <div className="terms-sidebar-title">ON THIS PAGE</div>
            <nav aria-label="Terms sections">
              {sections.map((section) => (
                <a href={`#${section.id}`} key={section.id}>
                  <span>{section.number}</span>
                  {section.title}
                </a>
              ))}
            </nav>
            <div className="terms-help-card">
              <div className="terms-help-icon">
                <Mail size={17} />
              </div>
              <strong>Need clarification?</strong>
              <p>Reach out if you have a question about these terms.</p>
              <Link to="/contact">
                Contact us <ArrowUpRight size={14} />
              </Link>
            </div>
          </aside>

          <div className="terms-document">
            <div className="terms-intro-note">
              <div className="terms-intro-icon">
                <FileText size={19} />
              </div>
              <p>
                These terms explain how CivicPulse may be used, what we expect
                from users, and what you can expect from the Platform.
              </p>
            </div>

            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <section className="terms-section" id={section.id} key={section.id}>
                  <div className="terms-section-heading">
                    <span className="terms-section-number">{section.number}</span>
                    <div className="terms-section-icon">
                      <Icon size={18} strokeWidth={1.8} />
                    </div>
                    <h2>{section.title}</h2>
                  </div>
                  <div className="terms-section-body">{section.content}</div>
                </section>
              );
            })}

            <div className="terms-endnote">
              <div className="terms-endnote-icon">
                <ShieldCheck size={21} />
              </div>
              <div>
                <strong>Thank you for being part of CivicPulse.</strong>
                <p>
                  Responsible reporting and respectful participation help make
                  civic action stronger for everyone.
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="terms-footer">
          <span>© {new Date().getFullYear()} CivicPulse</span>
          <div>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/">Home</Link>
          </div>
        </footer>
      </div>
    </main>
  );
};

export default Terms;
