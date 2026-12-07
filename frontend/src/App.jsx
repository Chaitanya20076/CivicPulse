
import { Routes, Route, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import Navbar from "./components/Navbar/Navbar";
import Home from "./pages/home/Home";
import About from "./pages/about/About";
import Footer from "./components/Footer/Footer";
import Terms from "./pages/Terms/Terms";
import Privacy from "./pages/Privacy/Privacy";
import Contact from "./pages/Contact/Contact";
import Login from "./pages/Login";

// Post-login components
import PostLoginNavbar from "./pages/Postlogin/Sections/Navbar/Navbar";
import Dashboard from "./pages/Postlogin/Sections/Dashboard/Dashboard";
import Upload from "./pages/Postlogin/Sections/Upload/Upload";
import Track from "./pages/Postlogin/Sections/Track/Track";

import "./App.css";

const PlaceholderPage = ({ title, description }) => {
  return (
    <motion.main
      className="placeholder-page"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <span className="placeholder-label">CIVICPULSE</span>

      <h1>{title}</h1>

      <p>{description}</p>

      <span className="placeholder-coming">
        COMING INTO FOCUS
      </span>
    </motion.main>
  );
};

const App = () => {
  const location = useLocation();

  // Routes belonging to the logged-in user area
  const postLoginRoutes = [
    "/dashboard",
    "/upload",
    "/track",
    "/support",
  ];

  const isPostLoginRoute = postLoginRoutes.some(
    (path) =>
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
  );

  return (
    <>
      {/* Show appropriate Navbar */}
      {isPostLoginRoute ? <PostLoginNavbar /> : <Navbar />}

      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route
          path="/technology"
          element={
            <PlaceholderPage
              title="Technology that drives change."
              description="Explore the intelligence, automation and innovation powering CivicPulse."
            />
          }
        />

        <Route path="/terms" element={<Terms />} />

        <Route path="/privacy" element={<Privacy />} />

        <Route path="/contact" element={<Contact />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />

        {/* Post-login Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Complaint Upload */}
        <Route path="/upload" element={<Upload />} />

        {/* Complaint Tracking */}
        <Route path="/track" element={<Track />} />

        {/* Support */}
        <Route
          path="/support"
          element={
            <PlaceholderPage
              title="CivicPulse Support."
              description="Get assistance with your reports and CivicPulse account."
            />
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Page not found."
              description="The page you're looking for doesn't exist."
            />
          }
        />
      </Routes>

      {/* Public Footer - Hidden in logged-in area */}
      {!isPostLoginRoute && <Footer />}
    </>
  );
};

export default App;
