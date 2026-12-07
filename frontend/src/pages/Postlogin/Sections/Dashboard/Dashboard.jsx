
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { auth, db } from "../../../../services/firebase";
import { useTheme } from "../../../../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import "./Dashboard.css";

const Icon = ({ name, size = 22 }) => {
  const paths = {
    report: <><path d="M12 5v14M5 12h14" /></>,
    total: <><path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" /><path d="M16 3h5v5" /><path d="m10 14 11-11" /></>,
    resolved: <><path d="m5 12 4 4L19 6" /><circle cx="12" cy="12" r="9" /></>,
    pending: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.activity}
    </svg>
  );
};

const toDate = (value) => {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = toDate(value);
  if (!date) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatDateTime = (value) => {
  const date = toDate(value);
  if (!date) return "Recently";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getStatus = (complaint) => {
  const status = String(complaint.status || "").toLowerCase();
  const deliveryStatus = String(
    complaint.emailDelivery?.status || ""
  ).toLowerCase();

  // Citizen-confirmed or authority-resolved status must take priority
  // over email delivery status. Sending an email does not mean unresolved.
  if (
    complaint.resolution?.status === "citizen-confirmed" ||
    status.includes("resolved") ||
    status.includes("closed")
  ) {
    return {
      label: complaint.resolution?.status === "citizen-confirmed"
        ? "Citizen confirmed"
        : "Resolved",
      type: "success",
      resolved: true,
    };
  }

  if (deliveryStatus === "sent" || status.includes("email sent")) {
    return {
      label: "Email sent",
      type: "success",
      resolved: false,
    };
  }

  if (status.includes("reject") || status.includes("failed")) {
    return {
      label: "Needs attention",
      type: "danger",
      resolved: false,
    };
  }

  if (
    status.includes("evaluat") ||
    status.includes("research") ||
    status.includes("department") ||
    status.includes("process")
  ) {
    return {
      label: complaint.status || "In progress",
      type: "processing",
      resolved: false,
    };
  }

  return {
    label: complaint.status || "Submitted",
    type: "neutral",
    resolved: false,
  };
};

const StatCard = ({
  title,
  value,
  description,
  icon,
  color,
  delay,
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      className={`cp-stat-card ${color}`}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay }}
      whileHover={reduceMotion ? {} : { y: -5 }}
    >
      <div className="cp-stat-top">
        <div className="cp-stat-icon">
          <Icon name={icon} size={22} />
        </div>
        <span className="cp-stat-label">{title}</span>
      </div>

      <div className="cp-stat-number">{value}</div>
      <p>{description}</p>
      <div className="cp-stat-bottom-line" />
    </motion.article>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const [user, setUser] = useState(() => auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState("");

  // AUTH STATE:
  // Wait for Firebase to restore the signed-in user before querying Firestore.
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthReady(true);
      },
      (error) => {
        console.error("Dashboard auth state error:", error);
        setUser(null);
        setAuthReady(true);
        setLoading(false);
        setFirestoreError("Unable to verify your sign-in session. Please sign in again.");
      }
    );

    return () => unsubscribeAuth();
  }, []);

  // REAL-TIME FIRESTORE LISTENER:
  // This listener receives the Track page's citizen-confirmation update automatically.
  useEffect(() => {
    if (!authReady) {
      setLoading(true);
      return undefined;
    }

    if (!user?.uid) {
      setComplaints([]);
      setLoading(false);
      setFirestoreError("Please sign in to view your complaints.");
      return undefined;
    }

    setLoading(true);
    setFirestoreError("");

    const complaintsQuery = query(
      collection(db, "complaints"),
      where("userId", "==", user.uid)
    );

    const unsubscribeSnapshot = onSnapshot(
      complaintsQuery,
      (snapshot) => {
        const records = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        records.sort((a, b) => {
          const dateA = toDate(a.createdAt)?.getTime() || 0;
          const dateB = toDate(b.createdAt)?.getTime() || 0;
          return dateB - dateA;
        });

        setComplaints(records);
        setFirestoreError("");
        setLoading(false);
      },
      (error) => {
        console.error("Dashboard Firestore listener error:", error);
        setFirestoreError(
          error.code === "permission-denied"
            ? "Firestore denied access to your complaints. Check that the complaint userId matches your signed-in UID and review your Firestore rules."
            : error.message || "Unable to load your complaints."
        );
        setLoading(false);
      }
    );

    return () => unsubscribeSnapshot();
  }, [authReady, user?.uid]);

  const complaintStats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter(
      (item) => getStatus(item).resolved
    ).length;

    const unresolved = Math.max(0, total - resolved);

    return {
      total,
      resolved,
      unresolved,
      resolutionRate:
        total > 0
          ? Math.round((resolved / total) * 100)
          : 0,
    };
  }, [complaints]);

  const recentComplaints = complaints.slice(0, 3);

  const firstName =
    user?.displayName?.split(" ")[0] || "Citizen";

  const currentDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <main className="cp-dashboard" data-theme={theme || "light"}>
      <div className="cp-dashboard-inner">

        {/* HEADER */}
        <motion.header
          className="cp-dashboard-header"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div>
            <div className="cp-dashboard-eyebrow">
              <span className="cp-live-indicator" />
              CITIZEN DASHBOARD
            </div>

            <h1>
              Welcome back, <span>{firstName}.</span>
            </h1>

            <p className="cp-dashboard-subtitle">
              Your voice matters. Here's your civic impact at a glance.
            </p>
          </div>

          <div className="cp-dashboard-date">
            <span>TODAY</span>
            <strong>{currentDate}</strong>
          </div>
        </motion.header>

        {/* WELCOME BANNER */}
        <motion.section
          className="cp-welcome-banner"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.12 }}
        >
          <div className="cp-welcome-content">
            <div className="cp-welcome-tag">
              <Icon name="spark" size={15} />
              EVERY VOICE CREATES CHANGE
            </div>

            <h2>
              A better city starts
              <br />
              with <span>one report.</span>
            </h2>

            <p>
              Spot a pothole, overflowing garbage, broken streetlight
              or another civic issue? Raise your voice. Your report
              could help bring your community together.
            </p>

            <button
              className="cp-primary-button"
              onClick={() => navigate("/upload")}
              type="button"
            >
              <Icon name="report" size={19} />
              Report an issue
              <Icon name="arrow" size={17} />
            </button>
          </div>

          <div className="cp-welcome-art" aria-hidden="true">
            <div className="cp-art-orbit cp-orbit-one" />
            <div className="cp-art-orbit cp-orbit-two" />
            <div className="cp-art-core">
              <Icon name="location" size={48} />
            </div>
            <div className="cp-art-bubble bubble-one">
              <Icon name="shield" size={19} />
            </div>
            <div className="cp-art-bubble bubble-two">
              <Icon name="users" size={19} />
            </div>
            <div className="cp-art-bubble bubble-three">
              <Icon name="resolved" size={19} />
            </div>
          </div>
        </motion.section>

        {/* STATISTICS */}
        <section className="cp-stats-section">
          <div className="cp-section-heading">
            <div>
              <span className="cp-section-overline">
                YOUR CONTRIBUTION
              </span>
              <h2>Your civic activity</h2>
            </div>

            <span className="cp-data-label">
              <Icon name="activity" size={15} />
              {loading ? "SYNCING..." : "LIVE FIRESTORE DATA"}
            </span>
          </div>

          {firestoreError && (
            <div className="cp-dashboard-error">
              {firestoreError}
            </div>
          )}

          <div className="cp-stats-grid">
            <StatCard
              title="Total complaints"
              value={loading ? "—" : complaintStats.total}
              description="Reports submitted by you"
              icon="total"
              color="stat-total"
              delay={0.15}
            />

            <StatCard
              title="Resolved"
              value={loading ? "—" : complaintStats.resolved}
              description="Issues marked as resolved"
              icon="resolved"
              color="stat-resolved"
              delay={0.25}
            />

            <StatCard
              title="Unresolved"
              value={loading ? "—" : complaintStats.unresolved}
              description="Issues still awaiting resolution"
              icon="pending"
              color="stat-pending"
              delay={0.35}
            />
          </div>
        </section>

        {/* RESOLUTION PROGRESS */}
        <motion.section
          className="cp-progress-card"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="cp-progress-copy">
            <span className="cp-section-overline">
              IMPACT TRACKER
            </span>
            <h3>Your resolution progress</h3>
            <p>
              Every resolved issue is a step towards a better neighbourhood.
            </p>
          </div>

          <div className="cp-progress-visual">
            <div
              className="cp-progress-ring"
              style={{
                "--progress": `${complaintStats.resolutionRate}%`,
              }}
            >
              <div>
                <strong>
                  {loading ? "—" : `${complaintStats.resolutionRate}%`}
                </strong>
                <span>RESOLVED</span>
              </div>
            </div>

            <div className="cp-progress-caption">
              <span>
                <i className="progress-dot resolved-dot" />
                Resolved
              </span>
              <span>
                <i className="progress-dot pending-dot" />
                Remaining
              </span>
            </div>
          </div>
        </motion.section>

        {/* RECENT REPORTS */}
        <section className="cp-recent-section">
          <div className="cp-section-heading">
            <div>
              <span className="cp-section-overline">
                KEEP AN EYE ON THINGS
              </span>
              <h2>Recent activity</h2>
            </div>

            <button
              className="cp-text-button"
              onClick={() => navigate("/track")}
              type="button"
            >
              View all
              <Icon name="arrow" size={15} />
            </button>
          </div>

          {loading ? (
            <div className="cp-empty-activity">
              <div className="cp-empty-icon">
                <Icon name="activity" size={29} />
              </div>
              <h3>Loading your activity</h3>
              <p>Connecting to your live complaint records...</p>
            </div>
          ) : firestoreError ? (
            <div className="cp-empty-activity">
              <div className="cp-empty-icon">
                <Icon name="shield" size={29} />
              </div>
              <h3>Unable to load activity</h3>
              <p>{firestoreError}</p>
            </div>
          ) : recentComplaints.length === 0 ? (
            <div className="cp-empty-activity">
              <div className="cp-empty-icon">
                <Icon name="activity" size={29} />
              </div>

              <h3>No reports yet</h3>

              <p>
                Your civic journey starts with noticing something that
                needs to change. Submit your first report to get started.
              </p>

              <button
                onClick={() => navigate("/upload")}
                type="button"
                className="cp-empty-button"
              >
                Submit your first report
                <Icon name="arrow" size={16} />
              </button>
            </div>
          ) : (
            <div className="cp-recent-list">
              {recentComplaints.map((complaint) => {
                const status = getStatus(complaint);
                const location =
                  complaint.resolvedLocation?.city ||
                  complaint.resolvedLocation?.district ||
                  complaint.resolvedLocation?.state ||
                  "Location pending";

                return (
                  <motion.article
                    className="cp-recent-item"
                    key={complaint.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="cp-recent-image">
                      {complaint.imageUrl ? (
                        <img
                          src={complaint.imageUrl}
                          alt="Complaint evidence"
                          loading="lazy"
                        />
                      ) : (
                        <Icon name="image" size={22} />
                      )}
                    </div>

                    <div className="cp-recent-content">
                      <div className="cp-recent-topline">
                        <span className="cp-recent-id">
                          ID: {complaint.id}
                        </span>
                        <span className={`cp-recent-status ${status.type}`}>
                          {status.label}
                        </span>
                      </div>

                      <h3>{complaint.issue || "Civic complaint"}</h3>

                      <div className="cp-recent-meta">
                        <span>
                          <Icon name="location" size={13} />
                          {location}
                        </span>
                        <span>
                          <Icon name="clock" size={13} />
                          {formatDateTime(complaint.createdAt)}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* MOTIVATION */}
        <motion.section
          className="cp-motivation-strip"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.55 }}
        >
          <div className="cp-motivation-icon">
            <Icon name="users" size={24} />
          </div>

          <div>
            <strong>
              Change becomes powerful when we act together.
            </strong>
            <p>
              When citizens raise their voices collectively, local
              issues become harder to overlook.
            </p>
          </div>

          <span className="cp-motivation-mark">CIVICPULSE</span>
        </motion.section>

        <footer className="cp-dashboard-footer">
          <span>© 2026 CivicPulse</span>
          <span>Built for citizens. Driven by change.</span>
        </footer>
      </div>
    </main>
  );
};

export default Dashboard;
