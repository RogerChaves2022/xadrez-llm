import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Desabilita SSR para evitar hidratação SSR mismatches
  // Componentes client-side são renderizados apenas no browser
  experimental: {
    serverComponentsExternalPackages: [],
  },
};

export default nextConfig;
