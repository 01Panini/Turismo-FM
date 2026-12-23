import prisma from '@/lib/db';

export const dynamic = 'force-dynamic';

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

// Serve as imagens enviadas pelo painel (patrocinadores e programas). O endereço leva ?v=
// com a data do envio, então pode ficar em cache por muito tempo.
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const image = await prisma.siteImage.findUnique({ where: { id: params.id } });
    if (!image || !ALLOWED.has(image.mime)) {
      return new Response('Not found', { status: 404 });
    }
    return new Response(new Uint8Array(image.data), {
      headers: {
        'Content-Type': image.mime,
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
