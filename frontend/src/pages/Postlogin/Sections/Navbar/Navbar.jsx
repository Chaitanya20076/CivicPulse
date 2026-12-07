
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "firebase/auth";
import { auth } from "../../../../services/firebase";
import { useTheme } from "../../../../context/ThemeContext";
import "./Navbar.css";

const Icon = ({ name, size = 21 }) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    upload: <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></>,
    track: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/><path d="M11 7v4l3 2"/></>,
    support: <><path d="M4 12a8 8 0 0 1 16 0"/><path d="M4 12v4a2 2 0 0 0 2 2h2v-6H6a2 2 0 0 0-2 2Z"/><path d="M20 12v4a2 2 0 0 1-2 2h-2v-6h2a2 2 0 0 1 2 2Z"/><path d="M16 20c-1 1-2 1-4 1"/></>,
    logout: <><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
};

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
  { label: "Upload Report", path: "/upload", icon: "upload" },
  { label: "Track Complaints", path: "/track", icon: "track" },
  { label: "Support", path: "/support", icon: "support" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const themeContext = useTheme();

  const theme = themeContext?.theme || "light";

  const handleThemeToggle = () => {
    if (themeContext?.toggleTheme) {
      themeContext.toggleTheme();
    } else if (themeContext?.setTheme) {
      themeContext.setTheme(theme === "dark" ? "light" : "dark");
    } else {
      console.error("ThemeContext must expose toggleTheme or setTheme.");
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  const user = auth.currentUser;
  const email = user?.email || "Citizen";
  const initials = email === "Citizen" ? "C" : email.charAt(0).toUpperCase();

  const closeMobile = () => setMobileOpen(false);

  const NavigationContent = () => (
    <>
      <div className="cp-nav-brand">
        <div className="cp-brand-symbol">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="cp-brand-text">
          <strong>Civic<span>Pulse</span></strong>
          <small>CITIZEN PORTAL</small>
        </div>
      </div>

      <div className="cp-nav-section-label">WORKSPACE</div>

      <nav className="cp-nav-links">
        {navItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/dashboard"}
            onClick={closeMobile}
            className={({ isActive }) =>
              `cp-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="cp-nav-icon">
              <Icon name={item.icon} />
            </span>

            <span>{item.label}</span>

            {index === 0 && (
              <span className="cp-nav-active-dot"></span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="cp-nav-spacer"></div>

      <div className="cp-nav-bottom">
        <div className="cp-theme-row">
          <div className="cp-theme-label">
            <Icon name={theme === "dark" ? "moon" : "sun"} size={19} />
            <span>{theme === "dark" ? "Dark mode" : "Light mode"}</span>
          </div>

          <button
            className={`cp-theme-switch ${theme === "dark" ? "is-dark" : ""}`}
            onClick={handleThemeToggle}
            aria-label="Toggle colour theme"
            type="button"
          >
            <span />
          </button>
        </div>

        <div className="cp-nav-divider"></div>

        <div className="cp-user-profile">
          <div className="cp-user-avatar">{initials}</div>

          <div className="cp-user-info">
            <strong>Citizen</strong>
            <span>{email}</span>
          </div>
        </div>

        <button
          className="cp-logout-button"
          onClick={handleLogout}
          disabled={loggingOut}
          type="button"
        >
          <Icon name="logout" size={19} />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>

      <div className="cp-sidebar-footer">
        <span>MADE FOR BETTER CITIES</span>
        <span>© 2026 CivicPulse</span>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile header */}
      <header className="cp-mobile-header" data-theme={theme}>
        <div className="cp-mobile-brand">
          <div className="cp-brand-symbol">
            <span></span><span></span><span></span><span></span>
          </div>
          <strong>Civic<span>Pulse</span></strong>
        </div>

        <button
          className="cp-mobile-menu-button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
          type="button"
        >
          <Icon name={mobileOpen ? "close" : "menu"} size={23} />
        </button>
      </header>

      {/* Desktop sidebar */}
      <aside className="cp-sidebar" data-theme={theme}>
        <NavigationContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="cp-mobile-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobile}
            />

            <motion.aside
              className="cp-mobile-drawer"
              data-theme={theme}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 27, stiffness: 240 }}
            >
              <div className="cp-drawer-top">
                <span>MENU</span>
                <button onClick={closeMobile} type="button">
                  <Icon name="close" />
                </button>
              </div>

              <NavigationContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
