// src/components/VirtualWallModal.jsx
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import "./Test.css"

const VirtualWallModal = ({ open, onClose, artworkImg, artworkTitle, rooms = [] }) => {
  const [roomIndex, setRoomIndex] = useState(0);

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const finalRooms = rooms && rooms.length ? rooms : ["/rooms/room1.jpg", "/rooms/room2.jpg", "/rooms/wall1.png"];

  const prev = (e) => { e.stopPropagation(); setRoomIndex((i) => (i - 1 + finalRooms.length) % finalRooms.length); };
  const next = (e) => { e.stopPropagation(); setRoomIndex((i) => (i + 1) % finalRooms.length); };

  const backdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="vw-backdrop" onClick={backdropClick} role="dialog" aria-modal="true">
      <div className="vw-content" role="document" aria-label={`Preview ${artworkTitle || "Artwork"}`}>
        <button className="vw-close" onClick={onClose} aria-label="Close preview">✕</button>

        <div className="vw-room" style={{ backgroundImage: `url(${finalRooms[roomIndex]})` }}>
          {artworkImg ? (
            <img src={artworkImg} alt={artworkTitle || "Artwork preview"} className="vw-artwork" draggable={false} onError={(e)=>{e.currentTarget.style.display='none'}} />
          ) : (
            <div className="vw-noimg">No image available</div>
          )}
        </div>

        <div className="vw-controls">
          <button className="vw-nav" onClick={prev} aria-label="Previous room">← Prev</button>
          <div className="vw-room-label">Room {roomIndex + 1} of {finalRooms.length}</div>
          <button className="vw-nav" onClick={next} aria-label="Next room">Next →</button>
        </div>
      </div>
    </div>
  );
};

VirtualWallModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  artworkImg: PropTypes.string,
  artworkTitle: PropTypes.string,
  rooms: PropTypes.arrayOf(PropTypes.string),
};

export default VirtualWallModal;
