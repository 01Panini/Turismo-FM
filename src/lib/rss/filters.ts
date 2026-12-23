import type { Prisma } from '@prisma/client';

/**
 * Notícias de feed que não entram no site: compilados de vídeo dos telejornais
 * (ex.: "VÍDEOS: Jornal Anhanguera 2ª Edição de terça-feira...").
 * Notícia comum que só cita um vídeo ("Vídeo mostra...") continua entrando.
 */
const BLOCKED_TITLE_PREFIXES = ['VÍDEOS:', 'VIDEOS:', 'VÍDEO:', 'VIDEO:'];
const BLOCKED_TITLE_TERMS = ['Jornal Anhanguera'];

export function isBlockedNewsTitle(title: string): boolean {
  const t = title.trim().toLowerCase();
  return (
    BLOCKED_TITLE_PREFIXES.some((p) => t.startsWith(p.toLowerCase())) ||
    BLOCKED_TITLE_TERMS.some((term) => t.includes(term.toLowerCase()))
  );
}

/** Mesmo critério, como filtro do Prisma, para esconder o que já está no banco. */
export const blockedNewsWhere: Prisma.NewsWhereInput = {
  OR: [
    ...BLOCKED_TITLE_PREFIXES.map((p) => ({ title: { startsWith: p, mode: 'insensitive' as const } })),
    ...BLOCKED_TITLE_TERMS.map((term) => ({ title: { contains: term, mode: 'insensitive' as const } })),
  ],
};
