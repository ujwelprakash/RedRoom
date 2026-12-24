const serviceGroups = [
  {
    title: "Production",
    description:
      "Shoots of every size, from a single reel to a full ad film, with the crew and gear to match.",
    services: [
      "Ad film shoots",
      "YouTube & podcast shoots",
      "Corporate videos",
      "Event coverage for social",
      "Promo shoots",
      "Product & brand shoots",
      "Music video shoots",
      "Social content days",
    ],
  },
  {
    title: "Post-production",
    description:
      "Editing, finishing and AI production for everything from feature films to a single reel.",
    services: [
      "AI video production",
      "Feature films & trailers",
      "Ad films & commercials",
      "Music videos",
      "Wedding films",
      "YouTube videos",
      "Podcasts",
      "Colour grading",
    ],
  },
  {
    title: "Social & ads",
    description:
      "Content that works on the feed, the ads behind it, and videos that explain your brand.",
    services: [
      "Social media content",
      "Social media management",
      "Meta ads",
      "Explainer videos",
    ],
  },
];

export default function Services() {
  return (
    <section className="services section" id="services">
      <p className="eyebrow">02 / WHAT WE DO</p>

      <div className="services-heading">
        <h2>
          OUR <span>SERVICES.</span>
        </h2>

        <p>
          From the first idea to the final frame, we create visual content that
          connects brands with people.
        </p>
      </div>

      <div className="services-grid">
        {serviceGroups.map((group) => (
          <article className="service-card" key={group.title}>
            <h3>{group.title}</h3>

            <ul className="service-list">
              {group.services.map((service) => (
                <li className="service-item" key={service}>
                  <span>{service}</span>
                  <span className="service-arrow" aria-hidden="true">
                    ↗
                  </span>
                </li>
              ))}
            </ul>

            <p className="service-description">{group.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
