/** @type {import('next').NextConfig} */
const nextConfig = {
  // The fixed dev badge lands in the visual-diff shots. Build and runtime errors still show.
  devIndicators: false,
  experimental: {
    optimizeCss: true,
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  images: {
    formats: ["image/webp", "image/avif"],
  },
  // Enable compression
  compress: true,
};

export default nextConfig;
