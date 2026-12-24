"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const EMAIL = "Picturesredroom@gmail.com";

const topics = [
  "Ad film shoots",
  "Brand films",
  "Corporate videos",
  "Product shoots",
  "Music videos",
  "Social media content",
  "Event coverage",
  "Other",
];

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Opens the visitor's email app with the brief already written.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();

    const body = [
      `Name: ${get("name")}`,
      `Email: ${get("email")}`,
      `Topic: ${get("topic")}`,
      `Contact No.: ${get("phone") || "-"}`,
      "",
      get("message"),
    ].join("\n");

    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent(`New enquiry from ${get("name")}`)}` +
      `&body=${encodeURIComponent(body)}`;
  };

  return (
    <section
      ref={sectionRef}
      className={`contact section ${visible ? "contact-visible" : ""}`}
      id="contact"
    >
      <div className="contact-ghost" aria-hidden="true">
        REDROOM
      </div>

      <div className="contact-wrap">
        <aside className="contact-info contact-reveal">
          <div>
            <h2>Have a story to tell?</h2>
            <a href="tel:+918921261393" className="contact-call">
              Book a call now <span>→</span>
            </a>
          </div>

          <div className="contact-info-bottom">
            <div>
              <h3>OFFICE</h3>
              <p>Athani, Silk Nagar, Thrissur, Kerala, India</p>
            </div>

            <div>
              <h3>CONTACT</h3>
              <p>
                <a href="tel:+918921261393">+91 89212 61393</a>
                <br />
                <a
                  href="https://wa.me/918921261393"
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp us
                </a>
              </p>
            </div>

            <div>
              <h3>EMAIL</h3>
              <p>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </p>
            </div>
          </div>
        </aside>

        <form className="contact-form contact-reveal" onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" type="text" required autoComplete="name" />
          </label>

          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>

          <label>
            Topic
            <select name="topic" defaultValue="" required>
              <option value="" disabled>
                Select...
              </option>
              {topics.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>
          </label>

          <label>
            Contact No.
            <input name="phone" type="tel" autoComplete="tel" />
          </label>

          <label>
            Message
            <textarea
              name="message"
              placeholder="Enter your message"
              required
            />
          </label>

          <button type="submit" className="contact-submit">
            Submit
          </button>
        </form>
      </div>
    </section>
  );
}
