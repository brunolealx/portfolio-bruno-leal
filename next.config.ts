import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // o jogo mudou de nome: links antigos continuam funcionando
  async redirects() {
    return [{ source: "/fabrica-zero", destination: "/escape-from-a-fabrica", permanent: true }];
  },
};

export default nextConfig;
