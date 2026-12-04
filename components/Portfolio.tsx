
"use client";

import { useState } from "react";
import Image from "next/image";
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
      {/* HEADING */}
      <div className="portfolio-heading">
        <p className="portfolio-label">FEATURED WORK</p>

        <h2>
          Not projects. Scenes
          <br />
          suspended in space.
        </h2>
      </div>

      {/* CATEGORY FILTERS */}
      <div className="portfolio-filters">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={activeCategory === category ? "active" : ""}
          >
            {category}
          </button>
        ))}
      </div>

      {/* PORTFOLIO GRID */}
      <div className="portfolio-grid">
        {filteredItems.map((item, index) => (
          <article
            className={`portfolio-card portfolio-card-${index % 6}`}
            key={item.id}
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
          </article>
        ))}
      </div>
    </section>
  );
}
