
const brands = [
  { name: "Logo 1", src: "/portfolio/images/BEAUTY SILKS (1).png" },
  { name: "Fathima", src: "/portfolio/images/FAMILY.png" },
  { name: "Happiness", src: "/portfolio/images/FATHIMA.png" },
  {
    name: "Logo 4",
    src: "/portfolio/images/HAPPINESS LOGO WHITE.png",
  },
  { name: "Rita", src: "/portfolio/images/HONDA (1).png" },
  { name: "Laban", src: "/portfolio/images/LAVISH (1).png" },
  {
    name: "Lavish",
    src: "/portfolio/images/PARIS (1).png",
  },
  { name: "Logo 8", src: "/portfolio/images/QASAR (1).png" },
  { name: "Paris", src: "/portfolio/images/RITA (1).png" },
  { name: "SSV", src: "/portfolio/images/SSV.png" },
  { name: "Tylos", src: "/portfolio/images/TYLOS (1).png" },
  { name: "Logo 12", src: "/portfolio/images/YAS MARK (1).png" },
];

export default function BrandCarousel() {
  const repeatedBrands = [...brands, ...brands];

  return (
    <section className="brand-section">
      <p className="brand-heading">
        BRANDS & AGENCIES WE'VE WORKED WITH
      </p>

      <div className="brand-slider">
        <div className="brand-track">
          {repeatedBrands.map((brand, index) => (
            <div className="brand-item" key={`${brand.name}-${index}`}>
              <img src={brand.src} alt={brand.name} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
