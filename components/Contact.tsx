"use client";

import { useEffect, useRef, useState } from "react";

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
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

    const section = sectionRef.current;

    if (section) observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`contact section ${visible ? "contact-visible" : ""}`}
      id="contact"
    >
      <p className="eyebrow contact-reveal">05 / GET IN TOUCH</p>

      <div className="contact-heading contact-reveal">
        <h2>
          HAVE A STORY
          <br />
          TO <span>TELL?</span>
        </h2>
        <p>
          Have a project in mind? Tell us about it. Let's create something
          meaningful together.
        </p>
      </div>

      <div className="contact-grid">
        <div className="contact-details contact-reveal">
          <a href="mailto:Picturesredroom@gmail.com" className="contact-item">
            <span>EMAIL</span>
            <strong>Picturesredroom@gmail.com</strong>
            <span className="contact-arrow">↗</span>
          </a>

          <a href="tel:+918921261393" className="contact-item">
            <span>CALL</span>
            <strong>+91 89212 61393</strong>
            <span className="contact-arrow">↗</span>
          </a>

          <a
            href="https://wa.me/918921261393"
            target="_blank"
            rel="noreferrer"
            className="contact-item"
          >
            <span>WHATSAPP</span>
            <strong>Chat with us</strong>
            <span className="contact-arrow">↗</span>
          </a>

          <div className="contact-item">
            <span>STUDIO</span>
            <strong>Athani, Silk Nagar, Thrissur, Kerala, India</strong>
          </div>
        </div>

        <form
          className="contact-form contact-reveal"
          action="mailto:Picturesredroom@gmail.com"
          method="post"
          encType="text/plain"
        >
          <h3>Send us a brief</h3>

          <div className="contact-form-grid">
            <label>
              NAME *
              <input name="name" type="text" placeholder="Your name" required />
            </label>

            <label>
              EMAIL *
              <input
                name="email"
                type="email"
                placeholder="Your email"
                required
              />
            </label>

            <label>
              PHONE / WHATSAPP
              <input name="phone" type="tel" placeholder="Your phone number" />
            </label>

            <label>
              COMPANY / BRAND
              <input
                name="company"
                type="text"
                placeholder="Company name"
              />
            </label>

            <label>
              WHAT DO YOU NEED?
              <select name="service" defaultValue="Ad film shoots">
                <option>Ad film shoots</option>
                <option>Brand films</option>
                <option>Corporate videos</option>
                <option>Product shoots</option>
                <option>Music videos</option>
                <option>Social media content</option>
                <option>Event coverage</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              BUDGET
              <select name="budget" defaultValue="Not sure yet">
                <option>Not sure yet</option>
                <option>Under ₹25,000</option>
                <option>₹25,000 – ₹50,000</option>
                <option>₹50,000 – ₹1,00,000</option>
                <option>Above ₹1,00,000</option>
              </select>
            </label>
          </div>

          <label className="contact-message">
            TELL US ABOUT THE PROJECT *
            <textarea
              name="message"
              placeholder="What is it, when is it due, and where will it be seen?"
              required
            />
          </label>

          <button type="submit" className="contact-submit">
            Send brief ↗
          </button>

          <p className="contact-note">
            Tell us a little about your project and we'll get back to you.
          </p>
        </form>
      </div>
    </section>
  );
}