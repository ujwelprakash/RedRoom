"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { portfolioItems } from "../data/portfolio";

export default function Portfolio() {
  const categories = [
    "All",
    ...Array.from(new Set(portfolioItems.map((item) => item.category))),
  ];

  const [activeCategory, setActiveCategory] = useState("All");

  const filteredItems =
    activeCategory === "All"
      ? portfolioItems
      : portfolioItems.filter((item) => item.category === activeCategory);

  return (
    <section className="portfolio section" id="work">
      <div className="portfolio-heading">
        <p className="portfolio-label">FEATURED WORK</p>

        <h2>
          Not projects. Scenes
          <br />
          suspended in space.
        </h2>
      </div>

      <div className="portfolio-filters">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={activeCategory === category ? "active" : ""}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="portfolio-grid">
        {filteredItems.map((item, index) => (
          <Link
            href="/VideosSection"
            className={`portfolio-card portfolio-card-${index % 6}`}
            key={item.id}
            aria-label={`View videos for ${item.title}`}
          >
            <div className="portfolio-image">
              <Image
                src={item.image}
                alt={item.title}
                fill
                priority={index < 3}
                sizes="(max-width: 600px) 90vw, (max-width: 900px) 45vw, 30vw"
              />
            </div>

            <div className="portfolio-info">
              <h3>{item.title}</h3>
              <span>{item.category}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
