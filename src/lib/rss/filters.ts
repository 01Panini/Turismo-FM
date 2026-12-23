import type { Prisma } from '@prisma/client';

/**
 * Notícias de feed que não entram no site:
 * - compilados de vídeo dos telejornais ("VÍDEOS: Jornal Anhanguera 2ª Edição de terça-feira...");
 * - previsões do tempo automáticas de outras cidades (só a de Goiatuba fica);
 * - edições-resumo dos telejornais, que são só o nome do programa e a data
 *   ("Bom dia Goiás, 23 de dezembro de 2026").
 * Notícia comum que só cita um vídeo ("Vídeo mostra...") continua entrando.
 */
const BLOCKED_TITLE_PREFIXES = ['VÍDEOS:', 'VIDEOS:', 'VÍDEO:', 'VIDEO:'];
/** Previsões do tempo automáticas: só fica a de Goiatuba (pedido da rádio). */
const WEATHER_PREFIX = 'Previsão do tempo';
const WEATHER_KEEP_CITY = 'Goiatuba';
const BLOCKED_TITLE_TERMS = ['Jornal Anhanguera'];
/** Programas de TV cujas edições-resumo trazem o nome do programa no começo do título. */
const NEWSCAST_NAMES = [
  'Bom dia Goiás',
  'Bom Dia GO',
  'Globo Esporte',
  'JA1',
  'JA2',
  'Jornal Nacional',
  'Jornal Hoje',
  'Jornal da Globo',
  'Bom Dia Brasil',
  'Fantástico',
];
const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
/** Título que é só "Nome, 23 de dezembro de 2026" (com ou sem dia da semana). */
const DATE_ONLY_TITLE = new RegExp(
  `^[^,:]{2,60},\\s*(?:[a-zç-]+,\\s*)?\\d{1,2}\\s+de\\s+(?:${MONTHS.join('|')})(?:\\s+de\\s+\\d{4})?\\.?$`,
  'i'
);

export function isBlockedNewsTitle(title: string): boolean {
  const raw = title.trim();
  const t = raw.toLowerCase();
  return (
    BLOCKED_TITLE_PREFIXES.some((p) => t.startsWith(p.toLowerCase())) ||
    BLOCKED_TITLE_TERMS.some((term) => t.includes(term.toLowerCase())) ||
    raw.includes('\uFFFD') ||
    (t.startsWith(WEATHER_PREFIX.toLowerCase()) && !t.includes(WEATHER_KEEP_CITY.toLowerCase())) ||
    DATE_ONLY_TITLE.test(raw) ||
    NEWSCAST_NAMES.some((n) => t.startsWith(n.toLowerCase()) && MONTHS.some((m) => t.includes(` de ${m}`)))
  );
}

/** Mesmo critério, como filtro do Prisma, para esconder o que já está no banco. */
export const blockedNewsWhere: Prisma.NewsWhereInput = {
  OR: [
    // título com acento quebrado (lido no charset errado)
    { title: { contains: '\uFFFD' } },
    {
      AND: [
        { title: { startsWith: WEATHER_PREFIX, mode: 'insensitive' as const } },
        { NOT: { title: { contains: WEATHER_KEEP_CITY, mode: 'insensitive' as const } } },
      ],
    },
    ...BLOCKED_TITLE_PREFIXES.map((p) => ({ title: { startsWith: p, mode: 'insensitive' as const } })),
    ...BLOCKED_TITLE_TERMS.map((term) => ({ title: { contains: term, mode: 'insensitive' as const } })),
    ...NEWSCAST_NAMES.map((n) => ({
      AND: [
        { title: { startsWith: n, mode: 'insensitive' as const } },
        { OR: MONTHS.map((m) => ({ title: { contains: ` de ${m}`, mode: 'insensitive' as const } })) },
      ],
    })),
  ],
};
