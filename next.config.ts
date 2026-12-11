import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // O projeto tem instruções próprias para assistentes de IA (CLAUDE.md e
  // docs/05 - contribuicao/). Isto impede o `next dev` de gerar um AGENTS.md
  // concorrente na raiz.
  agentRules: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['res.cloudinary.com', 'cdn.jsdelivr.net'],
    unoptimized: true,
  },
  // O Guia de Projetos (/dashboard/guide) lê os arquivos Markdown de
  // conteudo/guia-de-projetos/ no servidor. Garante que eles vão junto no
  // deploy, mesmo quando a página é gerada sob demanda.
  outputFileTracingIncludes: {
    '/dashboard/guide/**': ['./conteudo/guia-de-projetos/**/*'],
  },
  // O painel administrativo mudou de /dashboard/admin-page para
  // /dashboard/admin. Mantém os endereços antigos funcionando.
  async redirects() {
    return [
      {
        source: '/dashboard/admin-page/:path*',
        destination: '/dashboard/admin/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
