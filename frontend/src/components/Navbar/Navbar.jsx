
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sun, Moon, Menu, X, ChevronDown,
  ArrowUpRight
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import "./Navbar.css";

const moreLinks = [
  { name: "Terms & Conditions", path: "/terms" },
  { name: "Privacy Policy", path: "/privacy" },
  { name: "Contact", path: "/contact" },
];

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const closeMenu = () => {
    setMobileOpen(false);
    setMoreOpen(false);
  };

  const navClass = ({ isActive }) =>
    `nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="navbar">
      <div className="navbar-container">

        {/* LOGO */}
        <Link to="/" className="brand" onClick={closeMenu}>
          <div className="brand-icon">
            <svg viewBox="0 0 48 48" fill="none">
              <path
                d="M7 25H14L19 13L26 35L32 20L36 25H42"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="5" r="2.5" fill="currentColor"/>
            </svg>
          </div>

          <span className="brand-name">
            Civic<span>Pulse</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="desktop-nav">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>

          <NavLink to="/about" className={navClass}>
            About
          </NavLink>

          <NavLink to="/technology" className={navClass}>
            Technology
          </NavLink>

          {/* MORE DROPDOWN */}
          <div
            className="nav-dropdown"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              className={`nav-link dropdown-trigger ${moreOpen ? "active" : ""}`}
              onClick={() => setMoreOpen(!moreOpen)}
              aria-expanded={moreOpen}
            >
              More
              <ChevronDown
                size={15}
                className={moreOpen ? "chevron-open" : ""}
              />
            </button>

            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  className="dropdown-menu"
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                >
                  {moreLinks.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className="dropdown-item"
                      onClick={closeMenu}
                    >
                      {item.name}
                      <ArrowUpRight size={14}/>
                    </NavLink>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="navbar-actions">

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle colour theme"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                transition={{ duration: 0.2 }}
              >
                {theme === "dark" ? <Sun size={19}/> : <Moon size={19}/>}
              </motion.span>
            </AnimatePresence>
          </button>

          <Link to="/login" className="login-btn">
            Login
          </Link>

          <Link to="/signup" className="signup-btn">
            Sign up <ArrowUpRight size={15}/>
          </Link>

        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={25}/> : <Menu size={25}/>}
        </button>

      </div>

      {/* MOBILE NAVIGATION */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/about" onClick={closeMenu}>About</NavLink>
            <NavLink to="/technology" onClick={closeMenu}>Technology</NavLink>

            <button
              className="mobile-more-trigger"
              onClick={() => setMoreOpen(!moreOpen)}
            >
              More
              <ChevronDown size={16}/>
            </button>

            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  className="mobile-submenu"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  {moreLinks.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={closeMenu}
                    >
                      {item.name}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mobile-actions">
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link
                to="/signup"
                className="signup-btn"
                onClick={closeMenu}
              >
                Create account <ArrowUpRight size={15}/>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
