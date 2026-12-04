import Portfolio from "../components/Portfolio";
import Services from "../components/Services";
import Videos from "../components/Videos";
import BrandCarousel from "../components/BrandCarousel";
import Footer from "../components/Footer";
import Contact from "../components/Contact";

export default function Home() {
  return (
    <main>
      {/* HERO + BRANDS SHARE ONE BACKGROUND */}
      <div className="hero-brand-wrapper">
        {/* HERO SECTION */}
        <section className="hero" id="home">
          <video
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          >
            <source
              src="/portfolio/videos/hero-background.mp4"
              type="video/mp4"
            />
          </video>

          <div className="hero-overlay" />

          <div className="hero-content">
            <p className="eyebrow">● CREATIVE PRODUCTION & DIGITAL AGENCY</p>

            <h1>
              WE CREATE
              <br />
              STORIES
              <br />
              THAT <span>STAY WITH</span>
              <br />
              <span>YOU.</span>
            </h1>

            <p className="hero-description">
              We turn ideas into powerful visual experiences through films,
              photography and creative storytelling.
            </p>

            <a href="#work" className="hero-button">
              EXPLORE OUR WORK <span>↗</span>
            </a>
          </div>

          <div className="hero-bottom">
            <span>SCROLL TO EXPLORE</span>
            <span>REDROOM PICTURES © 2026</span>
          </div>
        </section>

        {/* BRAND CAROUSEL */}
        <BrandCarousel />
      </div>
      {/* PORTFOLIO */}
      <Portfolio />
      {/* SERVICES */}
      <Services />

      {/* VIDEOS */}
      <Videos />
<Contact/>

      {/* FOOTER */}
      <Footer/>
    </main>
  );
}
