import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Mail,
  Phone,
  UserRound,
  MessageCircle,
  Copy,
  ShieldCheck,
  Clock3,
  Send,
  AtSign,
} from "lucide-react";
import "./Contact.css";

const contactDetails = {
  name: "Chaitanya N",
  phone: "7892405525",
  primaryEmail: "chaitanyan25cs@rnsit.ac.in",
  secondaryEmail: "chaitanya222007@gmail.com",
};

const Contact = () => {
  const copyToClipboard = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch (error) {
      // Clipboard access may be unavailable in some browsers or contexts.
      window.prompt("Copy this contact detail:", value);
    }
  };

  return (
    <main className="contact-page">
      <div className="contact-shell">
        <nav className="contact-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">
            <ArrowLeft size={15} strokeWidth={2} />
            Back to CivicPulse
          </Link>
          <span className="contact-breadcrumb-separator">/</span>
          <span>Get in touch</span>
          <span className="contact-breadcrumb-separator">/</span>
          <span className="contact-breadcrumb-current">Contact</span>
        </nav>

        <header className="contact-hero">
          <div className="contact-hero-copy">
            <div className="contact-eyebrow">
              <span className="contact-eyebrow-dot" />
              CIVICPULSE · CONTACT
            </div>
            <h1>
              Let's make
              <br />
              <span>things better.</span>
            </h1>
            <p className="contact-hero-description">
              Have a question, feedback, or an idea to improve CivicPulse?
              Reach out. We'd be glad to hear from you.
            </p>
            <a
              className="contact-primary-cta"
              href={`mailto:${contactDetails.primaryEmail}`}
            >
              Send an email
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="contact-hero-art" aria-hidden="true">
            <div className="contact-art-orbit contact-art-orbit-one" />
            <div className="contact-art-orbit contact-art-orbit-two" />
            <div className="contact-art-glow" />
            <div className="contact-art-core">
              <MessageCircle size={48} strokeWidth={1.35} />
              <span className="contact-art-core-dot" />
            </div>
            <div className="contact-art-tag contact-art-tag-top">
              <Mail size={14} />
              OPEN CONVERSATION
            </div>
            <div className="contact-art-tag contact-art-tag-bottom">
              <UserRound size={14} />
              REAL PEOPLE, REAL IMPACT
            </div>
            <span className="contact-art-cross contact-art-cross-one">+</span>
            <span className="contact-art-cross contact-art-cross-two">+</span>
          </div>
        </header>

        <section className="contact-main">
          <div className="contact-section-heading">
            <span className="contact-section-kicker">01 / REACH OUT</span>
            <h2>We're one message away.</h2>
            <p>
              Choose the contact method that works best for you. For
              project-related questions and suggestions, email is usually the
              easiest way to get in touch.
            </p>
          </div>

          <div className="contact-card-grid">
            <article className="contact-person-card">
              <div className="contact-person-top">
                <div className="contact-avatar">
                  <UserRound size={29} strokeWidth={1.5} />
                </div>
                <span className="contact-person-status">
                  <span />
                  CONTACT PERSON
                </span>
              </div>
              <div className="contact-person-info">
                <span className="contact-card-label">YOUR POINT OF CONTACT</span>
                <h3>{contactDetails.name}</h3>
                <p>CivicPulse Team</p>
              </div>
              <div className="contact-person-divider" />
              <div className="contact-person-note">
                <ShieldCheck size={16} />
                <span>Here to help with your questions and feedback.</span>
              </div>
            </article>

            <article className="contact-method-card">
              <div className="contact-method-icon">
                <Phone size={20} />
              </div>
              <div className="contact-method-content">
                <span className="contact-card-label">PHONE</span>
                <h3>{contactDetails.phone}</h3>
                <p>Call for direct enquiries.</p>
              </div>
              <div className="contact-method-actions">
                <a href={`tel:${contactDetails.phone}`} aria-label="Call contact number">
                  <Phone size={15} />
                  Call
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard(contactDetails.phone)}
                  aria-label="Copy phone number"
                >
                  <Copy size={15} />
                  Copy
                </button>
              </div>
            </article>

            <article className="contact-method-card contact-email-card">
              <div className="contact-method-icon">
                <Mail size={20} />
              </div>
              <div className="contact-method-content">
                <span className="contact-card-label">INSTITUTIONAL EMAIL</span>
                <h3>{contactDetails.primaryEmail}</h3>
                <p>For academic and project-related communication.</p>
              </div>
              <div className="contact-method-actions">
                <a href={`mailto:${contactDetails.primaryEmail}`}>
                  <Send size={15} />
                  Email
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard(contactDetails.primaryEmail)}
                >
                  <Copy size={15} />
                  Copy
                </button>
              </div>
            </article>

            <article className="contact-method-card contact-email-card">
              <div className="contact-method-icon">
                <AtSign size={20} />
              </div>
              <div className="contact-method-content">
                <span className="contact-card-label">ALTERNATE EMAIL</span>
                <h3>{contactDetails.secondaryEmail}</h3>
                <p>Use this address for general communication.</p>
              </div>
              <div className="contact-method-actions">
                <a href={`mailto:${contactDetails.secondaryEmail}`}>
                  <Send size={15} />
                  Email
                </a>
                <button
                  type="button"
                  onClick={() => copyToClipboard(contactDetails.secondaryEmail)}
                >
                  <Copy size={15} />
                  Copy
                </button>
              </div>
            </article>
          </div>
        </section>

        <section className="contact-bottom">
          <div className="contact-bottom-icon">
            <Clock3 size={21} />
          </div>
          <div>
            <span className="contact-section-kicker">A QUICK NOTE</span>
            <h2>Every good change starts with a conversation.</h2>
            <p>
              CivicPulse is being built to make civic concerns easier to raise
              and harder to overlook. Your questions, suggestions, and feedback
              help us make it better.
            </p>
          </div>
          <a href={`mailto:${contactDetails.primaryEmail}`} aria-label="Email CivicPulse">
            <ArrowUpRight size={21} />
          </a>
        </section>

        <footer className="contact-footer">
          <span>© {new Date().getFullYear()} CivicPulse</span>
          <div>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/">Home</Link>
          </div>
        </footer>
      </div>
    </main>
  );
};

export default Contact;
