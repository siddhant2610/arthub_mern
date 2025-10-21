import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Home.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { Link } from "react-router-dom";
import "./Home.css"

const HomePage = () => {
  return (
    <div className="home-page"
    >
      {/* Hero Section */}
      <section className="hero-section text-center">
        <div className="container">
          <h1 className="mb-4 display-4 fw-bold">Welcome to <span className="gradient-text">ArtHub</span></h1>
          <p className="lead"
            style={{ fontSize: "1.7em" }}>
            Find your unique <span className="gradient-text">
              inspiration </span>
            and connect with art lovers around the
            world. Discover <span className="gradient-text">
              beautiful creations </span> and share your <span className="gradient-text">
              passion</span>.
          </p>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="section-alt text-center py-5">
        <div className="container">
          <h2 className="mb-5 section-title">Paintings & Stories</h2>
          <div className="art-gallery">
            <div className="scroll-track">
              {[
                { src: "cardImg1.jpeg", name: "Abstract Vibes" },
                { src: "cardImg2.jpeg", name: "Peaceful Landscape" },
                { src: "cardImg3.jpeg", name: "Golden Horizon" },
                { src: "cardImg4.jpeg", name: "Ocean Spirit" },
                { src: "cardImg5.jpeg", name: "City Life" },
                { src: "cardImg6.jpeg", name: "Creative Chaos" },
                { src: "cardImg7.jpeg", name: "Dreamy Skies" },
              ].map((img, index) => (
                <div
                  key={index}
                  className="card art-card"
                  style={{
                    position: "relative",
                    minWidth: "320px",    // slightly wider
                    minHeight: "380px",   // increased card height
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={img.src}
                    alt={img.name}
                    style={{
                      width: "100%",
                      height: "380px",       // increased image height
                      objectFit: "cover",
                      display: "block",
                      transition: "transform 0.4s ease",
                    }}
                  />

                  {/* optional content area below image; keeps label at bottom-center */}
                  <div style={{ flex: "1 1 auto" }} />

                  <div
                    className="art-label"
                    style={{
                      position: "absolute",
                      bottom: "12px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background:
                        "linear-gradient(135deg, rgba(255,182,193,0.18), rgba(219,112,147,0.12))", // pink glass
                      backdropFilter: "blur(6px)",
                      WebkitBackdropFilter: "blur(6px)",
                      border: "1px solid rgba(255, 192, 203, 0.28)",
                      boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
                      padding: "8px 16px",
                      borderRadius: "10px",
                      color: "#26415e",
                      fontWeight: 700,
                      fontSize: "1.2rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {img.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>




      {/* Explore Section */}
      <section id="explore" className="section-main text-center py-5">
        <div className="container">
          <h2 className="mb-5 section-title">Why Choose ArtHub</h2>
          <div className="row g-4 mt-4">
            <div className="col-md-6">
              <div className="why-card">
                <h4 className="fs-4 fst-italic fw-bold">Discover & Be Discovered</h4>
                <p className="fs-5" >
                  Unleash your creativity, discover unique artworks, and connect with a vibrant community of art lovers and creators.
                </p>
                <img src="/homeArtImg1.jpeg" alt="" className="homeArtImg1" />
              </div>
            </div>
            <div className="col-md-6">
              <div className="why-card">
                <h4 className="fs-4 fst-italic fw-bold">Artistry Circle</h4>
                <p className="fs-5">
                  Join a nurturing space filled with tools, knowledge, and people who help you grow your artistic journey.
                </p>
                <img src="/homeArtImg2.png" alt="" className="homeArtImg2" />
              </div>
            </div>
          </div>
              <button className="button-browse">
                <Link style={{textDecoration: "none", color: "black"}} to={"/art-category"}>
                  Browse
                </Link>
              </button>
        </div>
      </section>

      {/* Footer */}
      {/* Footer */}
      <footer id="contact" className="footer py-5">
        <div className="container text-center text-black">
          <div className="row mb-4">
            <div className="col-md-4">
              <h5>Discover</h5>
              <ul className="list-unstyled">
                <li>
                  <a href="#">Paintings</a>
                </li>
                <li>
                  <a href="#">Sketches</a>
                </li>
                <li>
                  <a href="#">Digital Art</a>
                </li>
                <li>
                  <Link to="/about" className="">
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-md-4">
              <h5>Connect</h5>
              <div className="social-icons">
                <a href="#">
                  <i className="bi bi-instagram"></i>
                </a>
                <a href="#">
                  <i className="bi bi-twitter"></i>
                </a>
                <a href="#">
                  <i className="bi bi-facebook"></i>
                </a>
              </div>
            </div>

            <div className="col-md-4">
              <h5>Support</h5>
              <p>Email: support@paintingartist.com</p>
              <p>Phone: +91 98765 43210</p>
            </div>
          </div>

          {/* ✅ Separate About Us big button */}
          <div className="about-link-footer mt-4">

          </div>

          <p className="mb-0 mt-3">&copy; 2025 Painting Artist. All Rights Reserved.</p>
        </div>
      </footer>

    </div>
  );
};

export default HomePage;
