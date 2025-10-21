import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios"
import Footer from "./Footer";
import "./loginRegister.css"

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1";

const LoginPage = () => {
  const [role, setRole] = useState("user"); // "user" or "artist"
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    let tempErrors = {};
    if (!form.email) tempErrors.email = "Email is required";
    if (!form.password) tempErrors.password = "Password is required";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

   const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage("");

    if (!validate()) return;

    try {
      const res = await axios.post(`${API_BASE}/auth/login`, {
        email: form.email,
        password: form.password,
      });

      const body = res.data || {};
      // token may be at res.data.token or res.data.data.token
      const token = body.token || (body.data && body.data.token) || null;
      // user object may be at body.data or body.user or body
      const userObj = body.data || body.user || (body.success ? body : null);

      // persist token (if any) and set axios header
      if (token) {
        localStorage.setItem("token", token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        // notify same-tab listeners that auth changed
        window.dispatchEvent(new Event("authChanged"));
      }

      // If backend sent user object with role, use it to decide redirect/storage
      if (userObj && typeof userObj === "object") {
        const roleFromServer = userObj.role || userObj.userRole || userObj.type;

        if (roleFromServer === "artist" || roleFromServer === "Artist") {
          localStorage.setItem("artist", JSON.stringify(userObj));
          // notify same-tab listeners
          window.dispatchEvent(new Event("authChanged"));

          setSuccessMessage("Artist login successful — redirecting...");
          setTimeout(() => navigate("/user-profile"), 900);
          return;
        } else {
          // default to buyer/user behavior
          const userId = userObj._id || userObj.id || JSON.stringify(userObj);
          localStorage.setItem("userId", userId);
          // notify same-tab listeners
          window.dispatchEvent(new Event("authChanged"));

          setSuccessMessage("Login successful — redirecting...");
          setTimeout(() => navigate("/art-category"), 900);
          return;
        }
      }

      // If server returned only a boolean success + message (no user object), handle gracefully
      if (body.success) {
        setSuccessMessage("Login successful!");
        // fallback redirect to art-category
        setTimeout(() => {
          // optionally notify (if you set any storage here in other flows)
          window.dispatchEvent(new Event("authChanged"));
          navigate("/art-category");
        }, 800);
      } else {
        // server replied but not successful
        const serverMsg = body.message || "Invalid email or password";
        setErrors({ login: serverMsg });
      }
    } catch (err) {
      console.error("Login error:", err);
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Server error. Please try again later.";
      setErrors({ login: serverMessage });
    }
  };

  return (

    <>   
     <div className="loginRegister-page-image" style={{ minHeight: "100vh", color: "#1a1a1a" }}>
      

      {/* Main */}
      <div
        className="d-flex flex-column align-items-center"
        style={{ minHeight: "70vh",paddingTop: "100px" }}
      >
        <div
          className="card shadow p-4"
          style={{
            maxWidth: "420px",
            width: "100%",
            border: "1px solid #1a1a1a",
            backgroundColor: "#fff",
          }}
        >
          {/* Tabs */}
          <div className="d-flex justify-content-around mb-3">
            <button
              className={`btn ${role === "user" ? "btn-dark" : "btn-outline-dark"} w-50 me-1`}
              style={{ backgroundColor: role === "user" ? "#1a1a1a" : "transparent", color: role === "user" ? "#fff" : "#1a1a1a" }}
              onClick={() => setRole("user")}
            >
              <i className="bi bi-person-fill me-1"></i>User
            </button>
            <button
              className={`btn ${role === "artist" ? "btn-dark" : "btn-outline-dark"} w-50 ms-1`}
              style={{ backgroundColor: role === "artist" ? "#1a1a1a" : "transparent", color: role === "artist" ? "#fff" : "#1a1a1a" }}
              onClick={() => setRole("artist")}
            >
              <i className="bi bi-brush-fill me-1"></i>Artist
            </button>
          </div>

          {/* Heading */}
          <h3 className="text-center m-3" style={{ color: "#1a1a1a" }}>
            {role === "user" ? "User Login" : "Artist Login"}
          </h3>

          {/* Error / Success Messages */}
          {errors.login && <div className="alert alert-danger">{errors.login}</div>}
          {successMessage && <div className="alert alert-success">{successMessage}</div>}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                className="form-control bg-light text-black border-secondary"
                id="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
              {role === "artist" && errors.email && (
                <small className="text-danger">{errors.email}</small>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control bg-light text-black border-secondary"
                id="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
              />
              {role === "artist" && errors.password && (
                <small className="text-danger">{errors.password}</small>
              )}
            </div>

            <button
              type="submit"
              className="btn w-100"
              style={{ backgroundColor: "#1a1a1a", color: "#fff" }}
            >
              <i className="bi bi-box-arrow-in-right me-1"></i>
              Login
            </button>
          </form>

          {/* Register Links */}
          <div className="text-center mt-3">
            {role === "user" ? (
              <Link to="/register" style={{ textDecoration: "none", color: "#1a1a1a" }}>
                Not a user? Register
              </Link>
            ) : (
              <Link to="/register" style={{ textDecoration: "none", color: "#1a1a1a" }}>
                Not Registered? Register Here
              </Link>
            )}
          </div>
        </div>
      </div>

    </div>
      <Footer/>
    </>

  );
};

export default LoginPage;
