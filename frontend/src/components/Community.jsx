// src/components/Community.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import Footer from "./Footer";



const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001";

const Community = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const feedRef = useRef(null);
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(null);

  // Helper to read token from possible storage locations
  const getAuthToken = () => {
    const direct = localStorage.getItem("token");
    if (direct) return direct;
    try {
      const artistRaw = localStorage.getItem("artist");
      if (artistRaw) {
        const parsed = JSON.parse(artistRaw);
        if (parsed && parsed.token) return parsed.token;
      }
    } catch (e) {}
    try {
      const userRaw = localStorage.getItem("user");
      if (userRaw) {
        const parsed = JSON.parse(userRaw);
        if (parsed && parsed.token) return parsed.token;
      }
    } catch (e) {}
    return null;
  };

  // format date nicely
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Robustly read current user from multiple storage places and server endpoints
  const readUserFromStorage = async () => {
    // 1) artist object (legacy)
    try {
      const artistRaw = localStorage.getItem("artist");
      if (artistRaw) {
        const parsed = JSON.parse(artistRaw);
        const id = parsed._id || parsed.id || parsed.userId || null;
        const name = parsed.name || parsed.userName || parsed.username || "Artist";
        setCurrentUser({ id, name, role: "Artist" });
        return;
      }
    } catch (e) {
      // ignore parse error
    }

    // 2) user object (some flows store user object)
    try {
      const userRaw = localStorage.getItem("user");
      if (userRaw) {
        const parsed = JSON.parse(userRaw);
        const id = parsed._id || parsed.id || parsed.userId || null;
        const name = parsed.name || parsed.userName || parsed.username || "User";
        const rawRole = parsed.role || (parsed.isArtist ? "Artist" : "Buyer") || "User";
        const role = ("" + rawRole).charAt(0).toUpperCase() + ("" + rawRole).slice(1).toLowerCase();
        setCurrentUser({ id, name, role });
        return;
      }
    } catch (e) {}

    // 3) userId only (legacy) - attempt to fetch `/api/v1/users/:id`
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      try {
        const token = getAuthToken();
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(`${API_BASE}/api/v1/users/${storedUserId}`, { headers });
        if (res.ok) {
          const data = await res.json();
          const id = data._id || data.id || storedUserId;
          const name = data.name || data.userName || data.username || "User";
          const rawRole = data.role || (data.isArtist ? "Artist" : "Buyer") || "User";
          const role = ("" + rawRole).charAt(0).toUpperCase() + ("" + rawRole).slice(1).toLowerCase();
          setCurrentUser({ id, name, role });
          return;
        }
      } catch (e) {
        // continue to token approach
      }
    }

    // 4) token available? call /users/me
    const token = getAuthToken();
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/api/v1/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const payload = data.user || data;
          const id = payload._id || payload.id || null;
          const name = payload.name || payload.userName || payload.username || "User";
          const rawRole = payload.role || (payload.isArtist ? "Artist" : "Buyer") || "User";
          const role = ("" + rawRole).charAt(0).toUpperCase() + ("" + rawRole).slice(1).toLowerCase();
          setCurrentUser({ id, name, role });
          return;
        } else {
          // If token invalid or expired, remove it to avoid repeated fails
          if (res.status === 401 || res.status === 403) {
            try { localStorage.removeItem("token"); } catch (e) {}
          }
        }
      } catch (e) {
        // ignore and fallback to null
      }
    }

    // nothing found
    setCurrentUser(null);
  };

  // initial load: user + posts
  useEffect(() => {
    (async () => {
      await readUserFromStorage();
    })();

    // fetch posts and sort newest-first
    fetch(`${API_BASE}/posts`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch posts");
        return res.json();
      })
      .then((data) => {
        const sorted = Array.isArray(data)
          ? data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          : [];
        setPosts(sorted);
      })
      .catch((err) => console.error("Error fetching posts:", err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePost = async () => {
    if (!currentUser) {
      alert("You must be logged in to post.");
      return;
    }
    if (!newPost.trim()) return;

    // Normalize role capitalization (Artist/Buyer/User)
    const normRole =
      (currentUser.role || "User").charAt(0).toUpperCase() +
      (currentUser.role || "User").slice(1).toLowerCase();

    const payload = {
      author: currentUser.name || "Anonymous",
      role: normRole,
      content: newPost.trim(),
      authorId: currentUser.id || undefined,
      // createdAt will primarily be set by server; optional here as fallback
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${API_BASE}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Failed to add post: ${res.status} ${txt}`);
      }
      const saved = await res.json();
      // Prepend to show latest at top
      setPosts((prev) => [saved, ...prev]);
      setNewPost("");
      if (feedRef.current) feedRef.current.scrollTop = 0;
    } catch (err) {
      console.error("Error posting:", err);
      alert(err.message || "Failed to post message");
    }
  };

  const handleLogout = () => {
    // preserve unrelated keys if you want, but here we clear auth-related items
    localStorage.removeItem("userId");
    localStorage.removeItem("artist");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setCurrentUser(null);
    navigate("/");
  };

  // Apply role filter
  const filteredPosts = filterRole === "All" ? posts : posts.filter((p) => p.role === filterRole);

  return (
    <div style={{ backgroundColor: "#fff", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      

      {/* Page Container */}
      <div className="container py-4" style={{ flex: 1 }}>
        {/* Post Form */}
        <div className="card shadow mb-4 p-3">
          <h4 style={{ color: "#2a2a2a" }}>Community Post</h4>
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder={currentUser ? `Share your thoughts, ${currentUser.name}...` : "Login to post a message"}
            className="form-control mb-3"
            style={{ minHeight: "80px", color: "#2a2a2a" }}
            disabled={!currentUser}
          />
          <button onClick={handlePost} className="btn text-white" style={{ backgroundColor: "#C48CB3" }} disabled={!currentUser || !newPost.trim()}>
            Post
          </button>
          {!currentUser && <p className="text-danger mt-2">Please login to post messages.</p>}
        </div>

        {/* Filter */}
        <div className="mb-3">
          <label className="fw-bold me-2">Filter by role:</label>
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="form-select w-auto d-inline-block">
            <option value="All">All</option>
            <option value="Artist">Artist</option>
            <option value="Buyer">Buyer</option>
          </select>
        </div>

        {/* Community Feed */}
        <div className="card shadow mb-4" style={{ border: "1px solid #1a1a1a", borderRadius: "12px", maxHeight: "400px", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <h4 style={{ color: "#black", backgroundColor: "#E5C9D7", padding: "15px", margin: 0 }}>Community Feed</h4>
          <div ref={feedRef} style={{ overflowY: "auto", padding: "15px", flex: 1, backgroundColor: "#fff" }}>
            {filteredPosts.length === 0 ? (
              <p>No posts yet. Be the first to share!</p>
            ) : (
              filteredPosts.map((post) => (
                <div key={post._id || post.id} className="card p-3 mb-3 shadow-sm" style={{ borderLeft: "5px solid #C48CB3", backgroundColor: "#fff" }}>
                  <h6 style={{ color: "#1a1a1a" }}>{post.authorName || post.author} ({post.role})</h6>
                  <p style={{ color: "#333" }}>{post.content}</p>
                  <small className="text-muted">{formatDate(post.createdAt)}</small>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Marketing & Promotion Advice */}
        <div
          className="card shadow p-4"
          style={{ border: "1px solid black", borderRadius: "12px" }}
        >
          <h4 style={{ color: "black" }}>📢 Marketing & Promotion Advice</h4>
          <ul>
            <li>Use Instagram & Behance to showcase your portfolio.</li>
            <li>Collaborate with local galleries for exposure.</li>
            <li>Offer discounts to first-time buyers.</li>
            <li>Network with other artists in this community.</li>
          </ul>
        </div>
      </div>

      <Footer/>
    </div>
  );
};

export default Community;
