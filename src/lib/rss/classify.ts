/**
 * Decide em que aba a notícia entra, olhando o conteúdo e não só a fonte:
 * - GOIAS (gravado como REGIONAL): fala de Goiás ou de cidades goianas, venha de qual portal vier;
 * - MUNDO: notícia internacional (seção de mundo do portal ou fonte de mundo);
 * - BRASIL: o resto das notícias nacionais.
 */
export type NewsCategory = 'REGIONAL' | 'BRASIL' | 'MUNDO';

const GOIAS_TERMS = [
  'goiás', 'goias', 'goiânia', 'goiania', 'goiano', 'goiana', 'goianos', 'goianas', 'goianiense',
  'goiatuba', 'anápolis', 'anapolis', 'aparecida de goiânia', 'rio verde', 'itumbiara',
  'caldas novas', 'morrinhos', 'jataí', 'jatai', 'catalão', 'luziânia', 'formosa (go)',
  'trindade (go)', 'senador canedo', 'valparaíso de goiás', 'águas lindas', 'pirenópolis',
  'mineiros (go)', 'quirinópolis', 'piracanjuba', 'buriti alegre', 'pontalina', 'joviânia',
  'bom jesus de goiás', 'vicentinópolis', 'panamá (go)', 'edéia', 'cromínia',
];

const WORLD_URL_HINTS = ['/mundo/', '/internacional/', '/world/', '/poder-internacional/'];

function mentionsGoias(text: string): boolean {
  const t = ` ${text.toLowerCase()} `;
  return GOIAS_TERMS.some((term) => {
    const i = t.indexOf(term);
    if (i < 0) return false;
    // evita pegar pedaço de outra palavra (ex.: "goianésia" já começa com "goian")
    const before = t[i - 1];
    return !/[a-zà-ú]/i.test(before);
  });
}

export function classifyNews(
  item: { title: string; description?: string | null; url?: string | null },
  feedCategory: string,
  feedName: string
): NewsCategory {
  const text = `${item.title} ${item.description ?? ''}`;
  if (feedCategory === 'REGIONAL' || mentionsGoias(text)) return 'REGIONAL';
  const url = (item.url ?? '').toLowerCase();
  if (/mundo|internacional|world/i.test(feedName) || WORLD_URL_HINTS.some((h) => url.includes(h))) {
    return 'MUNDO';
  }
  if (feedCategory === 'MUNDO' && /bbc/i.test(feedName)) return 'MUNDO';
  return 'BRASIL';
}
