// src/components/InventoryDashboard.jsx

import "./InventoryDashboard.css";

import React, { useEffect, useState } from "react";

import "bootstrap/dist/css/bootstrap.min.css";

import "bootstrap-icons/font/bootstrap-icons.css";

import axios from "axios";

import { Link, useNavigate } from "react-router-dom";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import Footer from "./Footer";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1";

function getImageUrl(imgPath) {
  if (!imgPath) return "";
  if (typeof imgPath !== "string") return "";
  const trimmed = imgPath.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  const serverRoot = API_BASE.replace(/\/api\/v1\/?$/, "");
  if (trimmed.startsWith("/")) return `${serverRoot}${trimmed}`;
  if (trimmed.includes("/uploads/")) return `${serverRoot}/${trimmed.replace(/^\/+/, "")}`;
  return `${serverRoot}/uploads/${encodeURIComponent(trimmed)}`;
}

const InventoryDashboard = () => {
  const [artworks, setArtworks] = useState([]);
  const [editingArtwork, setEditingArtwork] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", price: "", stock: "" });
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null); // id currently being deleted (optional UX)
  const navigate = useNavigate();

  const ensureAuthHeaderFromStorage = () => {
    const token = localStorage.getItem("token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      return;
    }
    try {
      const artRaw = localStorage.getItem("artist");
      if (artRaw) {
        const parsed = JSON.parse(artRaw);
        if (parsed && parsed.token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${parsed.token}`;
          return;
        }
      }
    } catch (e) {}
  };

  useEffect(() => {
    ensureAuthHeaderFromStorage();
    loadArtistArtworks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getArtistIdFromStorageOrMe = async () => {
    try {
      const res = await axios.get(`${API_BASE}/users/me`);
      const payload = res.data && (res.data.user || res.data);
      const normalized = payload.user ? payload.user : payload;
      return normalized._id || normalized.id;
    } catch (e) {
      try {
        const artRaw = localStorage.getItem("artist");
        if (artRaw) {
          const parsed = JSON.parse(artRaw);
          return parsed._id || parsed.id || parsed.userId;
        }
      } catch (e) {}
    }
    return null;
  };

  const loadArtistArtworks = async () => {
    setLoading(true);
    try {
      const artistId = await getArtistIdFromStorageOrMe();
      if (!artistId) {
        setArtworks([]);
        setLoading(false);
        return;
      }
      const res = await axios.get(`${API_BASE}/artworks?artistId=${artistId}`);
      let list = [];
      if (!res.data) list = [];
      else if (Array.isArray(res.data)) list = res.data;
      else if (Array.isArray(res.data.results)) list = res.data.results;
      else if (Array.isArray(res.data.artworks)) list = res.data.artworks;
      else if (res.data.results && Array.isArray(res.data.results)) list = res.data.results;
      else list = res.data || [];

      // Normalize each artwork's averageRating from either art.averageRating or compute from reviews
      const normalized = list.map((art) => {
        const ratingsCount = Number(art.ratingsCount || (Array.isArray(art.reviews) ? art.reviews.length : 0));
        let avg = Number(art.averageRating || 0);
        if ((!avg || avg === 0) && ratingsCount > 0) {
          const sum = (art.reviews || []).reduce((s, r) => s + (r.rating || 0), 0);
          avg = sum / ratingsCount;
        }
        // round to 1 decimal for display
        avg = Math.round(avg * 10) / 10;
        return { ...art, averageRating: avg, ratingsCount };
      });

      setArtworks(normalized);
    } catch (err) {
      console.error("Failed to load artworks:", err);
      setArtworks([]);
    } finally {
      setLoading(false);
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

  // Open edit modal
  const handleEdit = (art) => {
    setEditingArtwork(art);
    setEditForm({
      title: art.title || "",
      price: art.price || 0,
      stock: art.stock || 0,
    });
  };

  const handleChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  // Save edited artwork
  const handleSave = async () => {
    if (!editingArtwork) return;
    try {
      ensureAuthHeaderFromStorage();
      const payload = {
        title: editForm.title,
        price: Number(editForm.price),
        stock: Number(editForm.stock),
      };
      await axios.put(
        `${API_BASE}/artworks/${editingArtwork._id || editingArtwork.id}`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: axios.defaults.headers.common["Authorization"],
          },
        }
      );
      // update just the edited artwork in state instead of full reload
      setArtworks((prev) =>
        prev.map((a) => {
          const aid = a._id || a.id;
          const editingId = editingArtwork._id || editingArtwork.id;
          if (aid === editingId) {
            return { ...a, ...payload };
          }
          return a;
        })
      );
      setEditingArtwork(null);
      alert("Artwork updated successfully!");
    } catch (err) {
      console.error("Failed to update artwork:", err);
      alert(err?.response?.data?.message || "Failed to update artwork");
    }
  };

  // Delete artwork — optimized to remove only the target from state (no full reload)
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this artwork? This action cannot be undone.")) return;

    ensureAuthHeaderFromStorage();

    const prevList = artworks;
    const key = (a) => a._id || a.id;
    // Optimistically remove the item from UI
    setDeletingId(id);
    setArtworks((prev) => prev.filter((a) => key(a) !== id));

    try {
      await axios.delete(`${API_BASE}/artworks/${id}`, {
        headers: {
          Authorization: axios.defaults.headers.common["Authorization"],
        },
      });
      setDeletingId(null);
      alert("Artwork deleted successfully!");
      // optionally, you could refresh a small part of analytics here if needed
    } catch (err) {
      // on failure, restore previous list
      console.error("Failed to delete artwork:", err);
      setArtworks(prevList);
      setDeletingId(null);
      alert(err?.response?.data?.message || "Failed to delete artwork");
    }
  };

  // Analytics
  const barData = artworks.map((art) => ({
    name: art.title,
    sold: art.salesCount || art.sold || 0,
    stock: art.stock || 0,
    rating: art.averageRating || 0,
  }));

  const pieData = artworks
    .map((art) => ({
      name: art.title,
      value: (art.salesCount || art.sold || 0) * (art.price || 0),
    }))
    .filter((p) => p.value > 0);

  const totalSold = artworks.reduce((acc, a) => acc + (a.salesCount || a.sold || 0), 0);

  const totalRevenue = artworks.reduce(
    (acc, a) => acc + (a.salesCount || a.sold || 0) * (a.price || 0),
    0
  );

  const totalArtworks = artworks.length;

  const overallAvgRating =
    artworks.length === 0
      ? 0
      : Math.round((artworks.reduce((s, a) => s + (a.averageRating || 0), 0) / artworks.length) * 10) / 10;

  const mediumCounts = artworks.reduce((acc, a) => {
    const m = (a.medium || "Unknown").toString();
    acc[m] = (acc[m] || 0) + 1;
    return acc;
  }, {});

  const styleCounts = artworks.reduce((acc, a) => {
    const s = (a.style || "Unknown").toString();
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const COLORS = ["#1abc9c", "#3498db", "#9b59b6", "#e67e22", "#e74c3c", "#2ecc71", "#f1c40f"];

  return (
    <>
      <div style={{ minHeight: "100vh", marginBottom: "20px" }}>
        {/* Inventory Dashboard */}
        <div
          className="card shadow-lg p-4 mt-4"
          style={{
            borderRadius: "12px",
            maxWidth: "1200px",
            margin: "0 auto",
            backgroundColor: "#fff",
            boxShadow: "0px 8px 20px rgba(0,0,0,0.3)",
          }}
        >
          <h2 className="text-center fw-bold mb-4" style={{ color: "#000" }}>
            📦 Inventory Management
          </h2>
          {loading ? (
            <p>Loading artworks...</p>
          ) : (
            <>
              {/* Inventory List */}
              <div className="row">
                {artworks.map((art) => {
                  const artId = art._id || art.id;
                  let rawImages = [];
                  if (Array.isArray(art.image) && art.image.length) rawImages = art.image;
                  else if (Array.isArray(art.images) && art.images.length) rawImages = art.images;
                  else if (typeof art.image === "string" && art.image.trim()) rawImages = [art.image];
                  else if (art.imageUrl && typeof art.imageUrl === "string") rawImages = [art.imageUrl];
                  const thumb = rawImages.length
                    ? getImageUrl(rawImages[0])
                    : "https://via.placeholder.com/400x300?text=No+Image";
                  return (
                    <div className="col-md-4 mb-4" key={artId}>
                      <div
                        className="card h-100 shadow-sm"
                        style={{
                          backgroundColor: "#e5c9d7",
                          color: "#fff",
                          borderRadius: "12px",
                        }}
                      >
                        <img
                          src={thumb}
                          alt={art.title}
                          className="card-img-top imgCardDash"
                          onError={(e) =>
                            (e.currentTarget.src = "https://via.placeholder.com/400x300?text=No+Image")
                          }
                        />
                        <div className="card-body d-flex flex-column card-text-body">
                          <h5 className="fw-bold">{art.title}</h5>
                          <p className="mb-1">₹ {art.price}</p>
                          <p className="mb-2">
                            Stock: {art.stock} | Sold: {art.salesCount || art.sold || 0}
                          </p>
                          {/* --- NEW: display average rating --- */}
                          <p className="mb-2">
                            ⭐ {art.averageRating ? art.averageRating.toFixed(1) : "0.0"} ({art.ratingsCount || 0} reviews)
                          </p>
                          <div className="mt-auto d-flex">
                            <button className="btn btn-md btn-light text-dark me-2" onClick={() => handleEdit(art)}>
                              <i className="bi bi-pencil-square me-1"></i>Edit
                            </button>
                            <button
                              className=" btn btn-md deleteButtonDash"
                              onClick={() => handleDelete(artId)}
                              disabled={deletingId === artId}
                            >
                              <i className="bi bi-trash3 me-1"></i>
                              {deletingId === artId ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Analytics Section */}
              <div className="mt-5 p-4 shadow-sm" style={{ backgroundColor: "#fff", borderRadius: "12px" }}>
                <h4 className="fw-bold mb-4">📊 Sales Analytics</h4>
                <div className="row">
                  <div className="col-md-6">
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={barData}>
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="sold" fill="#1abc9c" />
                        <Bar dataKey="stock" fill="#e74c3c" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="col-md-6">
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="mt-3">
                  <p>
                    <strong>Total Artworks:</strong> {totalArtworks}
                  </p>
                  <p>
                    <strong>Total Artworks Sold:</strong> {totalSold}
                  </p>
                  <p>
                    <strong>Total Revenue:</strong> ₹{Number(totalRevenue).toFixed(2)}
                  </p>
                  <p>
                    <strong>Average Rating (all artworks):</strong> {overallAvgRating.toFixed(1)}
                  </p>
                  <div className="row mt-3">
                    <div className="col-md-6">
                      <h6>By Medium</h6>
                      <ul>
                        {Object.entries(mediumCounts).map(([m, count]) => (
                          <li key={m}>
                            {m}: {count}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="col-md-6">
                      <h6>By Style</h6>
                      <ul>
                        {Object.entries(styleCounts).map(([s, count]) => (
                          <li key={s}>
                            {s}: {count}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Edit Modal */}
        {editingArtwork && (
          <div
            className="modal"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
            }}
          >
            <div className="card shadow p-4" style={{ width: "400px", borderRadius: "12px" }}>
              <h4 style={{ color: "#000" }}>Edit Artwork</h4>
              <input type="text" name="title" value={editForm.title} onChange={handleChange} placeholder="Title" className="form-control mb-3" />
              <input type="number" name="price" value={editForm.price} onChange={handleChange} placeholder="Price" className="form-control mb-3" />
              <input type="number" name="stock" value={editForm.stock} onChange={handleChange} placeholder="Stock" className="form-control mb-3" />
              <div className="d-flex justify-content-end">
                <button className="btn me-2 text-black" style={{ backgroundColor: "#b76262ff", padding: "8px 16px" }} onClick={handleSave}>
                  Save
                </button>
                <button className="btn text-black" style={{ backgroundColor: "#b76262ff", padding: "8px 16px" }} onClick={() => setEditingArtwork(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default InventoryDashboard;
