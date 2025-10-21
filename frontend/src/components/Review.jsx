// src/components/Review.jsx
import React, { useState } from "react";
import { useNavigate, useParams, Link, useLocation } from "react-router-dom";
import axios from "axios";
import "bootstrap-icons/font/bootstrap-icons.css";
import Footer from "./Footer";

const API_ROOT = process.env.REACT_APP_API_URL || "http://localhost:5001";

export default function Review() {
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Try multiple ways to obtain productId
  const paramProductId = params?.productId;
  const stateProductId = location?.state?.productId;
  const queryProductId = new URLSearchParams(location.search).get("productId");
  const productId = paramProductId || stateProductId || queryProductId;

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const maxChars = 1000;

  // Debug: show where productId came from in console
  console.log("Review page productId:", { paramProductId, stateProductId, queryProductId, final: productId });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Basic client-side validation
    if (!productId) {
      setError("Missing product id — cannot submit review. Make sure you landed on this page from a purchase or the product link.");
      return;
    }
    if (rating < 1) return setError("Please select a rating.");
    if (comment.trim().length < 10) return setError("Comment must be at least 10 characters.");

    try {
      setSubmitting(true);

      const payload = {
        productId,
        rating: Number(rating),
        title: (title || "").trim(),
        comment: (comment || "").trim(),
        name: (name || "Anonymous").trim() || "Anonymous",
      };

      const res = await axios.post(`${API_ROOT}/reviews`, payload, {
        headers: { "Content-Type": "application/json" },
        // If your backend requires auth for reviews, include token:
        // headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      // success response expected from reviewController: 201 + body
      if (res && (res.status === 200 || res.status === 201)) {
        setSuccess("✅ Thanks! Your review has been submitted.");
        setTitle("");
        setComment("");
        setName("");
        setRating(0);
        setHover(0);
        // optional: show alert then redirect
        setTimeout(() => {
          navigate("/"); // change to product page if you have one
        }, 1500);
      } else {
        console.warn("Unexpected review response:", res);
        setError("❌ Could not submit review. Please try again.");
      }
    } catch (err) {
      console.error("Review submit error:", err);
      // show helpful backend message if present
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.response?.data ||
        err?.message;
      setError(`❌ Could not submit review. ${backendMsg || "Please try again."}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      

      <div className="container py-5" style={{ maxWidth: "600px" }}>
        <h2 className="mb-4 text-center" style={{ color: "#7f6269" }}>
          Write a Review
        </h2>

        <form onSubmit={handleSubmit} className="card shadow-sm p-4 border-0">
          {/* Rating */}
          <div className="mb-3 text-center">
            <label className="form-label d-block">Your Rating</label>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                className="btn btn-link p-0 mx-1"
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(star)}
                style={{ textDecoration: "none", fontSize: "2rem", lineHeight: 1 }}
              >
                <span style={{ color: (hover || rating) >= star ? "#f5a623" : "#d2d6dc" }}>★</span>
              </button>
            ))}
            {rating > 0 && <span className="ms-2 text-muted">{rating}/5</span>}
          </div>

          {/* Title */}
          <div className="mb-3">
            <label className="form-label">Review Title (optional)</label>
            <input type="text" className="form-control" placeholder="e.g., Excellent quality" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
          </div>

          {/* Comment */}
          <div className="mb-3">
            <label className="form-label">Your Review</label>
            <textarea className="form-control" rows={5} placeholder="Share details about product quality, delivery, etc." value={comment} onChange={(e) => setComment(e.target.value)} maxLength={maxChars} required />
            <div className="form-text">{comment.length}/{maxChars} characters</div>
          </div>

          {/* Name */}
          <div className="mb-3">
            <label className="form-label">Your Name (optional)</label>
            <input type="text" className="form-control" placeholder="Your display name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </div>

          {/* Status */}
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <button type="submit" className="btn w-100" style={{ backgroundColor: "#7f6269", color: "#fff" }} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>
      <Footer/>
    </>
  );
}
