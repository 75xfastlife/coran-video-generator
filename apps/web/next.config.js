/** @type {import('next').NextConfig} */
const nextConfig = {
  // Export statique pour Cloudflare Pages
  output: "export",
  reactStrictMode: true,
  images: {
    unoptimized: true, // obligatoire avec output: "export"
  },
  transpilePackages: ["@coran/reciters", "@coran/quran-data"],
};

module.exports = nextConfig;
