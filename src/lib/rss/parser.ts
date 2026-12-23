/**
 * TurismoFM RSS Parser Strategy
 * Includes: 10s fetch timeout, Image extraction fallbacks, text sanitization, deterministic slug gen.
 */
import { createHash } from 'crypto';
import Parser from 'rss-parser';

type CustomItem = {
  mediaContent?: { $: { url: string } };
  mediaThumbnail?: { $: { url: string } };
  contentEncoded?: string;
  enclosure?: { url: string; type: string };
};

type ParsedFeedItem = Parser.Item & CustomItem & {
  content?: string;
  contentSnippet?: string;
  guid?: string;
  isoDate?: string;
  link?: string;
  pubDate?: string;
  title?: string;
};

const parser = new Parser<unknown, CustomItem>({
  customFields: {
    item: [
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['content:encoded', 'contentEncoded'],
      'enclosure',
    ],
  },
  timeout: 10000, // 10s built-in fetch timeout
});

/**
 * Lê o feed no charset certo. Alguns portais (ex.: Folha) mandam ISO-8859-1,
 * e ler como UTF-8 deixa os acentos como "�".
 */
function decodeFeed(buf: ArrayBuffer, contentType: string | null): string {
  const head = new TextDecoder('latin1').decode(buf.slice(0, 300));
  const fromXml = head.match(/encoding=["']([\w-]+)["']/i)?.[1];
  const fromHeader = contentType?.match(/charset=([\w-]+)/i)?.[1];
  const charset = (fromXml || fromHeader || 'utf-8').toLowerCase();
  try {
    return new TextDecoder(charset).decode(buf);
  } catch {
    return new TextDecoder('utf-8').decode(buf);
  }
}

export async function fetchFeed(url: string, sourceName: string) {
  // Promise wrapper as a secondary 10s timeout mechanism
  const fetchWithTimeout = async () => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, { 
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      clearTimeout(id);
      if (!response.ok) throw new Error(`HTTP Error Status: ${response.status}`);
      const xml = decodeFeed(await response.arrayBuffer(), response.headers.get('content-type'));
      return parser.parseString(xml);
    } catch (error: unknown) {
      clearTimeout(id);
      throw error;
    }
  };

  const feed = await fetchWithTimeout();

  return (feed.items as ParsedFeedItem[]).map((item: ParsedFeedItem) => {
    // 1. Fallback Image Strategy
    let imageUrl = '/images/news-placeholder.svg';
    
    if (item.mediaContent?.$?.url) {
      imageUrl = item.mediaContent.$.url;
    } else if (item.mediaThumbnail?.$?.url) {
      imageUrl = item.mediaThumbnail.$.url;
    } else if (item.enclosure?.url && item.enclosure.type?.startsWith('image/')) {
      imageUrl = item.enclosure.url;
    } else {
      // Regex fallback to find first img tag inside description or full content HTML
      const imgMatch = (item.content || '').match(/<img[^>]+src="([^">]+)"/)
        || (item.contentEncoded || '').match(/<img[^>]+src="([^">]+)"/);
      if (imgMatch) imageUrl = imgMatch[1];
    }

    // 2. Deterministic Slug Generation
    const normalizedTitle = (item.title || 'TurismoFM News')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const slugSeed = item.guid || item.link || `${item.title}-${item.pubDate || item.isoDate || ''}-${sourceName}`;
    const stableHash = createHash('sha1').update(slugSeed).digest('hex').slice(0, 10);
    const rawSlug = `${(normalizedTitle || 'turismofm-news').slice(0, 60)}-${stableHash}`;

    // 3. Description Sanitization and Truncation
    const rawDescription = item.contentSnippet || item.content || '';
    const cleanDescription = rawDescription.replace(/<[^>]*>?/gm, '').trim().slice(0, 300); 

    return {
      title: item.title || 'TurismoFM News',
      slug: rawSlug,
      description: cleanDescription,
      url: item.link || '',
      source: sourceName,
      image: imageUrl,
      publishedAt: new Date(item.isoDate || item.pubDate || new Date()),
    };
  });
}
