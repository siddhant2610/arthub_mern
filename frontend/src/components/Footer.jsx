import React from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const Footer = ()=>{
  return(
    <>

{/* Footer */}
      <footer className="text-center text-black mt-auto" style={{ backgroundColor: "#e5c9d7", padding: "20px 0" }}>
        <Link style={{textDecoration: "none"}} to={"/about"} className="text-black me-3">About Us</Link>
        <div>
          <a href="#" className="text-black me-3"><i className="bi bi-facebook"></i></a>
          <a href="#" className="text-black me-3"><i className="bi bi-twitter"></i></a>
          <a href="#" className="text-black"><i className="bi bi-instagram"></i></a>
        </div>
        <p>© 2025 ArtHub. All Rights Reserved.</p>
      </footer>
      </>
    
  )
}

export default Footer;