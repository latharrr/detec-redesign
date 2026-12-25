import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false, // its badge covers the price in the mobile buy bar
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
};

export default config;
