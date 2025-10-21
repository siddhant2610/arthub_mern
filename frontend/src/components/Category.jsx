// src/components/Category.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import Footer from "./Footer";
import VirtualWallModal from "./VirtualWallModal"; // NEW: virtual wall modal

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5001/api/v1";

function getImageUrl(imgInput) {
  if (!imgInput && imgInput !== 0) return "";
  if (Array.isArray(imgInput)) imgInput = imgInput[0];
  if (typeof imgInput === "string" && imgInput.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(imgInput);
      if (Array.isArray(parsed) && parsed.length > 0) imgInput = parsed[0];
    } catch {}
  }
  if (typeof imgInput !== "string") return "";
  const trimmed = imgInput.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  const lastSegment = (trimmed.match(/([^\\/]+)$/) || [null, ""])[1];
  if (lastSegment) {
    const serverRoot = API_BASE.replace(/\/api\/v1\/?$/, "");
    return `${serverRoot}/uploads/${encodeURIComponent(lastSegment)}`;
  }
  const pathPart = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const serverRoot = API_BASE.replace(/\/api\/v1\/?$/, "");
  return `${serverRoot}${pathPart}`;
}

export default function Category() {
  const [artworks, setArtworks] = useState([]);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState(""); // "asc" | "desc"
  const [filterMedium, setFilterMedium] = useState("");
  const [filterStyle, setFilterStyle] = useState("");
  const [imageIndices, setImageIndices] = useState({}); // track current image index per artwork

  // modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalArt, setModalArt] = useState(null); // artwork object shown in modal
  const [modalImageIndex, setModalImageIndex] = useState(0);

  // Virtual Wall preview state (NEW)
  const [vwOpen, setVwOpen] = useState(false);
  const [vwImg, setVwImg] = useState(null);
  const [vwTitle, setVwTitle] = useState("");
  // Update these paths if you use another folder for rooms; public/rooms is simplest.
  const ROOM_BACKGROUNDS = ["rooms/room1.png", "/rooms/room2.png",];

  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API_BASE}/artworks`);
        let list = [];
        if (!res.data) list = [];
        else if (Array.isArray(res.data)) list = res.data;
        else if (Array.isArray(res.data.results)) list = res.data.results;
        else if (Array.isArray(res.data.artworks)) list = res.data.artworks;
        else list = res.data || [];
        setArtworks(list);
      } catch (err) {
        console.error("Error fetching artworks:", err);
        setArtworks([]);
      }
    };
    load();
  }, []);

  // helper to change image index for a specific artwork
  const changeImageIndex = (artId, delta, imagesLength) => {
    setImageIndices((prev) => {
      const cur = prev[artId] || 0;
      let next = cur + delta;
      if (next < 0) next = imagesLength - 1;
      if (next >= imagesLength) next = 0;
      return { ...prev, [artId]: next };
    });
  };

  // open modal for artwork
  const openModal = (art) => {
    setModalArt(art);
    setModalImageIndex(0);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalArt(null);
    setModalImageIndex(0);
  };

  // modal image navigation
  const modalNext = (delta, len) => {
    setModalImageIndex((cur) => {
      let next = cur + delta;
      if (next < 0) next = len - 1;
      if (next >= len) next = 0;
      return next;
    });
  };

  // Virtual Wall helpers (NEW)
  const openVirtualWall = (art, imgUrl) => {
    setVwImg(imgUrl || "");
    setVwTitle(art?.title || "Artwork preview");
    setVwOpen(true);
  };

  const closeVirtualWall = () => {
    setVwOpen(false);
    setVwImg(null);
    setVwTitle("");
  };

  // apply search + filters + sorting
  let filtered = artworks.filter((a) => {
    const q = search.toLowerCase();
    const title = (a.title || "").toString().toLowerCase();
    const artistName = (a.artistName || a.artist?.name || a.artist || "").toString().toLowerCase();
    const medium = (a.medium || "").toString().toLowerCase();
    const style = (a.style || "").toString().toLowerCase();

    const matchesSearch =
      !search || title.includes(q) || artistName.includes(q) || medium.includes(q) || style.includes(q);

    const matchesMedium = !filterMedium || medium === filterMedium.toLowerCase();
    const matchesStyle = !filterStyle || style === filterStyle.toLowerCase();

    return matchesSearch && matchesMedium && matchesStyle;
  });

  if (sortOrder) {
    filtered = [...filtered].sort((a, b) => {
      const priceA = parseFloat(a.price) || 0;
      const priceB = parseFloat(b.price) || 0;
      return sortOrder === "asc" ? priceA - priceB : priceB - priceA;
    });
  }

  // collect unique mediums and styles for dropdown filters
  const mediums = [...new Set(artworks.map((a) => (a.medium || "").toLowerCase()).filter(Boolean))];
  const styles = [...new Set(artworks.map((a) => (a.style || "").toLowerCase()).filter(Boolean))];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "#fff", color: "#1a1a1a" }}>
      

      {/* Main Content */}
      <div className="container mt-5 flex-grow-1" style={{ minHeight: "calc(100vh - 140px)" }}>
        <h2 className="text-center mb-4" style={{ color: "#1a1a1a" }}>All Artworks</h2>

        {/* Search + Filter Controls */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div className="position-relative" style={{ flex: 1, maxWidth: "600px" }}>
            <input
              type="text"
              className="form-control shadow-sm"
              placeholder="Search artworks by title, artist, medium or style..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Filter Dropdown */}
          <div className="dropdown ms-3">
            <button className="btn btn-outline-dark dropdown-toggle" type="button" data-bs-toggle="dropdown">
              Filter
            </button>
            <ul className="dropdown-menu dropdown-menu-end shadow">
              <li className="dropdown-header fw-bold">Sort by Price</li>
              <li><button className="dropdown-item" onClick={() => setSortOrder("asc")}>Low to High</button></li>
              <li><button className="dropdown-item" onClick={() => setSortOrder("desc")}>High to Low</button></li>
              <li><hr className="dropdown-divider" /></li>

              <li className="dropdown-header fw-bold">Filter by Medium</li>
              {mediums.map((m) => (
                <li key={m}><button className="dropdown-item" onClick={() => setFilterMedium(m)}>{m}</button></li>
              ))}
              <li><button className="dropdown-item text-muted" onClick={() => setFilterMedium("")}>Clear Medium</button></li>
              <li><hr className="dropdown-divider" /></li>

              <li className="dropdown-header fw-bold">Filter by Style</li>
              {styles.map((s) => (
                <li key={s}><button className="dropdown-item" onClick={() => setFilterStyle(s)}>{s}</button></li>
              ))}
              <li><button className="dropdown-item text-muted" onClick={() => setFilterStyle("")}>Clear Style</button></li>
            </ul>
          </div>
        </div>

        {/* Artworks Grid */}
        <div className="row">
          {filtered.length > 0 ? (
            filtered.map((art) => {
              const artId = art._id || art.id || Math.random();

              // normalize image array (try several possible fields)
              let rawImages = [];
              if (Array.isArray(art.image) && art.image.length > 0) rawImages = art.image;
              else if (Array.isArray(art.images) && art.images.length > 0) rawImages = art.images;
              else if (art.image && typeof art.image === "string" && art.image.trim()) rawImages = [art.image];
              else if (art.imageUrl && typeof art.imageUrl === "string" && art.imageUrl.trim()) rawImages = [art.imageUrl];
              else rawImages = [];

              const displayUrls = rawImages.length
                ? rawImages.map((r) => getImageUrl(r) || "https://via.placeholder.com/400x300?text=No+Image")
                : ["https://via.placeholder.com/400x300?text=No+Image"];

              const currentIndex = imageIndices[artId] || 0;
              const currentSrc = displayUrls[currentIndex] || displayUrls[0];

              const imgAlt = art.title || "Artwork";
              const artistName = art.artistName || (art.artist && (art.artist.name || art.artist.username)) || "Unknown";

              return (
                <div className="col-md-4 mb-4" key={artId}>
                  <div className="card shadow-sm h-100" style={{ borderRadius: "12px", cursor: "pointer", overflow: "hidden" }}>
                    <div style={{ position: 'relative', overflow: 'hidden' }} >
                      <img
                        src={currentSrc}
                        className="card-img-top"
                        alt={imgAlt}
                        style={{ height: 260, objectFit: "contain", width: "100%" }}
                        onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/400x300?text=No+Image"; }}
                      />

                      {/* Left arrow */}
                      {displayUrls.length > 1 && (
                        <button
                          onClick={(e) => { e.stopPropagation(); changeImageIndex(artId, -1, displayUrls.length); }}
                          style={{
                            position: 'absolute',
                            left: 8,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'rgba(0,0,0,0.45)',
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

                      {/* Right arrow */}
                      {displayUrls.length > 1 && (
                        <button
                          onClick={(e) => { e.stopPropagation(); changeImageIndex(artId, 1, displayUrls.length); }}
                          style={{
                            position: 'absolute',
                            right: 8,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: 'rgba(0,0,0,0.45)',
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

                      {/* indicator dots */}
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

                    <div style={{backgroundColor:"#e5c9d7"}} className="card-body">
                      <h5 className="fw-bold mb-1" style={{ color: "#1a1a1a" }}>{art.title || "Untitled"}</h5>
                      <p className="mb-1 text-muted" style={{ fontSize: 14 }}>{artistName}</p>
                      <p className="text-muted mb-2" style={{ fontSize: 13 }}>{art.medium || ""} • {art.style || ""}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <div style={{ fontWeight: 600, color: "#1a1a1a" }}>{art.price ? `₹${art.price}` : "Price N/A"}</div>
                        <div>
                          {/* PREVIEW button (NEW): opens VirtualWallModal using currentSrc */}
                          <button
                            className="btn btn-sm me-2"
                            style={{ backgroundColor: "#fff", color: "#1a1a1a" }}
                            onClick={(e) => { e.stopPropagation(); openVirtualWall(art, currentSrc); }}
                          >
                            <i className="bi bi-image me-1" /> Hang it up!
                          </button>

                          {/* View button opens modal */}
                          <button
                            className="btn btn-sm me-2"
                            style={{ backgroundColor: "#fff", color: "#1a1a1a" }}
                            onClick={(e) => { e.stopPropagation(); openModal(art); }}
                          >
                            View
                          </button>

                          {/* Purchase button — navigate to purchase page with artwork id + title in location.state */}
                          <button
                            className="btn btn-sm "
                            style={{backgroundColor:"#b76262ff"}}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate("/art-purchase/:title", { state: { artId: art._id || art.id, title: art.title, price: art.price } });
                            }}
                          >
                            Purchase
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center text-muted mt-5">No artworks found</div>
          )}
        </div>
      </div>

      {/* Modal (custom) */}
      {modalOpen && modalArt && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.5)",
            padding: 20,
          }}
          onClick={closeModal}
        >
          <div
            role="document"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(900px, 96%)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#fff",
              borderRadius: 12,
              padding: 20,
              position: "relative",
            }}
          >
            <button
              onClick={closeModal}
              aria-label="Close"
              style={{
                position: "absolute",
                right: 12,
                top: 12,
                background: "transparent",
                border: "none",
                fontSize: 20,
                cursor: "pointer",
              }}
            >
              ×
            </button>

            <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
              {/* left: image area */}
              <div style={{ flex: "1 1 320px", minWidth: 320 }}>
                {(() => {
                  // normalize
                  let rawImages = [];
                  if (Array.isArray(modalArt.image) && modalArt.image.length > 0) rawImages = modalArt.image;
                  else if (Array.isArray(modalArt.images) && modalArt.images.length > 0) rawImages = modalArt.images;
                  else if (modalArt.image && typeof modalArt.image === "string" && modalArt.image.trim()) rawImages = [modalArt.image];
                  else if (modalArt.imageUrl && typeof modalArt.imageUrl === "string" && modalArt.imageUrl.trim()) rawImages = [modalArt.imageUrl];
                  else rawImages = [];

                  const displayUrls = rawImages.length
                    ? rawImages.map((r) => getImageUrl(r) || "https://via.placeholder.com/800x600?text=No+Image")
                    : ["https://via.placeholder.com/800x600?text=No+Image"];

                  const idx = modalImageIndex % displayUrls.length;

                  return (
                    <div style={{ position: "relative" }}>
                      <img
                        src={displayUrls[idx]}
                        alt={modalArt.title || "Artwork"}
                        style={{ width: "100%", height: "auto", borderRadius: 8, objectFit: "cover", maxHeight: "60vh" }}
                        onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/800x600?text=No+Image"; }}
                      />
                      {displayUrls.length > 1 && (
                        <>
                          <button
                            onClick={() => modalNext(-1, displayUrls.length)}
                            style={{
                              position: "absolute",
                              left: 8,
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: 'rgba(0,0,0,0.45)',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '50%',
                              width: 40,
                              height: 40,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              zIndex: 3,
                            }}
                          >
                            <i className="bi bi-chevron-left" />
                          </button>
                          <button
                            onClick={() => modalNext(1, displayUrls.length)}
                            style={{
                              position: "absolute",
                              right: 8,
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: 'rgba(0,0,0,0.45)',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '50%',
                              width: 40,
                              height: 40,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              zIndex: 3,
                            }}
                          >
                            <i className="bi bi-chevron-right" />
                          </button>
                        </>
                      )}

                      {displayUrls.length > 1 && (
                        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 8 }}>
                          {displayUrls.map((_, i) => (
                            <div key={i} style={{
                              width: 8, height: 8, borderRadius: "50%",
                              background: i === idx ? "#111" : "#ccc"
                            }} />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* right: details */}
              <div style={{ flex: "1 1 320px", minWidth: 300, display: "flex", flexDirection: "column", gap: 12 }}>
                <h3 style={{ margin: 0 }}>{modalArt.title}</h3>
                <div style={{ color: "#666", fontSize: 14 }}>{modalArt.artistName || (modalArt.artist && (modalArt.artist.name || modalArt.artist.username))}</div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>₹{modalArt.price || "—"}</div>

                <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                  <div style={{ padding: "6px 8px", background: "#f5f5f5", borderRadius: 6 }}><strong>Medium</strong><div style={{ fontSize: 13 }}>{modalArt.medium || "-"}</div></div>
                  <div style={{ padding: "6px 8px", background: "#f5f5f5", borderRadius: 6 }}><strong>Style</strong><div style={{ fontSize: 13 }}>{modalArt.style || "-"}</div></div>
                </div>

                <div style={{ marginTop: 12, color: "#333" }}>
                  <h5 style={{ marginBottom: 6 }}>Description</h5>
                  <p style={{ marginTop: 0 }}>{modalArt.description || "No description provided."}</p>
                </div>

                <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
                  <button
                    className="btn " style={{backgroundColor:"#b76262ff"}}
                    onClick={() => {
                      closeModal();
                      navigate("/art-purchase/:title", { state: { artId: modalArt._id || modalArt.id, title: modalArt.title, price: modalArt.price } });
                    }}
                  >
                    Purchase
                  </button>
                  <button className="btn btn-outline-secondary" onClick={closeModal}>Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Virtual Wall Modal (NEW) */}
      <VirtualWallModal
        open={vwOpen}
        onClose={closeVirtualWall}
        artworkImg={vwImg}
        artworkTitle={vwTitle}
        rooms={ROOM_BACKGROUNDS}
      />

      {/* Footer */}
      <Footer/>
    </div>
  );
}
