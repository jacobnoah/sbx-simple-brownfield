import type { NextConfig } from "next";

// The API address comes from API_URL (see .env.example). The browser only ever
// calls /api/* on the Next server, which forwards to the API, so the API needs
// no CORS setup.
const apiUrl = process.env.API_URL?.replace(/\/+$/, "");

if (!apiUrl) {
  console.warn("API_URL is not set. /api requests will fail. Copy .env.example to .env.local.");
}

const nextConfig: NextConfig = {
  async rewrites() {
    return apiUrl ? [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }] : [];
  },
};

export default nextConfig;
