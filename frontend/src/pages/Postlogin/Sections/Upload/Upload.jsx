import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../../../services/firebase";
import {
  collection,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useTheme } from "../../../../context/ThemeContext";
import { API_BASE_URL } from "../../../../config/api";
import {
  Camera,
  ImagePlus,
  MapPin,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  X,
  Loader2,
  ArrowLeft,
  FileImage,
} from "lucide-react";
import Tesseract from "tesseract.js";
import "./Upload.css";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;


const normalizeOcrText = (text = "") =>
  text
    .replace(/[|]/g, " ")
    .replace(/[º]/g, "°")
    .replace(/\s+/g, " ")
    .trim();

const parseGpsCoordinates = (rawText) => {
  const text = normalizeOcrText(rawText);

  // Allows OCR output such as:
  // Lat 12.914019 Long 77.486695
  // Lat 12.914019 Long 77 .486695
  // Latitude: 12 . 914019 Longitude: 77 . 486695

  const coordinatePattern = String.raw`(-?\d{1,3}\s*\.\s*\d+)`;

  const latMatch = text.match(
    new RegExp(
      String.raw`\b(?:lat|latitude)\b\s*[:=]?\s*${coordinatePattern}`,
      "i"
    )
  );

  const lonMatch = text.match(
    new RegExp(
      String.raw`\b(?:long|longitude|lng)\b\s*[:=]?\s*${coordinatePattern}`,
      "i"
    )
  );

  if (!latMatch || !lonMatch) {
    throw new Error(
      "Could not read complete GPS coordinates. Please upload a clearer GPS Map Camera image."
    );
  }

  const latitude = Number(latMatch[1].replace(/\s/g, ""));
  const longitude = Number(lonMatch[1].replace(/\s/g, ""));

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("The GPS coordinates detected in the photo are invalid.");
  }

  // Reject truncated coordinates instead of silently accepting them.
  if (
    latMatch[1].replace(/\s/g, "").split(".")[1].length < 4 ||
    lonMatch[1].replace(/\s/g, "").split(".")[1].length < 4
  ) {
    throw new Error(
      "GPS coordinates appear incomplete. Please upload a clearer photograph."
    );
  }

  return { latitude, longitude };
};


