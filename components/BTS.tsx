"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const btsItems = [
  {
    title: "Behind the Scenes",
    image: "/portfolio/images/POSTER/POSTER2.jpeg",
    slug: "behind-the-scenes",
  },
  {
    title: "Creative Production",
    image: "/portfolio/images/POSTER/POSTER15.jpeg",
    slug: "creative-production",
  },
  {
    title: "On Set Moments",
    image: "/portfolio/images/POSTER/POSTER16.jpeg",
    slug: "on-set-moments",
  },
  {
    title: "Our Process",
    image: "/portfolio/images/POSTER/POSTER9.jpeg",
    slug: "our-process",
  },
  {
    title: "The Crew",
    image: "/portfolio/images/POSTER/POSTER10.jpeg",
    slug: "the-crew",
  },
];

export default function BTS() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Phones have no hover, so the photos open when scrolled into view.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !window.matchMedia("(hover: none)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.6 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="bts-section" id="bts">
      <div className="bts-heading">
        <p className="bts-label">BEHIND THE SCENES</p>
        <h2>
          More than what
          <br />
          meets the <span>camera.</span>
        </h2>
        <p className="bts-description">
          A glimpse into the people, creativity and moments behind every frame.
        </p>
      </div>

      <div ref={stageRef} className={`bts-stage${inView ? " is-open" : ""}`}>
        {btsItems.map((item) => (
          <Link
            key={item.slug}
            href="/poster-full"
            className="bts-card"
            aria-label={`View ${item.title}`}
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 600px) 27vw, 150px"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
