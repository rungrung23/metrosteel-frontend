"use client";

import { useEffect, useState } from "react";

const slides = [
  { desktop: "https://metrosteel.co.id/wp-content/uploads/2025/11/Baner-web-update.png", mobile: "https://metrosteel.co.id/wp-content/uploads/2025/11/baner-metro-mobile.png", href: "/harga-update-besi-dan-bahan-bangunan/", alt: "Harga besi dan bahan bangunan Metro Steel" },
  { desktop: "https://metrosteel.co.id/wp-content/uploads/2025/09/Baner-web-update-2.png", mobile: "https://metrosteel.co.id/wp-content/uploads/2025/09/baner-metro-mobile-2.png", href: "/rental-alat-berat-metro-steel/", alt: "Rental alat berat Metro Steel" },
  { desktop: "https://metrosteel.co.id/wp-content/uploads/2025/07/Baner-web-1-1.png", mobile: "https://metrosteel.co.id/wp-content/uploads/2025/07/baner-metro-mobile-1.png", href: "/jasa-hotmix-aspal/", alt: "Layanan hotmix dan aspal Metro Steel" },
];

export default function HomeSlider() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive(value => (value + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);
  const slide = slides[active];
  return <section className="home-slider" aria-label="Promo dan layanan Metro Steel">
    <a className="home-slide" href={slide.href} aria-label={slide.alt}>
      <picture>
        <source media="(max-width: 760px)" srcSet={slide.mobile} />
        <img src={slide.desktop} alt={slide.alt} fetchPriority={active === 0 ? "high" : "auto"} />
      </picture>
    </a>
    <button className="slider-arrow slider-prev" onClick={() => setActive(value => (value + slides.length - 1) % slides.length)} aria-label="Slide sebelumnya">‹</button>
    <button className="slider-arrow slider-next" onClick={() => setActive(value => (value + 1) % slides.length)} aria-label="Slide berikutnya">›</button>
    <div className="slider-dots">{slides.map((item, index) => <button key={item.desktop} onClick={() => setActive(index)} aria-label={`Tampilkan slide ${index + 1}`} aria-current={active === index ? "true" : undefined} />)}</div>
  </section>;
}
