const brands = [
  "Cedar Homes",
  "FORUM MALL",
  "Aster Medcity",
  "TATA",
  "SENSES ELECTRONICS",
  "Hosten",
  "Entgram",
];

export default function BrandCarousel() {
  return (
    <section className="brand-section">
      <p className="brand-heading">BRANDS & AGENCIES WE'VE WORKED WITH</p>

      <div className="brand-slider">
        <div className="brand-track">
          {[...brands, ...brands].map((brand, index) => (
            <div className="brand-item" key={index}>
              {brand}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
