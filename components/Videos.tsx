"use client";

import { useEffect, useState } from "react";

const videos = [
  {
    id: 1,
    title: "Ad Film Production",
    category: "AD FILM",
    year: "2026",
    description:
      "Creative advertising films produced with cinematic visuals and storytelling.",
    video: "/portfolio/videos/ad-film-01.mp4",
  },
  {
    id: 2,
    title: "Brand Campaign",
    category: "BRAND FILM",
    year: "2026",
    description:
      "Brand-focused visual content created to connect businesses with their audience.",
    video: "/portfolio/videos/brand-video-01.mp4",
  },
  {
    id: 3,
    title: "Music Video",
    category: "MUSIC VIDEO",
    year: "2026",
    description:
      "Visual storytelling through creative direction, cinematography and music.",
    video: "/portfolio/videos/music-video-01.mp4",
  },
  {
    id: 4,
    title: "Event Highlights",
    category: "EVENT COVERAGE",
    year: "2026",
    description:
      "Capturing memorable moments through engaging event films and highlights.",
    video: "/portfolio/videos/event-01.mp4",
  },
  {
    id: 5,
    title: "Music Video",
    category: "MUSIC VIDEO",
    year: "2026",
    description:
      "Visual storytelling through creative direction, cinematography and music.",
    video: "/portfolio/videos/music-video-01.mp4",
  },
  {
    id: 6,
    title: "Event Highlights",
    category: "EVENT COVERAGE",
    year: "2026",
    description:
      "Capturing memorable moments through engaging event films and highlights.",
    video: "/portfolio/videos/event-01.mp4",
  },
];

export default function Videos() {
  const [selectedVideo, setSelectedVideo] = useState<
    (typeof videos)[number] | null
  >(null);

  useEffect(() => {
    if (!selectedVideo) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVideo(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedVideo]);

  return (
    <section className="videos section" id="videos">
      <p className="eyebrow">04 / WATCH OUR WORK</p>

      <div className="videos-heading">
        <h2>
          STORIES IN <span>MOTION.</span>
        </h2>

        <p>
          From cinematic advertisements to creative brand films, explore our
          work through the lens.
        </p>
      </div>

      <div className="videos-grid">
        {videos.map((item) => (
          <article className="video-card" key={item.id}>
            <button
              type="button"
              className="video-preview"
              onClick={() => setSelectedVideo(item)}
              aria-label={`Play ${item.title}`}
            >
              <video
                className="video-background"
                muted
                playsInline
                preload="metadata"
                aria-hidden="true"
                tabIndex={-1}
              >
                <source src={item.video} type="video/mp4" />
              </video>

              <video
                className="video-main"
                muted
                playsInline
                preload="metadata"
                aria-hidden="true"
                tabIndex={-1}
              >
                <source src={item.video} type="video/mp4" />
              </video>

              <span className="video-play-button">▶</span>
            </button>

            <div className="video-info">
              <div className="video-meta">
                <span>{item.category}</span>
                <span>/</span>
                <span>{item.year}</span>
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>

      {selectedVideo && (
        <div
          className="video-modal"
          onClick={() => setSelectedVideo(null)}
          role="presentation"
        >
          <button
            type="button"
            className="video-modal-close"
            onClick={() => setSelectedVideo(null)}
            aria-label="Close video"
          >
            ×
          </button>

          <div
            className="video-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <video
              key={selectedVideo.id}
              controls
              autoPlay
              playsInline
              preload="auto"
            >
              <source src={selectedVideo.video} type="video/mp4" />
              Your browser does not support video playback.
            </video>
          </div>
        </div>
      )}
    </section>
  );
}
