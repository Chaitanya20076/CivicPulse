
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./src/routes/authRoutes");
const imagekitRoutes = require("./src/routes/imagekitRoutes");
const evaluationRoutes = require("./src/routes/evaluationRoutes");
const emailRoutes = require("./src/routes/emailRoutes");

const app = express();
const PORT = Number(process.env.PORT || 5000);
const satelliteRoutes = require("./src/routes/satelliteRoutes");
const allowedOrigins = (
  process.env.FRONTEND_URL ||
  "http://localhost:5173,http://localhost:5175"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("Origin is not allowed by CivicPulse API CORS policy.")
      );
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "CivicPulse API",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/imagekit", imagekitRoutes);
app.use("/api/evaluation", evaluationRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/satellite", satelliteRoutes);
app.use((err, _req, res, _next) => {
  console.error("API error:", err.message);

  res.status(500).json({
    message: "Something went wrong on the server. Please try again.",
  });
});

app.listen(PORT, () => {
  console.log(
    `CivicPulse backend running at http://localhost:${PORT}`
  );
});
