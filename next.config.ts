import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/pasang-baja-ringan", destination: "/pasang-baja-ringan-di-metro-steel-aja/", permanent: true },
      { source: "/hotmix-aspal", destination: "/jasa-hotmix-aspal/", permanent: true },
      { source: "/rental-alat-berat", destination: "/rental-alat-berat-metro-steel/", permanent: true },
      { source: "/kontak-kami", destination: "/kontak-kami-official-metro-steel/", permanent: true },
    ];
  },
};

export default nextConfig;
