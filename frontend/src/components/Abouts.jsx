import React, { useEffect } from "react";
import Footer from "./Footer";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "aos/dist/aos.css";
import "./Abouts.css";

const Abouts = () => {
  useEffect(() => {
    // ensure we load AOS and also scroll to top when this page mounts
    let mounted = true;

    // scroll to top on mount so the page always opens from top
    // smooth behavior gives nicer UX; change to behavior: "auto" if you prefer instant jump
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });

    import("aos").then(({ default: AOS }) => {
      if (!mounted) return;

      AOS.init({ duration: 800, once: true, easing: "ease-out", offset: 80 });
      AOS.refresh();
    });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <div className="about-page">
        {/* Hero Section */}
        <section className="about-hero container" data-aos="fade-up">
          <img
            src="arthub.png"
            alt="Artist"
            style={{ height: "280px", width: "290px" }}
          />
          <div className="about-hero-content">
            <h1>
              ABOUT <span className="highlight">ARTHUB</span>
            </h1>
            <p className="lead animate__animated animate__fadeInUp mt-3">
              <span className="highlight italic-text">
                Empowering
                </span> Artists.
                <br />
              <span className="highlight italic-text">
                Inspiring
                </span> Buyers. 
                <br />
              <span className="highlight italic-text">
                Redefining
                </span> the Art Experience.
            </p>
          </div>
        </section>

        {/* Problems We Solve */}
        <section className="container mt-5">
          <h2 className="text-center mb-5 section-title">Problems We Solve</h2>
          <div className="row">
            <div className="col-md-6 mb-4" data-aos="fade-right">
              <div className="problem-card">
                <i className="bi bi-brush"></i>
                <h5>For Artists</h5>
                <p>
                  Many artists struggle with <strong>visibility, fair pricing,</strong> and{" "}
                  <strong>middlemen taking high commissions</strong>. Arthub empowers creators to
                  showcase their work globally and sell directly to buyers with no hidden cuts.
                </p>
              </div>
            </div>

            <div className="col-md-6 mb-4" data-aos="fade-left">
              <div className="problem-card">
                <i className="bi bi-person-hearts"></i>
                <h5>For Users</h5>
                <p>
                  Buyers often find it hard to <strong>access authentic, affordable,</strong> and{" "}
                  <strong>unique art pieces</strong>. Arthub solves this by connecting them directly
                  with creators, ensuring transparency and trust.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section className="container mt-5">
          <h2 className="text-center mb-5 section-title">Key Features</h2>
          <div className="row">
            <div className="col-md-4 mb-4" data-aos="zoom-in">
              <div className="service-box">
                <i className="bi bi-graph-up-arrow "></i>
                <h5>Analytics</h5>
                <p>Track sales and monitor performance with built-in analytics tools.</p>
              </div>
            </div>

            <div className="col-md-4 mb-4" data-aos="zoom-in" data-aos-delay="150">
              <div className="service-box">
                <i className="bi bi-box-seam"></i>
                <h5>Inventory & Shipping</h5>
                <p>Manage artwork, orders, and deliveries seamlessly from one place.</p>
              </div>
            </div>

            <div className="col-md-4 mb-4" data-aos="zoom-in" data-aos-delay="300">
              <div className="service-box">
                <i className="bi bi-people-fill"></i>
                <h5>Community</h5>
                <p>Engage, collaborate, and grow in a thriving creative ecosystem.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Artists Section */}
        <section className="info-section container mt-5" data-aos="fade-right">
          <div className="row align-items-center">
            {/* Image */}
            <div className="col-md-6 mb-4 mb-md-0">
              <img
                src="artist.jpeg"
                alt="Artists at work"
                className="img-fluid rounded shadow-lg"
                style={{ height: "280px", width: "790px" }}
              />
            </div>

            {/* Text */}
            <div className="col-md-6">
              <h2 className="section-title">For Artists</h2>
              <p>
                Arthub is built with <strong>artists in mind</strong>. From emerging creators to
                seasoned professionals, our platform gives you the tools to:
              </p>
              <ul>
                <li>Showcase portfolios to a global audience</li>
                <li>Sell art directly without high commissions</li>
                <li>Get discovered by collectors and galleries</li>
                <li>Connect with fellow artists and collaborators</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Users Section */}
        <section className="info-section container mt-5" data-aos="fade-left">
          <div className="row align-items-center">
            {/* Text */}
            <div className="col-md-6 order-md-1 order-2">
              <h2 className="section-title">For Users</h2>
              <p>Art lovers, collectors, and casual buyers alike benefit from Arthub. We ensure you:</p>
              <ul>
                <li>Discover unique and authentic art pieces</li>
                <li>Support artists directly with transparent pricing</li>
                <li>Curate personalized collections effortlessly</li>
                <li>Engage in a vibrant, creative community</li>
              </ul>
            </div>

            {/* Image */}
            <div className="col-md-6 order-md-2 order-1 mb-4 mb-md-0">
              <img
                src="homeArtImg1.jpeg"
                alt="Users enjoying art"
                className="img-fluid rounded shadow-lg"
                style={{ height: "280px", width: "790px" }}
              />
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="container mt-5 mb-5">
          <h2 className="text-center mb-5 section-title">Meet Our Team</h2>
          <div className="row">
            <div className="col-md-6 mb-4" data-aos="flip-left" data-aos-delay="300">
              <div className="team-card">
                <img src="member1.png" alt="Team Member" className="img-fluid rounded-circle" />
                <h5>Siddhant</h5>
              </div>
            </div>

            <div className="col-md-6 mb-4" data-aos="flip-left">
              <div className="team-card">
                <img src="member2.png" alt="Team Member" className="img-fluid rounded-circle" />
                <h5>Rithika</h5>
              </div>
            </div>

            <div className="col-md-6 mb-4" data-aos="flip-left" data-aos-delay="150">
              <div className="team-card">
                <img src="member3.png" alt="Team Member" className="img-fluid rounded-circle" />
                <h5>Kushi Kapoor</h5>
              </div>
            </div>

            <div className="col-md-6 mb-4" data-aos="flip-left" data-aos-delay="300">
              <div className="team-card">
                <img src="member4.png" alt="Team Member" className="img-fluid rounded-circle" />
                <h5>Aryan</h5>
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </>
  );
};

export default Abouts;
