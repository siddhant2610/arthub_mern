// src/components/UserProfile.jsx

import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { Link, useNavigate } from "react-router-dom";
import Footer from "./Footer";
import "./UserProfile.css";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1";

/**
 * Helper: convert an artwork image path returned by server into a full URL the browser can load.
 * - Accepts absolute URLs (returns them unchanged).
 * - Accepts paths like "/uploads/..." or "uploads/..." and prefixes server origin.
 */
function getImageUrl(imgPath) {
  if (!imgPath) return "";
  if (typeof imgPath !== "string") return "";

  const trimmed = imgPath.trim();

  // absolute URL?
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;

  // relative path starting with slash or without
  // API_BASE is like http://localhost:5001/api/v1 -> remove '/api/v1' to get server root
  const serverRoot = API_BASE.replace(/\/api\/v1\/?$/, "");
  if (trimmed.startsWith("/")) return `${serverRoot}${trimmed}`;
  return `${serverRoot}/${trimmed}`;
}

const UserProfile = () => {
  const [user, setUser] = useState(null); // unified user object for buyer or artist
  const [role, setRole] = useState(""); // "artist" | "buyer"
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // artist-specific
  const [artworks, setArtworks] = useState([]);
  const [newArtwork, setNewArtwork] = useState({
    title: "",
    description: "",
    medium: "",
    style: "",
    price: "",
    // previews (blob URLs) for UI
    imagesPreviews: [],
    // file objects to send to server
    imagesFiles: [],
  });

  // buyer-specific
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    console.log("Artworks updated");
    console.log("Logging artworks ", artworks);
  }, [artworks]);

  // track which image index is shown for each artwork: { [artId]: index }
  const [imageIndices, setImageIndices] = useState({});

  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState(null);
  const [portfolioFileFile, setPortfolioFileFile] = useState(null);
  const [portfolioPreview, setPortfolioPreview] = useState(null);

  const navigate = useNavigate();

  // Ensure axios has Authorization header if token exists in localStorage (various possible places)
  const ensureAuthHeaderFromStorage = () => {
    const token = localStorage.getItem("token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      return;
    }
    // fallback: sometimes token stored in artist or user object
    try {
      const artRaw = localStorage.getItem("artist");
      if (artRaw) {
        const parsed = JSON.parse(artRaw);
        if (parsed && parsed.token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${parsed.token}`;
          return;
        }
      }
    } catch (e) {
      // ignore parse error
    }
    try {
      const usrRaw = localStorage.getItem("user");
      if (usrRaw) {
        const parsed = JSON.parse(usrRaw);
        if (parsed && parsed.token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${parsed.token}`;
          return;
        }
      }
    } catch (e) { }
  };

  useEffect(() => {
    ensureAuthHeaderFromStorage();

    // Try to fetch the authenticated user's profile via /users/me
    const fetchMe = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/users/me`);
        // controller may return { success:true, user } or just user
        const payload = res.data && (res.data.user || res.data);
        const normalized = payload.user ? payload.user : payload;
        setUser(normalized);

        const roleFromServer =
          normalized.role || normalized.type || (normalized.isArtist ? "artist" : undefined);
        const normalizedRole =
          roleFromServer === "artist" || roleFromServer === "Artist" ? "artist" : "buyer";
        setRole(normalizedRole);

        if (normalizedRole === "artist") {
          fetchArtworks(normalized._id || normalized.id);
        } else {
          fetchOrders(normalized._id || normalized.id);
        }
      } catch (err) {
        // fallback: use localStorage-only flow (legacy)
        const storedArtist = localStorage.getItem("artist");
        const storedUserId = localStorage.getItem("userId");
        if (storedArtist) {
          try {
            const parsed = JSON.parse(storedArtist);
            setUser(parsed);
            setRole("artist");
            fetchArtworks(parsed._id || parsed.id || parsed.userId);
          } catch (e) {
            console.error("Failed to parse stored artist", e);
          }
        } else if (storedUserId) {
          setRole("buyer");
          fetchOrders(storedUserId);
          setUser({ _id: storedUserId, name: "User", email: "" });
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // fetch artworks for artist (handles possible return shapes)
  const fetchArtworks = async (artistId) => {
    if (!artistId) return;
    try {
      // ${API_BASE}/artworks?artistId=${artistId}
      const res = await axios.get(`${API_BASE}/artworks/${artistId}`);
      console.log('Checking result in response ', res.data.art);
      //  if (!res.data) return setArtworks([]);
      //  if (Array.isArray(res.data)) return setArtworks(res.data);
      //  if (Array.isArray(res.data.results)) return setArtworks(res.data.results);
      //  if (Array.isArray(res.data.artworks)) return setArtworks(res.data.artworks);
      // if server returned object with nested artwork, try common keys
      //  return
      setArtworks(res.data.art);
      console.log("After setting art ", artworks);
    } catch (err) {
      console.warn("Error fetching artworks:", err);
      setArtworks([]);
    }
  };

  // fetch orders for buyer
  const fetchOrders = async (userId) => {
    if (!userId) return;
    try {
      let res = await axios.get(`${API_BASE}/orders?buyerId=${userId}`);
      if (!res.data || (Array.isArray(res.data) && res.data.length === 0)) {
        res = await axios.get(`${API_BASE}/orders?userId=${userId}`);
      }
      if (!res.data) return setOrders([]);
      // handle different response shapes
      if (Array.isArray(res.data)) return setOrders(res.data);
      if (Array.isArray(res.data.orders)) return setOrders(res.data.orders);
      if (Array.isArray(res.data.results)) return setOrders(res.data.results);
      // if server wraps orders in { success:true, orders: [...] } or returns array directly
      return setOrders(res.data.orders || res.data);
    } catch (err) {
      console.warn("Failed to fetch orders:", err);
      setOrders([]);
    }
  };

  // profile handlers
  const handleProfileChange = (e) => setUser({ ...user, [e.target.name]: e.target.value });

  const handleProfilePicChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicFile(file);
      setProfilePicPreview(URL.createObjectURL(file));
      setUser((prev) => ({ ...prev, profilePicture: URL.createObjectURL(file) }));
    }
  };

  const handlePortfolioChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPortfolioFileFile(file);
      setPortfolioPreview(file.name);
      setUser((prev) => ({ ...prev, portfolioFileName: file.name }));
    }
  };

  // Update using PUT /users/me (primary). If 401, try PUT /users/:id fallback.
  const handleProfileUpdate = async () => {
    if (!user) return;
    try {
      const form = new FormData();
      form.append('name', user.name || '');
      form.append('email', user.email || '');
      if (user.password) form.append('password', user.password);
      if (user.bio !== undefined) form.append('bio', user.bio);

      const sm = user.socialMedia;
      if (Array.isArray(sm)) {
        form.append('socialMedia', JSON.stringify(sm));
      } else if (typeof sm === 'string') {
        form.append('socialMedia', sm);
      }
      if (profilePicFile) {
        form.append('profilePicture', profilePicFile);
      }
      if (portfolioFileFile) {
        form.append('portfolio', portfolioFileFile);
      }

      ensureAuthHeaderFromStorage();

      const res = await axios.put(`${API_BASE}/users/me`, form, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const updated = res.data && (res.data.user || res.data);
      setUser(updated);
      if (role === "artist") localStorage.setItem("artist", JSON.stringify(updated));
      alert("Profile updated successfully!");
      setEditing(false);

      setProfilePicFile(null);
      setPortfolioFileFile(null);
      setProfilePicPreview(null);
      setPortfolioPreview(null);

      return;
    } catch (err) {
      console.warn("PUT /users/me failed:", err?.response?.status, err?.message);
      // fallback: try PUT /users/:id
      if (err?.response?.status === 401) {
        const id = user._id || user.id || localStorage.getItem("userId");
        if (id) {
          try {
            const res2 = await axios.put(`${API_BASE}/users/${id}`, user);
            const updated2 = res2.data && (res2.data.user || res2.data);
            setUser(updated2);
            if (role === "artist") localStorage.setItem("artist", JSON.stringify(updated2));
            alert("Profile updated (via fallback) successfully!");
            setEditing(false);
            return;
          } catch (err2) {
            console.error("Fallback update failed:", err2);
            alert(err2.response?.data?.message || "Update failed (fallback)");
            return;
          }
        }
      }
      alert(err.response?.data?.message || "Failed to update profile.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("artist");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
    navigate("/");
    window.location.reload();
  };

  // Artwork handlers (artist only)
  const handleArtworkChange = (e) =>
    setNewArtwork({ ...newArtwork, [e.target.name]: e.target.value });

  // store both files (imagesFiles) and previews (imagesPreviews)
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const previews = files.map((file) => URL.createObjectURL(file));
    setNewArtwork((prev) => ({
      ...prev,
      imagesFiles: [...prev.imagesFiles, ...files],
      imagesPreviews: [...prev.imagesPreviews, ...previews],
    }));
  };

  const clearArtworkFormFiles = () => {
    setNewArtwork((prev) => ({ ...prev, imagesFiles: [], imagesPreviews: [] }));
    const el = document.getElementById("artworkFileInput");
    if (el) el.value = "";
  };

  // upload as multipart/form-data so server receives req.files (upload middleware)
  const handleArtworkUpload = async () => {
    if (!user) return alert("No artist information available.");
    if (
      !newArtwork.title ||
      !newArtwork.description ||
      !newArtwork.medium ||
      !newArtwork.style ||
      !newArtwork.price ||
      newArtwork.imagesFiles.length === 0
    ) {
      return alert("Please fill all required fields and upload at least one image.");
    }

    const formData = new FormData();
    formData.append("title", newArtwork.title);
    formData.append("description", newArtwork.description);
    formData.append("medium", newArtwork.medium);
    formData.append("style", newArtwork.style);
    formData.append("price", newArtwork.price);

    newArtwork.imagesFiles.forEach((file) => {
      formData.append("images", file);
    });

    try {
      const res = await axios.post(`${API_BASE}/artworks`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      // server may return created artwork in res.data.artwork or res.data
      const created = (res.data && (res.data.artwork || res.data)) || null;
      // refresh artworks list from server (reliable)
      const artistId = user._id || user.id || user.userId;
      await fetchArtworks(artistId);
      // reset
      setNewArtwork({
        title: "",
        description: "",
        medium: "",
        style: "",
        price: "",
        imagesPreviews: [],
        imagesFiles: [],
      });
      clearArtworkFormFiles();
      alert("New artwork uploaded!");
    } catch (err) {
      console.error("Error uploading artwork:", err);
      alert(err.response?.data?.message || "Failed to upload artwork.");
    }
  };

  // helper to move image index for a specific artwork
  const changeImageIndex = (artId, delta, imagesLength) => {
    setImageIndices((prev) => {
      const cur = prev[artId] || 0;
      let next = cur + delta;
      if (next < 0) next = imagesLength - 1;
      if (next >= imagesLength) next = 0;
      return { ...prev, [artId]: next };
    });
  };

  // helper to normalize artwork image array for an artwork object
  const normalizeArtworkImages = (art) => {
    let rawImages = [];
    if (!art) return [];
    if (Array.isArray(art.image) && art.image.length > 0) rawImages = art.image;
    else if (Array.isArray(art.images) && art.images.length > 0) rawImages = art.images;
    else if (art.image && typeof art.image === "string" && art.image.trim()) rawImages = [art.image];
    else if (art.imageUrl && typeof art.imageUrl === "string" && art.imageUrl.trim()) rawImages = [art.imageUrl];
    else rawImages = [];
    return rawImages;
  };

  if (loading) return <p>Loading profile...</p>;
  if (!user)
    return (
      <div style={{ padding: 40 }}>
        <p>No user found. Please log in.</p>
        <Link to="/login" className="btn btn-dark">
          Go to login
        </Link>
      </div>
    );

  //  console.log("Checking artworks before rednereing ",artworks)

  return (
    <div style={{ backgroundColor: "white", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* --- PROFILE --- */}
      <div className="container" style={{ padding: "30px", flex: 1 }}>
        <div className="card shadow p-4 mb-4" style={{ border: "none", borderRadius: "12px" }}>
          <h3 className="mb-3" style={{ color: "#1a1a1a" }}>{role === "artist" ? "🎨 Artist Profile" : "👤 User Profile"}</h3>

          <div className="d-flex align-items-start">
            <div style={{ textAlign: "center", marginRight: 30 }}>
              <img
                src={profilePicPreview || getImageUrl(user.profilePicture) || getImageUrl(user.profilePic) || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                alt="Profile"
                style={{ width: 140, height: 140, borderRadius: "50%", objectFit: "cover", border: "5px solid  #d371a2ff " }}
              />
              {editing && (
                <div className="mt-2">
                  <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Profile Picture</label>
                  <input type="file" accept="image/*" onChange={handleProfilePicChange} className="form-control" />
                </div>
              )}
            </div>

            <div style={{ flex: 1 }}>
              {editing ? (
                <>
                  <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Name</label>
                  <input type="text" name="name" value={user.name || ""} onChange={handleProfileChange} className="form-control mb-3" placeholder="Enter name" />

                  <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Email</label>
                  <input type="email" name="email" value={user.email || ""} onChange={handleProfileChange} className="form-control mb-3" placeholder="Enter email" />

                  {/* <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Password</label>
                <input type="password" name="password" value={user.password || ""} onChange={handleProfileChange} className="form-control mb-3" placeholder="Enter password" /> */}

                  <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Social Media</label>
                  <input type="text" name="socialMedia" value={user.socialMedia || ""} onChange={handleProfileChange} className="form-control mb-3" placeholder="Social media link (comma separated if multiple)" />

                  {role === "artist" && (
                    <>
                      <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Artist Bio</label>
                      <textarea name="bio" value={user.bio || ""} onChange={handleProfileChange} className="form-control mb-3" placeholder="Write your bio" style={{ minHeight: 100 }} />
                      <label className="form-label fw-bold" style={{ color: "#1a1a1a" }}>Portfolio (PDF/DOC)</label>
                      <input type="file" accept=".pdf,.doc,.docx" className="form-control mb-3" onChange={handlePortfolioChange} />
                      {portfolioPreview && <small className="text-muted">Selected: {portfolioPreview}</small>}
                    </>
                  )}

                  <div className="mt-2">
                    <button className="btn text-white me-2" style={{ backgroundColor: "#1a1a1a" }} onClick={handleProfileUpdate}>Save</button>
                    <button className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <h3 style={{ color: "#1a1a1a" }}>{user.name}</h3>
                  <p><strong>Email:</strong> {user.email}</p>
                  {user.socialMedia && <p><strong>Social Media:</strong> {Array.isArray(user.socialMedia) ? user.socialMedia.join(", ") : user.socialMedia}</p>}
                  {role === "artist" && user.bio && <p><strong>Bio:</strong> {user.bio}</p>}
                  {role === "artist" && user.portfolio && (
                    <p><strong>Portfolio:</strong> <a href={getImageUrl(user.portfolio)} target="_blank" rel="noreferrer">Download</a></p>
                  )}
                  <div className="mb-3">
                    <button className="community-button btn me-2">
                      <Link style={{ textDecoration: "none", color: "black" }} to="/community">💬 Community</Link>
                    </button>
                    <button className="editProfile-button btn  me-2" onClick={() => setEditing(true)}>
                      ✏️ Edit Profile
                    </button>

                    {/* NEW: Inventory button visible to artists */}
                    {role === "artist" && (
                      <button
                        className="inventoryButton btn me-2"
                        onClick={() => {
                          // navigate to artist's inventory dashboard
                          navigate("/inventry");
                        }}
                      >
                        📦 Inventory
                      </button>
                    )}
                    {/* <button className="logoutButton btn btn-outline-danger"
                      onClick={handleLogout}>🚪 Logout
                    </button> */}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Conditional: Artist -> Artworks; Buyer -> Orders */}
        {role === "artist" ? (
          <div className="card shadow p-4" style={{border:'none', borderRadius: "12px" }}>
            <h4 style={{ color: "#1a1a1a" }}>My Artworks</h4>
            <div className="row mt-3">
              {
                artworks?.map((art) => {
                  const artId = art._id || art.id;

                  // normalize image sources into an array (handle multiple possible field names)
                  let rawImages = [];
                  if (Array.isArray(art.image) && art.image.length > 0) rawImages = art.image;
                  else if (Array.isArray(art.images) && art.images.length > 0) rawImages = art.images;
                  else if (art.image && typeof art.image === "string" && art.image.trim()) rawImages = [art.image];
                  else if (art.imageUrl && typeof art.imageUrl === "string" && art.imageUrl.trim()) rawImages = [art.imageUrl];
                  else rawImages = [];

                  // convert raw paths to display URLs (fall back to placeholder)
                  const displayUrls = rawImages.length
                    ? rawImages.map((r) => getImageUrl(r) || "https://via.placeholder.com/400x300?text=No+Image")
                    : ["https://via.placeholder.com/400x300?text=No+Image"];

                  const currentIndex = imageIndices[artId] || 0;
                  const currentSrc = displayUrls[currentIndex] || displayUrls[0];

                  return (
                    <div className="col-md-4 mb-3" key={artId}>
                      <div className="card h-100 shadow-sm" style={{ position: 'relative' }}>
                        <div style={{ position: 'relative', overflow: 'hidden' }}>
                          <img
                            src={currentSrc}
                            alt={art.title || "Artwork"}
                            className="card-img-top"
                            style={{ height: 200, objectFit: "fill", width: "100%" }}
                            onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/400x300?text=No+Image"; }}
                          />

                          {/* LEFT ARROW */}
                          {displayUrls.length > 1 && (
                            <button
                              onClick={(e) => { e.stopPropagation(); changeImageIndex(artId, -1, displayUrls.length); }}
                              style={{
                                position: 'absolute',
                                left: 8,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'rgba(0,0,0,0.5)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '50%',
                                width: 36,
                                height: 36,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 3,
                              }}
                              aria-label="previous image"
                            >
                              <i className="bi bi-chevron-left" />
                            </button>
                          )}

                          {/* RIGHT ARROW */}
                          {displayUrls.length > 1 && (
                            <button
                              onClick={(e) => { e.stopPropagation(); changeImageIndex(artId, 1, displayUrls.length); }}
                              style={{
                                position: 'absolute',
                                right: 8,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'rgba(0,0,0,0.5)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '50%',
                                width: 36,
                                height: 36,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 3,
                              }}
                              aria-label="next image"
                            >
                              <i className="bi bi-chevron-right" />
                            </button>
                          )}

                          {/* small indicator dots */}
                          {displayUrls.length > 1 && (
                            <div style={{
                              position: 'absolute',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              bottom: 8,
                              display: 'flex',
                              gap: 6,
                              zIndex: 3,
                            }}>
                              {displayUrls.map((_, idx) => (
                                <div key={idx} style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  background: idx === currentIndex ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.45)',
                                  boxShadow: '0 0 2px rgba(0,0,0,0.3)',
                                }} />
                              ))}
                            </div>
                          )}
                        </div>

                        <div style={{ backgroundColor: "#e5c9d7" }} className="card-body">
                          <h5 className="card-title">{art.title}</h5>
                          <p className="card-text">{art.description}</p>
                          <p className="text-muted"><strong>Medium:</strong> {art.medium} | <strong>Style:</strong> {art.style}</p>
                          <p className="card-text text-muted">{art.price}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Upload new artwork */}
            <div className="mt-4">
              <h5 style={{ color: "#1a1a1a" }}>Upload New Artwork</h5>
              <input type="text" name="title" value={newArtwork.title} onChange={handleArtworkChange} placeholder="Artwork title" className="form-control mb-2" />
              <textarea name="description" value={newArtwork.description} onChange={handleArtworkChange} placeholder="Artwork description" className="form-control mb-2" />
              <select name="medium" value={newArtwork.medium} onChange={handleArtworkChange} className="form-control mb-2">
                <option value="">Select Medium</option>
                <option value="Oil">Oil</option>
                <option value="Watercolor">Watercolor</option>
                <option value="Acrylic">Acrylic</option>
                <option value="Digital">Digital</option>
                <option value="Other">Other</option>
              </select>
              <select name="style" value={newArtwork.style} onChange={handleArtworkChange} className="form-control mb-2">
                <option value="">Select Style</option>
                <option value="Abstract">Abstract</option>
                <option value="Realism">Realism</option>
                <option value="Impressionism">Impressionism</option>
                <option value="Surrealism">Surrealism</option>
                <option value="Other">Other</option>
              </select>
              <input type="text" name="price" value={newArtwork.price} onChange={handleArtworkChange} placeholder="Price" className="form-control mb-2" />

              <input type="file" accept="image/*" multiple id="artworkFileInput" onChange={handleImageUpload} className="form-control mb-2" />

              <div className="d-flex flex-wrap mb-2">
                {newArtwork.imagesPreviews.map((img, idx) => (
                  <img key={idx} src={img} alt="preview" style={{ width: 100, height: 100, objectFit: "cover", marginRight: 10, borderRadius: 8 }} />
                ))}
              </div>

              <button className="upload-user btn text-white" onClick={handleArtworkUpload}>
                Upload
              </button>
            </div>
          </div>
        ) : (
          // ------- BUYER ORDERS SECTION (UPDATED) -------
          <div className="card shadow p-4" style={{ borderRadius: "12px" }}>
            <h4 style={{ color: "#1a1a1a" }}>My Orders</h4>
            {orders.length === 0 ? (
              <p className="mt-3">You have no orders yet.</p>
            ) : (
              <div className="mt-3">
                {orders.map((o) => {
                  const orderId = o._id || o.id;
                  const shortId = orderId && orderId.slice ? orderId.slice(-6) : orderId;
                  // shippingAddress may be nested or stringified
                  const ship = o.shippingAddress || {};
                  // items array: each item should have price, quantity and artwork (populated)
                  const items = Array.isArray(o.items) ? o.items : [];

                  // helper to get artwork info for an order item (robust)
                  const artworkFromItem = (item) => {
                    if (!item) return { title: "Artwork", images: [] };
                    const art = item.artwork || item; // sometimes item itself might be the artwork
                    const title = (art && (art.title || art.name)) || (item.title) || "Artwork";
                    // normalize images array for artwork object
                    let rawImages = [];
                    if (art) {
                      if (Array.isArray(art.image) && art.image.length) rawImages = art.image;
                      else if (Array.isArray(art.images) && art.images.length) rawImages = art.images;
                      else if (art.image && typeof art.image === "string") rawImages = [art.image];
                      else if (art.imageUrl && typeof art.imageUrl === "string") rawImages = [art.imageUrl];
                    }
                    return { title, rawImages };
                  };

                  const totalAmount = o.totalAmount || o.total || o.amount || o.paymentAmount || 0;
                  const paymentMethod = o.paymentMethod || o.method || o.payment || "—";
                  const status = o.status || o.orderStatus || "Pending";
                  const trackingId = o.trackingId || o.tracking || o.trk || "—";
                  const createdAt = o.createdAt ? new Date(o.createdAt).toLocaleString() : (o.date ? new Date(o.date).toLocaleString() : "");

                  return (
                    <div key={orderId} className="mb-3 p-3" style={{ border: "1px solid #e6e6e6", borderRadius: 10 }}>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <strong>Order #{shortId}</strong>
                          <div style={{ fontSize: 13, color: "#666" }}>{createdAt}</div>
                          <div style={{ fontSize: 13, color: "#333", marginTop: 6 }}>Tracking: <span style={{ fontWeight: 700 }}>{trackingId}</span></div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontWeight: 700, fontSize: 18 }}>₹{Number(totalAmount).toFixed(2)}</div>
                          <div style={{ fontSize: 13 }}><small className="text-muted">Status: {status}</small></div>
                        </div>
                      </div>

                      {/* Items */}
                      <div>
                        {items.map((it, idx) => {
                          const { title, rawImages } = artworkFromItem(it);
                          const imgUrl = (rawImages && rawImages.length > 0) ? getImageUrl(rawImages[0]) : "https://via.placeholder.com/120x90?text=No+Image";
                          const price = it.price || (it.unitPrice || it.amount) || 0;
                          const quantity = it.quantity || 1;
                          return (
                            <div key={idx} className="d-flex align-items-center mb-2">
                              <img src={imgUrl} alt={title} style={{ width: 80, height: 60, objectFit: "cover", borderRadius: 6, marginRight: 12 }} onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/120x90?text=No+Image"; }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700 }}>{title}</div>
                                <div style={{ fontSize: 13, color: "#666" }}>{quantity} × ₹{Number(price).toFixed(2)} = <strong>₹{(Number(price) * Number(quantity)).toFixed(2)}</strong></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Shipping & Payment */}
                      <div style={{ marginTop: 8, display: "flex", gap: 16, flexWrap: "wrap" }}>
                        <div style={{ minWidth: 220 }}>
                          <div style={{ fontWeight: 700, marginBottom: 6 }}>Shipping Address</div>
                          {ship && Object.keys(ship).length ? (
                            <div style={{ fontSize: 14 }}>
                              <div><strong>{ship.name || ship.recipient || ""}</strong></div>
                              <div>{ship.line1 || ship.addressLine1 || ship.address || ""}</div>
                              <div>{(ship.city || "") + (ship.pincode ? ` - ${ship.pincode}` : "")}</div>
                              <div>{(ship.country || "")}</div>
                            </div>
                          ) : (
                            <div style={{ fontSize: 13, color: "#666" }}>No shipping address provided.</div>
                          )}
                        </div>

                        <div style={{ minWidth: 200 }}>
                          <div style={{ fontWeight: 700, marginBottom: 6 }}>Payment & Status</div>
                          <div style={{ fontSize: 14 }}>Method: <strong>{paymentMethod}</strong></div>
                          <div style={{ fontSize: 14 }}>Status: <strong>{status}</strong></div>
                          <div style={{ fontSize: 14, marginTop: 6 }}>Total: <strong>₹{Number(totalAmount).toFixed(2)}</strong></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default UserProfile;
