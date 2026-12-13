/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Brand stickers are local PNGs in /public/brand/parts; no remote loaders needed yet.
    formats: ["image/avif", "image/webp"],
  },
  // The admin can publish posts and send the newsletter, so no other website may show it in a frame
  // (clickjacking: a page that hides the admin under its own buttons). Same-site frames still work.
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
