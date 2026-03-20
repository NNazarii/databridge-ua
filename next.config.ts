import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-lib', 'fontkit'],
  outputFileTracingIncludes: {
    '/api/**': ['./src/lib/fonts/**/*'],
  },
};

export default nextConfig;
