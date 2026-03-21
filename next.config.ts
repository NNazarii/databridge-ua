import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-lib', 'fontkit'],
  outputFileTracingIncludes: {
    '/api/**': ['./public/fonts/**/*'],
  },
};

export default nextConfig;
