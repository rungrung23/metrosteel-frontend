import type { Metadata } from "next";
import Link from "next/link";
import { serviceLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "Produk & Layanan",
  description: "Produk dan layanan Metro Steel Bandung: harga besi, pemasangan baja ringan, jasa hotmix aspal, dan rental alat berat.",
};

export default function ProductsPage() {
  return <main className="wrap">
    <div className="eyebrow">Metro Steel</div>
    <h1 className="section-title">Produk & Layanan</h1>
    <p className="lead">Pilih kebutuhan material dan layanan konstruksi Metro Steel. Setiap layanan memiliki halaman informasi tersendiri.</p>
    <div className="card-grid">
      {serviceLinks.map(item => <article className="service-card" key={item.href}>
        <h2>{item.title}</h2><p>{item.description}</p><Link className="card-link" href={item.href}>Lihat detail layanan →</Link>
      </article>)}
    </div>
  </main>;
}
