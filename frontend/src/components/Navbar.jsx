import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState("");
  const navigate = useNavigate();

  const readAuthFromStorage = () => {
    // token-first (some flows store direct token), then stored artist/user
    const token = localStorage.getItem("token");
    const artistRaw = localStorage.getItem("artist");
    const userId = localStorage.getItem("userId");

    if (token) {
      setIsLoggedIn(true);
      // If artist object stored too, mark artist; otherwise unknown
      if (artistRaw) {
        try {
          const art = JSON.parse(artistRaw);
          if (art?.role === "artist" || art?.type === "artist" || art?.isArtist) {
            setRole("artist");
            return;
          }
        } catch (e) {
          // ignore parse
        }
      }
      // if token only, leave role empty (server-driven pages can still fetch /users/me)
      setRole("");
      return;
    }

    if (artistRaw) {
      setIsLoggedIn(true);
      setRole("artist");
      return;
    }

    if (userId) {
      setIsLoggedIn(true);
      setRole("user");
      return;
    }

    setIsLoggedIn(false);
    setRole("");
  };

  useEffect(() => {
    readAuthFromStorage();

    // keep state in sync if another tab changes auth
    const onStorage = (e) => {
      if (["token", "artist", "userId"].includes(e.key)) {
        readAuthFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);

    // NEW: listen to same-tab auth updates triggered by LoginPage (authChanged)
    const onAuthChanged = () => {
      readAuthFromStorage();
    };
    window.addEventListener("authChanged", onAuthChanged);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("authChanged", onAuthChanged);
    };
  }, []);

  const handleLogout = () => {
    // remove keys used across your app
    localStorage.removeItem("token");
    localStorage.removeItem("artist");
    localStorage.removeItem("userId");
    // any other keys you use (optional)
    // localStorage.removeItem("user");

    // remove axios default header
    if (axios && axios.defaults && axios.defaults.headers) {
      delete axios.defaults.headers.common["Authorization"];
    }

    // update local state then navigate and reload to fully reset UI/state
    setIsLoggedIn(false);
    setRole("");
    // navigate to home first, then force reload to ensure all state cleared
    navigate("/");
    // small timeout gives Router a moment to navigate — still immediate reload so app clears
    window.location.reload();
  };

  return (
    <nav className="navbar-arthub navbar navbar-expand-lg" 
    style={{ }}>
      <div className="container">
        <div
          className="navbar-brand fw-bold"
          style={{
            fontFamily: "'Cinzel Decorative', serif",
            fontWeight: "600",
            fontSize: "2rem",
            letterSpacing: "1px",
            color: "black",
          }}
        >
          <Link to="/" className="nav-link fw-semibold text-white">
                Arthub
              </Link>
        </div>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
          aria-controls="navMenu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="fs-5 collapse navbar-collapse justify-content-start" id="navMenu">
          <ul className="navbar-nav">
    
            <li className="nav-item">
              <Link to="/art-category" className="nav-link fw-semibold text-white">
                <i className="bi bi-collection me-2"></i>Browse
              </Link>
            </li>
          </ul>
        </div>

        <div className="fs-5 collapse navbar-collapse justify-content-end" id="navMenu">
          <ul className="navbar-nav">
            {!isLoggedIn ? (
              <>
                <li className="nav-item">
                  <Link to="/login" className="nav-link fw-semibold text-white">
                    <i className="bi bi-box-arrow-in-right me-1"></i>Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/register" className="nav-link fw-semibold text-white">
                    <i className="bi bi-person-plus-fill me-1"></i>Register
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  {/* if you prefer separate artist/profile routes, change logic below */}
                  <Link to={role === "artist" ? "/user-profile" : "/user-profile"} className="nav-link fw-semibold text-white">
                    <i className="bi bi-person-circle me-1"></i>Profile
                  </Link>
                </li>

                <li className="nav-item">
                  <button
                    onClick={handleLogout}
                    className="btn nav-link fw-semibold text-white"
                    style={{ background: "none", border: "none" }}
                  >
                    <i className="bi bi-box-arrow-right me-1"></i>Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
