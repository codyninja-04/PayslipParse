/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // pdf-parse ships test assets and uses fs at runtime, keep it external
    // so Next does not try to bundle it on the server.
    serverComponentsExternalPackages: ['pdf-parse'],
  },
};

export default nextConfig;
