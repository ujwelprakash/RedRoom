
"use client";

import { useEffect, useRef, useState } from "react";

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    const footer = footerRef.current;

    if (footer) observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  return (
    <footer
      ref={footerRef}
      className={`site-footer ${visible ? "footer-visible" : ""}`}
    >
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand footer-reveal">
            <a href="#home" className="footer-logo">
              REDROOM<span>.</span>
            </a>

            <p>
              Creative production & digital storytelling.
              <br />
              Athani, Silk Nagar, Thrissur,
              <br />
              Kerala, India.
            </p>
          </div>

          <div className="footer-column footer-reveal">
            <h4>CONTACT</h4>
            <a href="mailto:Picturesredroom@gmail.com">
              Picturesredroom@gmail.com
            </a>
            <a href="tel:+918921261393">
              +91 89212 61393
            </a>
          </div>

          <div className="footer-column footer-reveal">
            <h4>FOLLOW</h4>
            <a href="#" target="_blank" rel="noreferrer">Instagram ↗</a>
            <a href="#" target="_blank" rel="noreferrer">YouTube ↗</a>
          </div>

          <div className="footer-column footer-reveal">
            <h4>EXPLORE</h4>
            <a href="#home">Home</a>
            <a href="#services">Services</a>
            <a href="#work">Our Work</a>
            <a href="#contact">Contact</a>
          </div>
        </div>

        <div className="footer-bottom footer-reveal">
          <p>
            © {new Date().getFullYear()} Redroom Pictures. All rights reserved.
          </p>

          <a href="#home" className="back-to-top">
            Back to top <span>↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