const Upload = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [issue, setIssue] = useState("");
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("idle");
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [complaintId, setComplaintId] = useState("");
  const [showImageSourcePicker, setShowImageSourcePicker] = useState(false);

  const isDark = theme === "dark";

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setLocation(null);
    setLocationStatus("idle");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size must be less than 10 MB.");
      event.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImage(null);
    setPreview("");
    setLocation(null);
    setLocationStatus("idle");

    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const openCameraPicker = () => {
    setShowImageSourcePicker(false);
    cameraInputRef.current?.click();
  };

  const openGalleryPicker = () => {
    setShowImageSourcePicker(false);
    galleryInputRef.current?.click();
  };

  const extractLocationFromImage = async (file) => {
    setLocationStatus("loading");
    setProgressText("Reading GPS coordinates from your photo...");

    const result = await Tesseract.recognize(file, "eng", {
      logger: (message) => {
        if (message.status === "recognizing text" && message.progress) {
          const percent = Math.round(message.progress * 100);
          setProgressText(`Reading GPS text from photo... ${percent}%`);
        }
      },
    });

    const coordinates = parseGpsCoordinates(result.data.text);
    setLocation(coordinates);
    setLocationStatus("success");
    return coordinates;
  };

  const getImageKitAuth = async (user) => {
    const idToken = await user.getIdToken();

    const response = await fetch(`${API_BASE_URL}/api/imagekit/auth`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to authorize ImageKit upload."
      );
    }

    return data;
  };

  const uploadToImageKit = async (file, user, newComplaintId) => {
    setProgressText("Preparing secure image upload...");
    const credentials = await getImageKitAuth(user);

    const safeFileName = file.name.replace(/[^\w.-]/g, "_");
    const formData = new FormData();

    formData.append("file", file);
    formData.append(
      "fileName",
      `${newComplaintId}_${Date.now()}_${safeFileName}`
    );
    formData.append("publicKey", credentials.publicKey);
    formData.append("token", credentials.token);
    formData.append("expire", String(credentials.expire));
    formData.append("signature", credentials.signature);
    formData.append(
      "folder",
      `/civicpulse/complaints/${user.uid}`
    );
    formData.append("useUniqueFileName", "true");

    setProgressText("Uploading image securely to ImageKit...");

    const response = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("ImageKit upload response:", data);
      throw new Error(
        data.message || data.help || "ImageKit could not upload this image."
      );
    }

    if (!data.url || !data.fileId) {
      throw new Error("ImageKit returned an incomplete upload response.");
    }

    return {
      imageUrl: data.url,
      imagePath: data.filePath || "",
      imageFileId: data.fileId,
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const user = auth.currentUser;

    if (!user) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    if (!image) {
      setError("Please upload an image of the civic issue.");
      return;
    }

    if (!issue.trim()) {
      setError("Please describe the issue.");
      return;
    }

    setLoading(true);

    try {
      // Location is extracted from the visible GPS overlay in the image.
      // The uploader's browser/device location is deliberately not used.
      const coordinates = await extractLocationFromImage(image);

      const complaintRef = doc(collection(db, "complaints"));
      const newComplaintId = complaintRef.id;

      const imageResult = await uploadToImageKit(
        image,
        user,
        newComplaintId
      );

      setProgressText("Saving your complaint...");

      await setDoc(complaintRef, {
        complaintId: newComplaintId,
        userId: user.uid,
        issue: issue.trim(),
        imageUrl: imageResult.imageUrl,
        imagePath: imageResult.imagePath,
        imageFileId: imageResult.imageFileId,
        location: {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          source: "ocr-image-text",
        },
        status: "Submitted",
        createdAt: serverTimestamp(),
      });

      // Start the existing backend evaluation pipeline automatically.
      // The backend updates the complaint stage-by-stage in Firestore.
      // Do not block the citizen's submission confirmation while AI services run.
      void (async () => {
        try {
          const idToken = await user.getIdToken();

          const evaluationResponse = await fetch(
            `${API_BASE_URL}/api/evaluation/${encodeURIComponent(newComplaintId)}`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${idToken}`,
                "Content-Type": "application/json",
              },
            }
          );

          const evaluationResult = await evaluationResponse
            .json()
            .catch(() => ({}));

          if (!evaluationResponse.ok) {
            console.error(
              "Automatic complaint evaluation did not complete:",
              evaluationResponse.status,
              evaluationResult
            );
            return;
          }

          console.log(
            "Automatic complaint evaluation finished:",
            newComplaintId,
            evaluationResult
          );
        } catch (evaluationError) {
          console.error(
            "Could not trigger automatic complaint evaluation:",
            newComplaintId,
            evaluationError
          );
        }
      })();

      setComplaintId(newComplaintId);
      setSuccess(true);

      window.setTimeout(() => {
        navigate("/dashboard");
      }, 2200);
    } catch (err) {
      console.error("Complaint submission error:", err);
      setLocationStatus((current) =>
        current === "loading" ? "error" : current
      );
      setError(
        err.message ||
          "Something went wrong while submitting your complaint."
      );
    } finally {
      setLoading(false);
      setProgressText("");
    }
  };

  if (success) {
    return (
      <main className={`upload-page ${isDark ? "dark" : "light"}`}>
        <div className="upload-success">
          <div className="upload-success-icon">
            <CheckCircle2 size={42} />
          </div>

          <span className="upload-eyebrow">CIVICPULSE</span>
          <h1>Complaint submitted!</h1>

          <p>
            Your civic issue has been successfully recorded. You can track its
            progress from your Track Complaints section.
          </p>

          <div className="upload-success-id">
            <span>COMPLAINT ID</span>
            <strong>{complaintId}</strong>
          </div>

          <div className="upload-redirect">
            <Loader2 size={16} className="upload-spin" />
            Returning to your dashboard...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={`upload-page ${isDark ? "dark" : "light"}`}>
      <div className="upload-container">
        <button
          type="button"
          className="upload-back"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <header className="upload-header">
          <span className="upload-eyebrow">MAKE YOUR VOICE COUNT</span>
          <h1>Report a civic issue.</h1>
          <p>
            Help make your neighbourhood better. Share a photo and tell us
            what's happening.
          </p>
        </header>

        {showImageSourcePicker && (
          <div className="upload-source-overlay" role="presentation" onClick={(event) => {
            if (event.target === event.currentTarget) setShowImageSourcePicker(false);
          }}>
            <section className="upload-source-dialog" role="dialog" aria-modal="true" aria-labelledby="upload-source-title">
              <div className="upload-source-heading">
                <span className="upload-source-icon"><ImagePlus size={21} /></span>
                <div>
                  <h2 id="upload-source-title">Add a photo</h2>
                  <p>Choose how you'd like to upload your civic issue photo.</p>
                </div>
              </div>
              <div className="upload-source-options">
                <button type="button" className="upload-source-option" onClick={openCameraPicker}>
                  <span className="upload-source-option-icon"><Camera size={21} /></span>
                  <span><strong>Take a photo</strong><small>Open your device camera</small></span>
                </button>
                <button type="button" className="upload-source-option" onClick={openGalleryPicker}>
                  <span className="upload-source-option-icon"><ImagePlus size={21} /></span>
                  <span><strong>Choose from gallery</strong><small>Select an existing image</small></span>
                </button>
              </div>
              <button type="button" className="upload-source-cancel" onClick={() => setShowImageSourcePicker(false)}>Cancel</button>
            </section>
          </div>
        )}

        <form className="upload-form" onSubmit={handleSubmit}>
          <section className="upload-section">
            <div className="upload-section-heading">
              <div>
                <span className="upload-step">01</span>
                <h2>Upload an image</h2>
              </div>
              <span className="upload-required">Required</span>
            </div>

            <p className="upload-section-description">
              Upload a clear GPS Map Camera photograph with visible latitude
              and longitude text.
            </p>

            {preview ? (
              <div className="upload-image-preview">
                <img src={preview} alt="Selected civic issue" />

                <button
                  type="button"
                  className="upload-remove-image"
                  onClick={removeImage}
                  aria-label="Remove selected image"
                >
                  <X size={18} />
                </button>

                <div className="upload-image-info">
                  <FileImage size={16} />
                  <span>{image?.name}</span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="upload-dropzone"
                onClick={() => setShowImageSourcePicker(true)}
              >
                <div className="upload-drop-icon">
                  <ImagePlus size={27} />
                </div>

                <strong>Click to upload an image</strong>
                <span>or use your device camera</span>

                <div className="upload-drop-actions">
                  <span>
                    <Camera size={15} /> Camera / Gallery
                  </span>
                  <span>JPG, PNG · Max 10 MB</span>
                </div>
              </button>
            )}

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageChange}
              hidden
            />

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />
          </section>

          <section className="upload-section">
            <div className="upload-section-heading">
              <div>
                <span className="upload-step">02</span>
                <h2>Describe the issue</h2>
              </div>
              <span className="upload-required">Required</span>
            </div>

            <p className="upload-section-description">
              Briefly explain the problem and where you noticed it.
            </p>

            <textarea
              className="upload-issue-input"
              placeholder="Example: A large pothole has formed on the road near the bus stop..."
              value={issue}
              onChange={(event) => setIssue(event.target.value)}
              maxLength={1000}
              rows={5}
              required
            />

            <div className="upload-character-count">
              {issue.length}/1000 characters
            </div>
          </section>

          <section className="upload-section upload-location-section">
            <div className="upload-section-heading">
              <div>
                <span className="upload-step">03</span>
                <h2>Location tagging</h2>
              </div>
              <span className="upload-required">Required</span>
            </div>

            <div className="upload-location-card">
              <div className="upload-location-icon">
                <MapPin size={22} />
              </div>

              <div className="upload-location-content">
                <strong>
                  {locationStatus === "success"
                    ? "Photo GPS coordinates detected"
                    : locationStatus === "loading"
                    ? "Reading photo GPS coordinates..."
                    : "GPS coordinates from your photo"}
                </strong>

                <span>
                  {locationStatus === "success"
                    ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
                    : locationStatus === "error"
                    ? "Could not read coordinates. Upload a clearer GPS Map Camera image."
                    : "Latitude and longitude will be read from the image overlay."}
                </span>
              </div>

              {locationStatus === "success" ? (
                <CheckCircle2 size={20} className="upload-location-check" />
              ) : locationStatus === "loading" ? (
                <Loader2 size={19} className="upload-spin" />
              ) : (
                <MapPin size={19} className="upload-location-pin" />
              )}
            </div>

            <p className="upload-location-note">
              <MapPin size={14} />
              CivicPulse reads the coordinates printed on the photo. It does
              not use your current browser location.
            </p>
          </section>

          {error && (
            <div className="upload-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading && progressText && (
            <div className="upload-location-note" role="status">
              <Loader2 size={15} className="upload-spin" />
              {progressText}
            </div>
          )}

          <div className="upload-submit-area">
            <button
              type="submit"
              className="upload-submit-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="upload-spin" />
                  Submitting complaint...
                </>
              ) : (
                <>
                  <UploadCloud size={19} />
                  Submit complaint
                </>
              )}
            </button>

            <p>
              By submitting, you confirm that the information provided is
              accurate to the best of your knowledge.
            </p>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Upload;
