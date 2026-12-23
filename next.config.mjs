/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Imagens de patrocinadores enviadas pelo painel (o painel já reduz antes de enviar).
    serverActions: { bodySizeLimit: '4mb' },
  },
};

export default nextConfig;
