import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Partial Prerendering: scheletul paginii static din CDN, datele prin streaming (ARCHITECTURE §9.4).
  cacheComponents: true,
  // Anul din subsol, fixat la build (o valoare `new Date()` în pagină ar opri prerender-ul static).
  env: {
    BUILD_YEAR: String(new Date().getFullYear()),
  },
  images: {
    formats: ["image/webp"],
  },
};

export default nextConfig;
