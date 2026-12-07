
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../../../services/firebase";
import { useTheme } from "../../../../context/ThemeContext";

import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BrainCircuit,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";

import "./Track.css";

const STAGES = [
  {
    id: "submitted",
    label: "Complaint submitted",
    description: "Your complaint has been recorded.",
    icon: FileText,
  },
  {
    id: "evaluation",
    label: "Image evaluation",
    description: "Checking image evidence and GPS coordinates.",
    icon: BrainCircuit,
  },
  {
    id: "department",
    label: "Department discovery",
    description: "Researching the responsible authority.",
    icon: Building2,
  },
  {
    id: "email",
    label: "Authority notification",
    description: "Generating and sending the formal complaint.",
    icon: Mail,
  },
];

const STATUS_LABELS = {
  Submitted: "Complaint submitted",
  Evaluating: "Image evaluation in progress",
  "Finding Department": "Researching departments",
  "Department Found": "Department identified",
  "Department Not Found": "No department identified",
  "Evaluation Rejected": "Image evaluation rejected",
  "Evaluation Failed": "Evaluation failed",
  "Location Resolution Failed": "Location resolution failed",
  "Email Sent": "Email sent successfully",
  Resolved: "Issue cleared (citizen confirmed)",
};

const toDate = (value) => {
  if (!value) return null;

  if (value?.toDate) return value.toDate();

  if (value instanceof Date) return value;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = toDate(value);

  if (!date) return "Not available";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStageIndex = (complaint) => {
  const status = complaint.status || "Submitted";

  if (
    status === "Evaluation Rejected" ||
    status === "Evaluation Failed" ||
    status === "Location Resolution Failed"
  ) {
    return status === "Location Resolution Failed" ? 2 : 1;
  }

  if (complaint.emailDelivery?.status === "sent") return 3;

  if (
    status === "Department Found" ||
    status === "Department Not Found"
  ) {
    return 2;
  }

  if (
    status === "Finding Department" ||
    complaint.evaluation?.status === "researching"
  ) {
    return 2;
  }

  if (
    status === "Evaluating" ||
    complaint.evaluation?.status === "running"
  ) {
    return 1;
  }

  return 0;
};

const getStatusTone = (complaint) => {
  if (complaint.status === "Resolved" || complaint.resolution?.status === "citizen-confirmed") return "success";
  if (complaint.emailDelivery?.status === "sent") return "success";

  if (
    [
      "Evaluation Rejected",
      "Evaluation Failed",
      "Location Resolution Failed",
    ].includes(complaint.status)
  ) {
    return "danger";
  }

  if (
    complaint.status === "Evaluating" ||
    complaint.status === "Finding Department"
  ) {
    return "processing";
  }

  if (complaint.status === "Department Not Found") return "warning";

  return "neutral";
};

const CheckRow = ({ label, passed, description }) => (
  <div className="track-check-row">
    <div className={`track-check-icon ${passed ? "passed" : "failed"}`}>
      {passed ? <Check size={15} /> : <XCircle size={15} />}
    </div>

    <div className="track-check-content">
      <strong>{label}</strong>
      {description && <span>{description}</span>}
    </div>

    <span className={`track-check-result ${passed ? "passed" : "failed"}`}>
      {passed ? "Passed" : "Failed"}
    </span>
  </div>
);

const Track = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [resolutionTarget, setResolutionTarget] = useState(null);
  const [resolutionSaving, setResolutionSaving] = useState(false);
  const [resolutionError, setResolutionError] = useState("");
  const [satelliteResponseSaving, setSatelliteResponseSaving] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;

    if (!user) {
      setError("Please log in to view your complaints.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const complaintsQuery = query(
      collection(db, "complaints"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      complaintsQuery,
      (snapshot) => {
        const records = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        records.sort((a, b) => {
          const first = toDate(a.createdAt)?.getTime() || 0;
          const second = toDate(b.createdAt)?.getTime() || 0;

          return second - first;
        });

        setComplaints(records);
        setLoading(false);
      },
      (err) => {
        console.error("Complaint tracking error:", err);
        setError(
          "Unable to load complaints. Check your connection and Firestore permissions."
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const confirmIssueCleared = async () => {
    const user = auth.currentUser;

    if (!user || !resolutionTarget) {
      setResolutionError("Please sign in again before updating this complaint.");
      return;
    }

    if (resolutionTarget.userId !== user.uid) {
      setResolutionError("You can only update complaints submitted from your account.");
      return;
    }

    if (
      resolutionTarget.resolution?.status === "citizen-confirmed" ||
      resolutionTarget.status === "Resolved"
    ) {
      setResolutionTarget(null);
      return;
    }

    setResolutionSaving(true);
    setResolutionError("");

    try {
      await updateDoc(doc(db, "complaints", resolutionTarget.id), {
        status: "Resolved",
        statusDetail: "The citizen has confirmed that this issue has been cleared.",
        resolution: {
          status: "citizen-confirmed",
          source: "citizen",
          confirmedBy: user.uid,
          confirmedAt: serverTimestamp(),
          previousStatus: resolutionTarget.status || "Submitted",
        },
        updatedAt: serverTimestamp(),
      });

      // onSnapshot updates Track and Dashboard automatically.
      setResolutionTarget(null);
    } catch (err) {
      console.error("Issue-cleared update failed:", err);
      setResolutionError(
        err.code === "permission-denied"
          ? "Firestore rules blocked this update. Allow the complaint owner to update only the citizen-resolution fields."
          : err.message || "Unable to update this complaint. Please try again."
      );
    } finally {
      setResolutionSaving(false);
    }
  };

  const submitSatelliteResolutionAnswer = async (complaint, answer) => {
    const user = auth.currentUser;

    if (!user || !complaint) return;
    if (complaint.userId !== user.uid) return;

    if (complaint.resolution?.satellitePromptAnsweredAt) return;

    setSatelliteResponseSaving(true);

    try {
      const isResolved = answer === "yes";
      const resolution = {
        status: isResolved ? "citizen-confirmed" : "citizen-reported-ongoing",
        source: "citizen",
        satellitePromptResponse: answer,
        satellitePromptAnsweredAt: serverTimestamp(),
        confirmedBy: user.uid,
        previousStatus: complaint.status || "Submitted",
      };

      const update = {
        resolution,
        updatedAt: serverTimestamp(),
      };

      if (isResolved) {
        update.status = "Resolved";
        update.statusDetail = "The citizen confirmed that the issue has been cleared after a satellite change alert.";
      }

      await updateDoc(doc(db, "complaints", complaint.id), update);
    } catch (err) {
      console.error("Satellite resolution response failed:", err);
      setError(
        err.code === "permission-denied"
          ? "Firestore rules blocked the response. Update the complaint owner rules to allow the satellite resolution response."
          : err.message || "Could not save your response. Please try again."
      );
    } finally {
      setSatelliteResponseSaving(false);
    }
  };

  const filteredComplaints = useMemo(() => {
    if (filter === "all") return complaints;

    if (filter === "sent") {
      return complaints.filter(
        (item) => item.emailDelivery?.status === "sent"
      );
    }

    if (filter === "resolved") {
      return complaints.filter(
        (item) => item.status === "Resolved" || item.resolution?.status === "citizen-confirmed"
      );
    }

    if (filter === "processing") {
      return complaints.filter((item) =>
        [
          "Submitted",
          "Evaluating",
          "Finding Department",
        ].includes(item.status)
      );
    }

    if (filter === "attention") {
      return complaints.filter((item) =>
        [
          "Evaluation Rejected",
          "Evaluation Failed",
          "Location Resolution Failed",
          "Department Not Found",
        ].includes(item.status)
      );
    }

    return complaints;
  }, [complaints, filter]);

  const stats = useMemo(
    () => ({
      total: complaints.length,
      sent: complaints.filter(
        (item) => item.emailDelivery?.status === "sent"
      ).length,
      processing: complaints.filter((item) =>
        [
          "Submitted",
          "Evaluating",
          "Finding Department",
        ].includes(item.status)
      ).length,
      attention: complaints.filter((item) =>
        [
          "Evaluation Rejected",
          "Evaluation Failed",
          "Location Resolution Failed",
          "Department Not Found",
        ].includes(item.status)
      ).length,
    }),
    [complaints]
  );

  const getStageState = (complaint, index) => {
    const current = getStageIndex(complaint);
    const status = complaint.status;

    if (
      [
        "Evaluation Rejected",
        "Evaluation Failed",
        "Location Resolution Failed",
      ].includes(status) &&
      index === 1
    ) {
      return "failed";
    }

    if (status === "Location Resolution Failed" && index === 2) {
      return "failed";
    }

    if (index < current) return "completed";

    if (index === current) {
      if (index === 3 && complaint.emailDelivery?.status === "sent") {
        return "completed";
      }

      if (index === 2 && status === "Department Not Found") {
        return "failed";
      }

      if (index === 1 && status === "Evaluation Rejected") {
        return "failed";
      }

      if (
        status === "Evaluating" ||
        status === "Finding Department"
      ) {
        return "active";
      }

      if (index === 0) return "completed";

      return "pending";
    }

    return "pending";
  };

  const getStageDate = (complaint, index) => {
    if (index === 0) return complaint.createdAt;

    if (index === 1) {
      return (
        complaint.evaluation?.evaluatedAt ||
        complaint.evaluation?.startedAt
      );
    }

    if (index === 2) {
      return (
        complaint.departmentResearch?.researchedAt ||
        complaint.updatedAt
      );
    }

    if (index === 3) {
      return complaint.emailDelivery?.sentAt;
    }

    return null;
  };

  const getCurrentMessage = (complaint) => {
    if (complaint.statusDetail) return complaint.statusDetail;

    if (complaint.emailDelivery?.status === "sent") {
      return "Your complaint email was sent to the selected authority.";
    }

    return STATUS_LABELS[complaint.status] || complaint.status || "Submitted";
  };

  const renderDetails = (complaint) => {
    const checks = complaint.evaluation?.checks || {};
    const departments = complaint.departments || [];
    const emailDraft = complaint.emailDraft;
    const emailDelivery = complaint.emailDelivery;
    const satelliteVerification = complaint.satelliteVerification;
    const resolved = complaint.resolvedLocation || {};
    const coordinates = complaint.location || {};

    return (
      <div className="track-details" id={`details-${complaint.id}`}>
        <div className="track-details-header">
          <div>
            <span className="track-eyebrow">COMPLAINT RECORD</span>
            <h3>Complete details</h3>
          </div>

          <button
            type="button"
            className="track-close-details"
            onClick={() => setExpandedId(null)}
            aria-label="Close complaint details"
          >
            <X size={19} />
          </button>
        </div>

        <section className="track-detail-section">
          <div className="track-detail-heading">
            <FileText size={18} />
            <h4>Complaint information</h4>
          </div>

          <div className="track-detail-grid">
            <div className="track-detail-item">
              <span>Complaint ID</span>
              <strong className="track-id-value">{complaint.id}</strong>
            </div>

            <div className="track-detail-item">
              <span>Submitted on</span>
              <strong>{formatDate(complaint.createdAt)}</strong>
            </div>

            <div className="track-detail-item full">
              <span>Description</span>
              <p>{complaint.issue || "No description available."}</p>
            </div>

            <div className="track-detail-item">
              <span>Current status</span>
              <strong>
                {STATUS_LABELS[complaint.status] || complaint.status}
              </strong>
            </div>

            <div className="track-detail-item">
              <span>Last updated</span>
              <strong>{formatDate(complaint.updatedAt)}</strong>
            </div>
          </div>

          {complaint.imageUrl && (
            <a
              href={complaint.imageUrl}
              target="_blank"
              rel="noreferrer"
              className="track-evidence-link"
            >
              <img
                src={complaint.imageUrl}
                alt="Complaint evidence"
                loading="lazy"
              />
              <span>
                <ImageIcon size={16} />
                View original evidence photograph
                <ArrowUpRight size={15} />
              </span>
            </a>
          )}
        </section>

        <section className="track-detail-section">
          <div className="track-detail-heading">
            <MapPin size={18} />
            <h4>Location information</h4>
          </div>

          <div className="track-detail-grid">
            <div className="track-detail-item">
              <span>City</span>
              <strong>{resolved.city || "Not resolved yet"}</strong>
            </div>

            <div className="track-detail-item">
              <span>District</span>
              <strong>{resolved.district || "Not resolved yet"}</strong>
            </div>

            <div className="track-detail-item">
              <span>State</span>
              <strong>{resolved.state || "Not resolved yet"}</strong>
            </div>

            <div className="track-detail-item">
              <span>Country</span>
              <strong>{resolved.country || "India"}</strong>
            </div>

            <div className="track-detail-item full">
              <span>Coordinates</span>
              <strong className="track-coordinate">
                {coordinates.latitude ?? "—"},{" "}
                {coordinates.longitude ?? "—"}
              </strong>
            </div>

            {resolved.displayName && (
              <div className="track-detail-item full">
                <span>Resolved address</span>
                <p>{resolved.displayName}</p>
              </div>
            )}
          </div>
        </section>

        <section className="track-detail-section">
          <div className="track-detail-heading">
            <BrainCircuit size={18} />
            <h4>AI image evaluation</h4>
          </div>

          {complaint.evaluation?.status === "running" ? (
            <div className="track-inline-state">
              <Loader2 size={18} className="track-spin" />
              Image evaluation is currently running.
            </div>
          ) : complaint.evaluation?.checks ? (
            <>
              <div className="track-evaluation-summary">
                <div>
                  <span>Evaluation result</span>
                  <strong>
                    {complaint.evaluation.passed
                      ? "Evidence accepted"
                      : "Evidence rejected"}
                  </strong>
                </div>

                <div>
                  <span>Confidence</span>
                  <strong>
                    {Math.round((checks.confidence || 0) * 100)}%
                  </strong>
                </div>
              </div>

              <div className="track-check-list">
                <CheckRow
                  label="Geotagged photograph"
                  passed={checks.geotaggedPhoto === true}
                  description={checks.reasons?.geotag}
                />

                <CheckRow
                  label="Coordinate matching"
                  passed={checks.coordinatesMatch === true}
                />

                <CheckRow
                  label="Issue context matching"
                  passed={checks.issueContextMatches === true}
                  description={checks.reasons?.context}
                />

                <CheckRow
                  label="AI-generated image detection"
                  passed={checks.appearsAiGenerated === false}
                  description={checks.reasons?.aiGenerated}
                />
              </div>
            </>
          ) : (
            <div className="track-empty-inline">
              Image evaluation has not been completed yet.
            </div>
          )}
        </section>

        <section className="track-detail-section">
          <div className="track-detail-heading">
            <Building2 size={18} />
            <h4>Responsible departments</h4>
            <span className="track-count">{departments.length}</span>
          </div>

          {departments.length > 0 ? (
            <div className="track-departments">
              {departments.map((department, index) => (
                <article
                  className="track-department-card"
                  key={`${department.departmentName}-${index}`}
                >
                  <div className="track-department-top">
                    <div className="track-department-icon">
                      <Building2 size={18} />
                    </div>

                    <div>
                      <strong>{department.departmentName}</strong>
                      <span>
                        Confidence:{" "}
                        {Math.round((department.confidence || 0) * 100)}%
                      </span>
                    </div>
                  </div>

                  <p>
                    {department.responsibility || "No responsibility details available."}
                  </p>

                  {department.jurisdiction && (
                    <div className="track-department-meta">
                      <MapPin size={14} />
                      {department.jurisdiction}
                    </div>
                  )}

                  {department.emails?.length > 0 && (
                    <div className="track-contact-list">
                      {department.emails.map((email) => (
                        <a key={email} href={`mailto:${email}`}>
                          <Mail size={14} />
                          {email}
                        </a>
                      ))}
                    </div>
                  )}

                  {department.website && (
                    <a
                      href={department.website}
                      target="_blank"
                      rel="noreferrer"
                      className="track-website-link"
                    >
                      Official website <ArrowUpRight size={14} />
                    </a>
                  )}

                  <span className="track-verification-note">
                    Contact status: {department.contactVerification || "Not specified"}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="track-empty-inline">
              {complaint.departmentResearch?.status === "location-unresolved"
                ? "Department research was stopped because the location could not be resolved."
                : "Department discovery has not returned any departments yet."}
            </div>
          )}

          {complaint.departmentResearch?.notes && (
            <p className="track-research-note">
              {complaint.departmentResearch.notes}
            </p>
          )}
        </section>

        <section className="track-detail-section">
          <div className="track-detail-heading">
            <Mail size={18} />
            <h4>Generated complaint email</h4>
          </div>

          {emailDraft ? (
            <div className="track-email-card">
              <div className="track-email-status">
                <span
                  className={`track-email-status-dot ${
                    emailDelivery?.status === "sent" ? "sent" : "draft"
                  }`}
                />

                {emailDelivery?.status === "sent"
                  ? "Email sent"
                  : "Email generated"}
              </div>

              <div className="track-email-field">
                <span>To</span>
                <strong>{emailDraft.recipient || "Not available"}</strong>
              </div>

              <div className="track-email-field">
                <span>Department</span>
                <strong>
                  {emailDraft.departmentName || "Not available"}
                </strong>
              </div>

              <div className="track-email-field">
                <span>Subject</span>
                <strong>{emailDraft.subject || "No subject"}</strong>
              </div>

              <div className="track-email-body">
                <div className="track-email-body-header">
                  <FileText size={16} />
                  <strong>Complete email body</strong>
                </div>

                <pre>{emailDraft.body || "No email body available."}</pre>
              </div>

              <div className="track-email-attachment">
                <ImageIcon size={17} />
                Original complaint photograph
                <span>Attachment</span>
              </div>

              {emailDelivery?.status === "sent" && (
                <div className="track-delivery-info">
                  <div>
                    <CheckCircle2 size={18} />
                    <strong>Delivery accepted by Gmail</strong>
                  </div>

                  <span>
                    Recipient: {emailDelivery.recipient}
                  </span>

                  <span>
                    Sent: {formatDate(emailDelivery.sentAt)}
                  </span>

                  {emailDelivery.messageId && (
                    <span className="track-message-id">
                      Message ID: {emailDelivery.messageId}
                    </span>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="track-empty-inline">
              The formal complaint email has not been generated yet.
            </div>
          )}
        </section>

        <section className="track-detail-section track-satellite-section">
          <div className="track-detail-heading">
            <Activity size={18} />
            <h4>Satellite imagery verification</h4>
          </div>

          {!satelliteVerification || satelliteVerification.status === "pending" ? (
            <div className="track-empty-inline">
              Satellite imagery verification has not started for this complaint yet.
            </div>
          ) : satelliteVerification.status === "running" ? (
            <div className="track-inline-state">
              <Loader2 size={18} className="track-spin" />
              Retrieving and comparing satellite observations. This section updates automatically.
            </div>
          ) : satelliteVerification.status === "failed" ? (
            <div className="track-empty-inline">
              Satellite verification could not be completed.
              {satelliteVerification.error ? ` ${satelliteVerification.error}` : ""}
            </div>
          ) : satelliteVerification.status === "insufficient-imagery" ? (
            <div className="track-satellite-notice">
              <AlertCircle size={17} />
              <div>
                <strong>Insufficient satellite imagery</strong>
                <p>{satelliteVerification.interpretation || "Suitable observations were not available for comparison."}</p>
              </div>
            </div>
          ) : satelliteVerification.status === "inconclusive" ? (
            <>
              <div className="track-satellite-notice inconclusive">
                <AlertCircle size={17} />
                <div>
                  <strong>Satellite comparison inconclusive</strong>
                  <p>{satelliteVerification.interpretation || satelliteVerification.reason || "The complaint area was not sufficiently visible."}</p>
                </div>
              </div>
              <div className="track-satellite-images">
                {[
                  ["Historical observation", satelliteVerification.imagery?.baseline],
                  ["Recent observation", satelliteVerification.imagery?.recent],
                ].map(([label, observation]) => observation?.previewUrl ? (
                  <article className="track-satellite-image-card" key={label}>
                    <img src={observation.previewUrl} alt={`${label} satellite preview`} loading="lazy" />
                    <div>
                      <strong>{label}</strong>
                      <span>{formatDate(observation.date)}</span>
                      <small>Valid pixels: {observation.validPixelPercentage ?? "—"}%</small>
                    </div>
                  </article>
                ) : null)}
              </div>
            </>
          ) : (
            <>
              <div className={`track-satellite-notice ${satelliteVerification.changeDetected ? "change" : "no-change"}`}>
                {satelliteVerification.changeDetected ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
                <div>
                  <strong>{satelliteVerification.changeDetected ? "Potential visual change detected" : "No substantial visual difference detected"}</strong>
                  <p>{satelliteVerification.interpretation || "Satellite comparison completed."}</p>
                </div>
              </div>

              {satelliteVerification.changeDetected === true &&
                !complaint.resolution?.satellitePromptAnsweredAt &&
                complaint.resolution?.status !== "citizen-confirmed" && (
                  <div className="track-satellite-question">
                    <div className="track-satellite-question-copy">
                      <span className="track-satellite-question-kicker">CITIZEN CHECK REQUIRED</span>
                      <strong>Has this issue been resolved?</strong>
                      <p>Satellite imagery indicates a potential visual change near your reported location. Please confirm whether <b>{complaint.issue || "the reported issue"}</b> has actually been fixed.</p>
                      <small>Satellite change is only an indicator. Your confirmation helps us update the complaint accurately.</small>
                    </div>
                    <div className="track-satellite-question-actions">
                      <button
                        type="button"
                        className="track-satellite-answer yes"
                        disabled={satelliteResponseSaving}
                        onClick={() => submitSatelliteResolutionAnswer(complaint, "yes")}
                      >
                        {satelliteResponseSaving ? <Loader2 size={16} className="track-spin" /> : <CheckCircle2 size={16} />}
                        YES, RESOLVED
                      </button>
                      <button
                        type="button"
                        className="track-satellite-answer no"
                        disabled={satelliteResponseSaving}
                        onClick={() => submitSatelliteResolutionAnswer(complaint, "no")}
                      >
                        {satelliteResponseSaving ? <Loader2 size={16} className="track-spin" /> : <XCircle size={16} />}
                        NO, STILL EXISTS
                      </button>
                    </div>
                  </div>
                )}

              {complaint.resolution?.satellitePromptAnsweredAt && (
                <div className={`track-satellite-response-saved ${complaint.resolution.satellitePromptResponse === "yes" ? "yes" : "no"}`}>
                  {complaint.resolution.satellitePromptResponse === "yes" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                  <span>
                    <strong>{complaint.resolution.satellitePromptResponse === "yes" ? "Citizen confirmed the issue is resolved" : "Citizen reported that the issue still exists"}</strong>
                    <small>Your response has been saved.</small>
                  </span>
                </div>
              )}

              <div className="track-satellite-images">
                {[
                  ["Historical observation", satelliteVerification.imagery?.baseline],
                  ["Recent observation", satelliteVerification.imagery?.recent],
                ].map(([label, observation]) => observation?.previewUrl ? (
                  <article className="track-satellite-image-card" key={label}>
                    <img src={observation.previewUrl} alt={`${label} satellite preview`} loading="lazy" />
                    <div>
                      <strong>{label}</strong>
                      <span>{formatDate(observation.date)}</span>
                      <small>Valid pixels: {observation.validPixelPercentage ?? "—"}%</small>
                      <small>Cloud estimate: {observation.estimatedCloudPixelPercentage ?? "—"}%</small>
                      <small>Shadow estimate: {observation.estimatedShadowPixelPercentage ?? "—"}%</small>
                    </div>
                  </article>
                ) : (
                  <div className="track-empty-inline" key={label}>
                    {label} preview is not available.
                  </div>
                ))}
              </div>

              <div className="track-detail-grid track-satellite-metrics">
                <div className="track-detail-item">
                  <span>Potential changed pixels</span>
                  <strong>{satelliteVerification.comparison?.changedPixelPercentage ?? "—"}%</strong>
                </div>
                <div className="track-detail-item">
                  <span>Valid overlapping pixels</span>
                  <strong>{satelliteVerification.comparison?.jointlyValidPercentage ?? "—"}%</strong>
                </div>
                <div className="track-detail-item">
                  <span>Mean pixel difference</span>
                  <strong>{satelliteVerification.comparison?.meanPixelDifference ?? "—"}</strong>
                </div>
                <div className="track-detail-item">
                  <span>Satellite collection</span>
                  <strong>{satelliteVerification.imagery?.collection || "Sentinel-2 L2A"}</strong>
                </div>
              </div>
              <p className="track-satellite-disclaimer">
                Satellite imagery is supporting evidence only. RGB differences can reflect seasonal changes, lighting and alignment; they do not prove that a complaint is genuine or resolved.
              </p>
            </>
          )}
        </section>

        {complaint.departmentResearch?.sources?.length > 0 && (
          <section className="track-detail-section">
            <div className="track-detail-heading">
              <ShieldCheck size={18} />
              <h4>Research sources</h4>
            </div>

            <div className="track-source-list">
              {complaint.departmentResearch.sources.map((source, index) => {
                const url = typeof source === "string" ? source : source.url;
                const title =
                  typeof source === "string"
                    ? source
                    : source.title || source.url;

                if (!url) return null;

                return (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    key={`${url}-${index}`}
                  >
                    <span>{title}</span>
                    <ArrowUpRight size={15} />
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  };

  return (
    <main className={`track-page ${isDark ? "dark" : "light"}`}>
      <div className="track-container">
        <button
          type="button"
          className="track-back-button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <header className="track-header">
          <div className="track-header-copy">
            <span className="track-eyebrow">
              <Activity size={14} />
              CIVICPULSE / ACCOUNTABILITY
            </span>

            <h1>
              Your complaints.
              <br />
              <span>Every step matters.</span>
            </h1>

            <p>
              Follow your civic reports from submission to authority
              notification. Every update is reflected in real time.
            </p>
          </div>

          <div className="track-live-indicator">
            <span />
            LIVE TRACKING
          </div>
        </header>

        <section className="track-stats">
          <div className="track-stat-card">
            <span>Total complaints</span>
            <strong>{stats.total}</strong>
            <FileText size={19} />
          </div>

          <div className="track-stat-card">
            <span>Emails sent</span>
            <strong>{stats.sent}</strong>
            <Mail size={19} />
          </div>

          <div className="track-stat-card">
            <span>In progress</span>
            <strong>{stats.processing}</strong>
            <Clock3 size={19} />
          </div>

          <div className="track-stat-card">
            <span>Needs attention</span>
            <strong>{stats.attention}</strong>
            <AlertCircle size={19} />
          </div>
        </section>

        <section className="track-list-section">
          <div className="track-list-heading">
            <div>
              <span className="track-eyebrow">YOUR ACTIVITY</span>
              <h2>Track complaints</h2>
            </div>

            <span className="track-live-caption">
              <RefreshCw size={14} />
              Updates automatically
            </span>
          </div>

          <div className="track-filters">
            {[
              ["all", "All complaints"],
              ["processing", "In progress"],
              ["sent", "Emails sent"],
              ["resolved", "Issue cleared"],
              ["attention", "Needs attention"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="track-loading">
              <Loader2 size={29} className="track-spin" />
              <strong>Loading your complaints...</strong>
              <span>Connecting to your live complaint records.</span>
            </div>
          ) : error ? (
            <div className="track-error">
              <AlertCircle size={28} />
              <strong>Unable to load complaints</strong>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="track-empty">
              <div className="track-empty-icon">
                <FileText size={29} />
              </div>

              <h3>
                {complaints.length === 0
                  ? "No complaints yet"
                  : "No complaints in this filter"}
              </h3>

              <p>
                {complaints.length === 0
                  ? "Once you report a civic issue, its progress will appear here."
                  : "Try selecting another category to see your complaints."}
              </p>

              {complaints.length === 0 && (
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                >
                  Return to dashboard
                  <ArrowUpRight size={16} />
                </button>
              )}
            </div>
          ) : (
            <div className="track-complaint-list">
              {filteredComplaints.map((complaint) => {
                const expanded = expandedId === complaint.id;
                const tone = getStatusTone(complaint);
                const currentStage = getStageIndex(complaint);

                return (
                  <article
                    className={`track-complaint-card ${expanded ? "expanded" : ""}`}
                    key={complaint.id}
                  >
                    <div className="track-card-main">
                      <div className="track-card-image">
                        {complaint.imageUrl ? (
                          <img
                            src={complaint.imageUrl}
                            alt="Complaint evidence"
                            loading="lazy"
                          />
                        ) : (
                          <ImageIcon size={25} />
                        )}
                      </div>

                      <div className="track-card-content">
                        <div className="track-card-topline">
                          <span className="track-card-id">
                            ID: {complaint.id}
                          </span>

                          <span className={`track-status ${tone}`}>
                            {complaint.emailDelivery?.status === "sent"
                              ? "EMAIL SENT"
                              : STATUS_LABELS[complaint.status] ||
                                complaint.status ||
                                "SUBMITTED"}
                          </span>
                        </div>

                        <h3>
                          {complaint.issue || "Civic issue report"}
                        </h3>

                        <p className="track-card-location">
                          <MapPin size={14} />
                          {complaint.resolvedLocation?.city ||
                            complaint.resolvedLocation?.district ||
                            "Location pending"}
                          {complaint.resolvedLocation?.state
                            ? `, ${complaint.resolvedLocation.state}`
                            : ""}
                        </p>

                        <div className="track-card-meta">
                          <span>
                            <CalendarDays size={14} />
                            {formatDate(complaint.createdAt)}
                          </span>

                          <span>
                            <Activity size={14} />
                            {getCurrentMessage(complaint)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="track-view-button"
                        aria-expanded={expanded}
                        aria-controls={`details-${complaint.id}`}
                        onClick={() =>
                          setExpandedId(expanded ? null : complaint.id)
                        }
                      >
                        {expanded ? "Hide details" : "View details"}
                        {expanded ? (
                          <ChevronUp size={17} />
                        ) : (
                          <ChevronDown size={17} />
                        )}
                      </button>
                    </div>

                    <div className="track-card-actions">
                      {complaint.resolution?.status === "citizen-confirmed" ||
                      complaint.status === "Resolved" ? (
                        <div className="track-cleared-label">
                          <CheckCircle2 size={16} />
                          You confirmed this issue is cleared
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="track-cleared-button"
                          onClick={() => {
                            setResolutionError("");
                            setResolutionTarget(complaint);
                          }}
                        >
                          <CheckCircle2 size={16} />
                          Issue cleared
                        </button>
                      )}
                    </div>

                    <div className="track-progress-section">
                      <div className="track-progress-heading">
                        <strong>Complaint journey</strong>
                        <span>
                          {complaint.emailDelivery?.status === "sent"
                            ? "4 / 4 stages"
                            : `${Math.min(currentStage + 1, 4)} / 4 stages`}
                        </span>
                      </div>

                      <div className="track-timeline">
                        {STAGES.map((stage, index) => {
                          const state = getStageState(complaint, index);
                          const Icon = stage.icon;

                          return (
                            <div
                              className={`track-timeline-stage ${state}`}
                              key={stage.id}
                            >
                              <div className="track-timeline-marker">
                                {state === "completed" ? (
                                  <Check size={16} />
                                ) : state === "failed" ? (
                                  <XCircle size={16} />
                                ) : state === "active" ? (
                                  <Loader2
                                    size={16}
                                    className="track-spin"
                                  />
                                ) : (
                                  <Icon size={15} />
                                )}
                              </div>

                              <div className="track-timeline-copy">
                                <strong>{stage.label}</strong>
                                <span>
                                  {state === "completed"
                                    ? formatDate(getStageDate(complaint, index))
                                    : state === "failed"
                                    ? "Could not complete"
                                    : state === "active"
                                    ? "In progress"
                                    : stage.description}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {complaint.emailDelivery?.status === "sent" && (
                        <div className="track-sent-banner">
                          <CheckCircle2 size={17} />
                          Your formal complaint email has been sent to{" "}
                          <strong>{complaint.emailDelivery.recipient}</strong>.
                        </div>
                      )}

                      {complaint.resolution?.status === "citizen-confirmed" && (
                        <div className="track-cleared-banner">
                          <CheckCircle2 size={17} />
                          You confirmed this issue was cleared on{" "}
                          <strong>{formatDate(complaint.resolution.confirmedAt)}</strong>.
                          This is a citizen confirmation, not independent authority verification.
                        </div>
                      )}

                      {[
                        "Evaluation Rejected",
                        "Evaluation Failed",
                        "Location Resolution Failed",
                        "Department Not Found",
                      ].includes(complaint.status) && (
                        <div className="track-warning-banner">
                          <AlertCircle size={17} />
                          {getCurrentMessage(complaint)}
                        </div>
                      )}
                    </div>

                    {expanded && renderDetails(complaint)}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {resolutionTarget && (
          <div
            className="track-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !resolutionSaving) {
                setResolutionTarget(null);
                setResolutionError("");
              }
            }}
          >
            <section
              className="track-resolution-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="track-resolution-title"
            >
              <button
                type="button"
                className="track-modal-close"
                aria-label="Close confirmation"
                disabled={resolutionSaving}
                onClick={() => {
                  setResolutionTarget(null);
                  setResolutionError("");
                }}
              >
                <X size={19} />
              </button>

              <div className="track-modal-icon">
                <CheckCircle2 size={27} />
              </div>

              <span className="track-eyebrow">CITIZEN CONFIRMATION</span>
              <h2 id="track-resolution-title">Has this issue been cleared?</h2>
              <p className="track-modal-intro">
                Please confirm whether the civic issue you reported has actually
                been fixed at the reported location.
              </p>

              <div className="track-modal-complaint">
                <span>YOUR REPORTED ISSUE</span>
                <strong>{resolutionTarget.issue || "Civic issue report"}</strong>
                <p>
                  {resolutionTarget.resolvedLocation?.displayName ||
                    resolutionTarget.resolvedLocation?.city ||
                    resolutionTarget.resolvedLocation?.district ||
                    "Location details recorded with your complaint"}
                </p>
                <small>Complaint ID: {resolutionTarget.id}</small>
              </div>

              <div className="track-modal-notice">
                <ShieldCheck size={17} />
                <p>
                  Selecting “Yes, it is cleared” will mark this complaint as
                  <strong> citizen-confirmed resolved </strong>
                  in CivicPulse. This records your confirmation; it does not
                  mean the authority has independently verified the repair.
                </p>
              </div>

              {resolutionError && (
                <div className="track-modal-error" role="alert">
                  <AlertCircle size={16} />
                  {resolutionError}
                </div>
              )}

              <div className="track-modal-actions">
                <button
                  type="button"
                  className="track-modal-secondary"
                  disabled={resolutionSaving}
                  onClick={() => {
                    setResolutionTarget(null);
                    setResolutionError("");
                  }}
                >
                  Not yet
                </button>

                <button
                  type="button"
                  className="track-modal-confirm"
                  disabled={resolutionSaving}
                  onClick={confirmIssueCleared}
                >
                  {resolutionSaving ? (
                    <>
                      <Loader2 size={16} className="track-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Check size={17} />
                      Yes, it is cleared
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        )}

        <footer className="track-footer">
          <ShieldCheck size={17} />
          Your complaint records are private and visible only to your account.
        </footer>
      </div>
    </main>
  );
};

export default Track;
