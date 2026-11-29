/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // This is the setting that addresses the warning.
    // Add any other origins you access your dev server from.
    allowedDevOrigins: ["10.53.61.217"],
  },
};

export default nextConfig;
