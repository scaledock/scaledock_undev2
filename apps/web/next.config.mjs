
/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    instrumentationHook: true,
  },
  async redirects() {
    return [
      {
        source: '/tasks',
        destination: '/projects',
        permanent: true,
      },
    ]
  },
};

export default nextConfig;
