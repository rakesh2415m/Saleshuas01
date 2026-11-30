import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@electric-sql/pglite"],
  poweredByHeader: false,
  images: { unoptimized: true },
  // links from the GitHub Pages version (pricing.html, blog-x.html …) keep working
  async redirects() {
    const legal = ["privacy", "terms", "refunds", "cookies"];
    return [
      { source: "/index.html", destination: "/", permanent: true },
      ...legal.map((d) => ({ source: `/${d}.html`, destination: `/legal/${d}`, permanent: true })),
      { source: "/blog-:slug.html", destination: "/blog/:slug", permanent: true },
      { source: "/:page.html", destination: "/:page", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
