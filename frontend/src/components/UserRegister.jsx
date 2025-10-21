import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap-icons/font/bootstrap-icons.css";
import Footer from "./Footer";
import "./loginRegister.css"

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1";

const UserRegister = () => {
  const [activeTab, setActiveTab] = useState("user");
  const [captchaText, setCaptchaText] = useState("");

  const [user, setUser] = useState({
    userName: "",
    userEmail: "",
    userPassword: "",
    captcha: "",
  });

  const [artist, setArtist] = useState({
    name: "",
    email: "",
    password: "",
    socialMedia: "",
    bio: "",
    captcha: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [formValid, setFormValid] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [showUserPassword, setShowUserPassword] = useState(false);
  const [showArtistPassword, setShowArtistPassword] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(""); // user | artist

  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const artistData = localStorage.getItem("artist");
    if (userId) {
      setIsLoggedIn(true);
      setRole("user");
    } else if (artistData) {
      setIsLoggedIn(true);
      setRole("artist");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("artist");
    setIsLoggedIn(false);
    setRole("");
    navigate("/");
  };

  const generateCaptcha = () =>
    Math.random().toString(36).substring(2, 7).toUpperCase();

  useEffect(() => setCaptchaText(generateCaptcha()), []);

  const refreshCaptcha = () => {
    setCaptchaText(generateCaptcha());
    if (activeTab === "user") setUser({ ...user, captcha: "" });
    else setArtist({ ...artist, captcha: "" });
    setErrors({});
    setFormValid(false);
    setTouched({});
  };

  const validate = () => {
    let newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    const passRegexUser =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*?]).{6,}$/;
    const passRegexArtist =
      /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!]).{6,28}$/;

    if (activeTab === "user") {
      if (!user.userName.trim()) newErrors.userName = "Name is required";
      else if (user.userName.length < 3)
        newErrors.userName = "At least 3 characters required";

      if (!user.userEmail.trim()) newErrors.userEmail = "Email is required";
      else if (!emailRegex.test(user.userEmail))
        newErrors.userEmail = "Invalid email format";

      if (!user.userPassword) newErrors.userPassword = "Password is required";
      else if (!passRegexUser.test(user.userPassword))
        newErrors.userPassword =
          "Password must have uppercase, lowercase, digit, special char, min 6 chars";

      if (!user.captcha) newErrors.captcha = "Captcha is required";
      // CASE-SENSITIVE CAPTCHA CHECK
      else if (user.captcha.trim() !== captchaText.trim())
        newErrors.captcha = "Captcha does not match";
    } else {
      if (!artist.name.trim()) newErrors.name = "Name is required";
      else if (artist.name.length < 3) newErrors.name = "At least 3 characters required";

      if (!artist.email.trim()) newErrors.email = "Email is required";
      else if (!emailRegex.test(artist.email)) newErrors.email = "Invalid email format";

      if (!artist.password) newErrors.password = "Password is required";
      else if (!passRegexArtist.test(artist.password))
        newErrors.password =
          "Password must have uppercase, lowercase, number & special char";

      if (!artist.captcha) newErrors.captcha = "Captcha is required";
      // CASE-SENSITIVE CAPTCHA CHECK
      else if (artist.captcha.trim() !== captchaText.trim())
        newErrors.captcha = "Captcha does not match";
    }

    setErrors(newErrors);
    setFormValid(Object.keys(newErrors).length === 0);
  };

  const handleUserChange = (e) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
    setTouched({ ...touched, [name]: true });
  };

  const handleArtistChange = (e) => {
    const { name, value } = e.target;
    setArtist({ ...artist, [name]: value });
    setTouched({ ...touched, [name]: true });
  };

  useEffect(() => validate(), [user, artist, activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    validate();
    if (!formValid) return;

    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Map frontend fields to backend expected shape
      let payload;
      if (activeTab === "user") {
        payload = {
          name: user.userName,
          email: user.userEmail,
          password: user.userPassword,
          role: "buyer", // or 'user' depending on backend; adjust if needed
        };
      } else {
        payload = {
          name: artist.name,
          email: artist.email,
          password: artist.password,
          socialMedia: artist.socialMedia ? [artist.socialMedia] : [],
          bio: artist.bio,
          role: "artist",
        };
      }

      const res = await axios.post(`${API_BASE}/auth/signup`, payload);

      setSuccessMessage("Registration successful!");
      setTimeout(() => {
        setSuccessMessage("");
        navigate("/login");
      }, 1200);
    } catch (err) {
      console.error("Signup error:", err);
      const serverMessage = err.response?.data?.message || err.response?.data || err.message;
      setErrorMessage(serverMessage || "Unable to register");
    }
  };

  return (
    <>
      <div className="loginRegister-page-image container-fluid d-flex justify-content-center align-items-center margin-auto" style={{ backgroundColor: "transparent", minHeight: "100vh", color: "#1a1a1a" }}>

        <div className="col-md-9 py-5">
          <div
            className="row shadow rounded overflow-hidden glass-form"
            style={{ margin: "20px" }}
          >
            <div className="col-md-6 d-none d-md-flex align-items-center justify-content-center" style={{}}>
              <img
                width={"70%"}
                src="register image.jpeg"
                alt="Register Illustration"
                className="img-fluid rounded"
              />
            </div>

            <div className="col-md-6 p-4" style={{}}>
              <h2 className="fw-bold text-center mb-4" style={{ color: "#1a1a1a" }}>
                {activeTab === "user" ? "User Registration" : "Artist Registration"}
              </h2>

              {/* Tabs */}
              <ul className="nav nav-pills justify-content-center mb-3">
                <li className="nav-item">
                  <button
                    className={`nav-link ${activeTab === "user" ? "active" : ""}`}
                    style={{
                      backgroundColor: activeTab === "user" ? "#1a1a1a" : "transparent",
                      color: activeTab === "user" ? "#fff" : "#1a1a1a",
                      borderRadius: "20px",
                    }}
                    onClick={() => setActiveTab("user")}
                  >
                    <i className="bi bi-person me-2"></i>User
                  </button>
                </li>
                <li className="nav-item ms-2">
                  <button
                    className={`nav-link ${activeTab === "artist" ? "active" : ""}`}
                    style={{
                      backgroundColor: activeTab === "artist" ? "#1a1a1a" : "transparent",
                      color: activeTab === "artist" ? "#fff" : "#1a1a1a",
                      borderRadius: "20px",
                    }}
                    onClick={() => setActiveTab("artist")}
                  >
                    <i className="bi bi-brush me-2"></i>Artist
                  </button>
                </li>
              </ul>

              <form onSubmit={handleSubmit}>
                {/* User or Artist Fields */}
                {activeTab === "user" && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Name</label>
                      <input
                        type="text"
                        className="form-control bg-light text-black border-secondary"
                        name="userName"
                        value={user.userName}
                        onChange={handleUserChange}
                        placeholder="Enter your name"
                      />
                      {touched.userName && errors.userName && (
                        <div className="text-danger">{errors.userName}</div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control bg-light text-black border-secondary"
                        name="userEmail"
                        value={user.userEmail}
                        onChange={handleUserChange}
                        placeholder="Enter your email"
                      />
                      {touched.userEmail && errors.userEmail && (
                        <div className="text-danger">{errors.userEmail}</div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Password</label>
                      <div className="input-group">
                        <input
                          type={showUserPassword ? "text" : "password"}
                          className="form-control bg-light text-black border-secondary"
                          name="userPassword"
                          value={user.userPassword}
                          onChange={handleUserChange}
                          placeholder="Enter password"
                        />
                        <button
                          type="button"
                          className="btn"
                          onClick={() => setShowUserPassword(!showUserPassword)}
                          style={{
                            backgroundColor: "#cbcbcbff",
                            color: "#1a1a1a",
                            border: "1px solid #ced4da",
                            padding: "0.45rem 0.7rem",
                            borderRadius: "0.375rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "none",
                          }}
                          aria-label={showUserPassword ? "Hide password" : "Show password"}
                        >
                          <i
                            className={`bi ${showUserPassword ? "bi-eye-slash" : "bi-eye"}`}
                            style={{ fontSize: "1.05rem", lineHeight: 1 }}
                          />
                        </button>
                      </div>
                    </div>
                    {touched.userPassword && errors.userPassword && (
                      <div className="text-danger">{errors.userPassword}</div>
                    )}
                  </>
                )}

                {activeTab === "artist" && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Name</label>
                      <input
                        type="text"
                        className="form-control bg-light text-black border-secondary"
                        name="name"
                        value={artist.name}
                        onChange={handleArtistChange}
                        placeholder="Enter artist name"
                      />
                      {touched.name && errors.name && (
                        <div className="text-danger">{errors.name}</div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control bg-light text-black border-secondary"
                        name="email"
                        value={artist.email}
                        onChange={handleArtistChange}
                        placeholder="Enter your email"
                      />
                      {touched.email && errors.email && (
                        <div className="text-danger">{errors.email}</div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Password</label>
                      <div className="input-group">
                        <input
                          type={showArtistPassword ? "text" : "password"}
                          className="form-control bg-light text-black border-secondary"
                          name="password"
                          value={artist.password}
                          onChange={handleArtistChange}
                          placeholder="Enter password"
                        />
                        <button
                          style={{
                            backgroundColor: "#cbcbcbff",
                            color: "#1a1a1a",
                            border: "1px solid #ced4da",
                            padding: "0.45rem 0.7rem",
                            borderRadius: "0.375rem",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "none",
                          }}
                          type="button"
                          className="btn btn-outline-light"
                          onClick={() => setShowArtistPassword(!showArtistPassword)}
                        >
                          <i className={`bi ${showArtistPassword ? "bi-eye-slash" : "bi-eye"}`} />
                        </button>
                      </div>
                      {touched.password && errors.password && (
                        <div className="text-danger">{errors.password}</div>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Social Media</label>
                      <input
                        type="text"
                        className="form-control bg-light text-black border-secondary"
                        name="socialMedia"
                        value={artist.socialMedia}
                        onChange={handleArtistChange}
                        placeholder="Enter social media link"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Bio</label>
                      <textarea
                        className="form-control bg-light text-black border-secondary"
                        rows="3"
                        name="bio"
                        value={artist.bio}
                        onChange={handleArtistChange}
                        placeholder="Write your bio"
                      />
                    </div>
                  </>
                )}

                {/* CAPTCHA */}
                <div className="mb-3">
                  <label className="form-label">Captcha</label>
                  <div className="d-flex align-items-center gap-2">
                    <input
                      type="text"
                      name="captcha"
                      className="form-control bg-light text-black border-secondary"
                      value={activeTab === "user" ? user.captcha : artist.captcha}
                      onChange={activeTab === "user" ? handleUserChange : handleArtistChange}
                    />
                    <div
                      className="p-2 fw-bold text-center"
                      style={{
                        backgroundColor: "#2a2a2a",
                        color: "#fff",
                        letterSpacing: "3px",
                        fontSize: "18px",
                        borderRadius: "5px",
                        minWidth: "100px",
                      }}
                    >
                      {captchaText}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ backgroundColor: "#2a2a2a", color: "#fff" }}
                      onClick={refreshCaptcha}
                    >
                      ↻
                    </button>
                  </div>
                  {touched.captcha && errors.captcha && (
                    <div className="text-danger">{errors.captcha}</div>
                  )}
                </div>

                <div className="text-center">
                  <button
                    type="submit"
                    className="btn btn-dark"
                    disabled={!formValid}
                    style={{ color: "white" }}
                  >
                    Register
                  </button>
                  {successMessage && <div className="text-success mt-2">{successMessage}</div>}
                  {errorMessage && <div className="text-danger mt-2">{errorMessage}</div>}
                </div>
              </form>

              <div className="text-center mt-3">
                <Link to="/login" style={{ textDecoration: "none", color: "#1a1a1a" }}>
                  Already registered? Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default UserRegister;
