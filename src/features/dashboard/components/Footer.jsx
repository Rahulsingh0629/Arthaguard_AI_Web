import { useState } from "react";
import { FaGithub, FaLinkedin, FaYoutube, FaTwitter } from "react-icons/fa";
import "./footer.css";

export default function Footer() {
  const [activeSection, setActiveSection] = useState(null);

  const renderContent = () => {
    switch (activeSection) {
      case "about":
        return (
          <div className="footer-details">
            <h3>About ArthaGuard</h3>
            <p>
              ArthaGuard AI is a financial analytics platform providing
              real-time market intelligence and AI-powered advisory tools.
            </p>
          </div>
        );
      case "privacy":
        return (
          <div className="footer-details">
            <h3>Privacy Policy</h3>
            <p>
              Your data is secure and never shared without consent.
            </p>
          </div>
        );
      case "terms":
        return (
          <div className="footer-details">
            <h3>Terms & Conditions</h3>
            <p>
              By using ArthaGuard AI, you agree to our policies and usage terms.
            </p>
          </div>
        );
      case "contact":
        return (
          <div className="footer-details">
            <h3>Contact Us</h3>
            <p>Email: support@arthaguard.ai</p>
            <p>Phone: +91-XXXXXXXXXX</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-grid">

          <div className="footer-section">
            <h3 className="footer-title">ArthaGuard AI</h3>
            <p>Smart Financial Market Intelligence Platform</p>

            {/* 🔥 Social Media Icons */}
            <div className="social-icons">
              <a href="https://github.com/Rahulsingh0629" target="_blank" rel="noreferrer">
                <FaGithub />
              </a>
              <a href="https://www.linkedin.com/in/rahul-singh-5844402bb/" target="_blank" rel="noreferrer">
                <FaLinkedin />
              </a>
              <a href="https://youtube.com/@crazymoments06" target="_blank" rel="noreferrer">
                <FaYoutube />
              </a>
              <a href="https://x.com/RahulSingh0629" target="_blank" rel="noreferrer">
                <FaTwitter />
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Company</h4>
            <span className= "about" onClick={() => setActiveSection("about")}>About</span>
            <span className= "contact" onClick={() => setActiveSection("contact")}>Contact</span>
          </div>

          <div className="footer-section">
            <h4>Legal</h4>
            <span className="your-privacy" onClick={() => setActiveSection("privacy")}>Privacy</span>
            <span className="terms" onClick={() => setActiveSection("terms")}>Terms</span>
          </div>

        </div>

        {renderContent()}

        <div className="footer-bottom">
          © {new Date().getFullYear()} ArthaGuard AI. All rights reserved.
        </div>

      </div>
    </footer>
  );
}
