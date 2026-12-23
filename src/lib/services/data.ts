import prisma from '@/lib/db';
import { blockedNewsWhere } from '@/lib/rss/filters';
import { 
  News as PrismaNews,
  Host as PrismaHost,
  Program as PrismaProgram,
  Sponsor as PrismaSponsor,
  Setting as PrismaSetting
} from '@prisma/client';
import { 
  MOCK_SETTINGS, 
  MOCK_SPONSORS, 
  MOCK_HOSTS, 
  MOCK_PROGRAMS, 
  MOCK_NEWS 
} from '@/lib/mocks/data';
import { Host, NewsItem, Program, Setting, Sponsor } from '@/lib/types';

/**
 * Transformation Layer: Prisma -> Domain Types
 */

function transformSetting(s: PrismaSetting): Setting {
  return {
    id: s.id,
    streamUrl: s.streamUrl,
    instagramUrl: s.instagramUrl,
    contactEmail: s.contactEmail
  };
}

function transformSponsor(s: PrismaSponsor): Sponsor {
  return {
    id: s.id,
    name: s.name,
    logo: s.logo,
    website: s.website,
    segment: s.segment,
    whatsapp: s.whatsapp,
    featured: s.featured,
    active: s.active,
    sortOrder: s.sortOrder
  };
}

function transformHost(h: PrismaHost): Host {
  return {
    id: h.id,
    name: h.name,
    bio: h.bio,
    avatar: h.avatar,
    role: h.role,
    sortOrder: h.sortOrder
  };
}

function transformProgram(p: PrismaProgram): Program {
  return {
    id: p.id,
    title: p.title,
    dayOfWeek: p.dayOfWeek,
    startTime: p.startTime,
    endTime: p.endTime,
    hostName: p.hostName,
    image: p.image ?? null,
  };
}

function transformNews(n: PrismaNews): NewsItem {
  return {
    id: n.id,
    title: n.title,
    slug: n.slug,
    description: n.description,
    image: n.image,
    source: n.source,
    category: n.category,
    url: n.url,
    publishedAt: n.publishedAt
  };
}

/**
 * Helper to check if the database is configured.
 */
function hasDatabase(): boolean {
  return !!process.env.DATABASE_URL;
}

export async function getSettings(): Promise<Setting> {
  if (hasDatabase()) {
    try {
      const dbSettings = await prisma.setting.findFirst();
      if (dbSettings) return transformSetting(dbSettings);
    } catch {
      console.warn("DB Error on getSettings, falling back to mock");
    }
  }
  return MOCK_SETTINGS as Setting;
}

export async function getSponsors(includeInactive = false): Promise<Sponsor[]> {
  if (hasDatabase()) {
    try {
      const dbSponsors = await prisma.sponsor.findMany({
        where: includeInactive ? undefined : { active: true },
        orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { name: 'asc' }],
      });
      return dbSponsors.map(transformSponsor);
    } catch {
      console.warn("DB Error on getSponsors, falling back to mock");
    }
  }
  return MOCK_SPONSORS as Sponsor[];
}

export async function getHosts(): Promise<Host[]> {
  if (hasDatabase()) {
    try {
      const dbHosts = await prisma.host.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
      return dbHosts.map(transformHost);
    } catch {
      console.warn("DB Error on getHosts, falling back to mock");
    }
  }
  return MOCK_HOSTS as Host[];
}

export async function getPrograms(): Promise<Program[]> {
  if (hasDatabase()) {
    try {
      const dbPrograms = await prisma.program.findMany({
        orderBy: [
          { dayOfWeek: 'asc' },
          { startTime: 'asc' }
        ]
      });
      return dbPrograms.map(transformProgram);
    } catch {
      console.warn("DB Error on getPrograms, falling back to mock");
    }
  }
  return MOCK_PROGRAMS as Program[];
}

const PLACEHOLDER_IMAGE = '/images/news-placeholder.svg';

/**
 * Notícias de uma ou mais abas para a home. Dá preferência às que têm foto;
 * só completa com as sem foto se faltar.
 */
export async function getNewsByCategory(category: string | string[], limit: number = 10): Promise<NewsItem[]> {
  const categories = Array.isArray(category) ? category : [category];
  if (hasDatabase()) {
    try {
      const withImage = await prisma.news.findMany({
        where: {
          category: { in: categories },
          NOT: [blockedNewsWhere, { image: PLACEHOLDER_IMAGE }],
          image: { not: null },
        },
        orderBy: { publishedAt: 'desc' },
        take: limit
      });
      if (withImage.length >= limit) return withImage.map(transformNews);
      const rest = await prisma.news.findMany({
        where: { category: { in: categories }, NOT: blockedNewsWhere, id: { notIn: withImage.map((n) => n.id) } },
        orderBy: { publishedAt: 'desc' },
        take: limit - withImage.length
      });
      return [...withImage, ...rest].map(transformNews);
    } catch {
      console.warn(`DB Error on getNewsByCategory(${categories.join(',')}), falling back to mock`);
    }
  }
  const filtered = MOCK_NEWS.filter((n: NewsItem) => categories.includes(n.category)).slice(0, limit);
  return filtered as NewsItem[];
}

export type NewsTab = 'todas' | 'goias' | 'brasil' | 'mundo';

const TAB_CATEGORIES: Record<NewsTab, string[] | null> = {
  todas: null,
  goias: ['REGIONAL'],
  brasil: ['BRASIL'],
  mundo: ['MUNDO'],
};

/**
 * Lista da página de notícias: mistura as fontes (no máximo `perSource` de cada uma)
 * para nenhum portal tomar a página toda, e mostra as mais recentes primeiro.
 */
export async function getNewsForTab(tab: NewsTab, total: number = 48, perSource: number = 8): Promise<NewsItem[]> {
  if (!hasDatabase()) return (MOCK_NEWS as NewsItem[]).slice(0, total);
  try {
    const categories = TAB_CATEGORIES[tab];
    const recent = await prisma.news.findMany({
      where: {
        NOT: blockedNewsWhere,
        ...(categories ? { category: { in: categories } } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      take: 400,
    });
    const perSourceCount = new Map<string, number>();
    const picked = recent.filter((n) => {
      const c = perSourceCount.get(n.source) ?? 0;
      if (c >= perSource) return false;
      perSourceCount.set(n.source, c + 1);
      return true;
    });
    // Numa aba com poucas fontes, completa com as demais mais recentes.
    if (picked.length < total) {
      const pickedIds = new Set(picked.map((n) => n.id));
      for (const n of recent) {
        if (picked.length >= total) break;
        if (!pickedIds.has(n.id)) picked.push(n);
      }
      picked.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
    }
    return picked.slice(0, total).map(transformNews);
  } catch {
    console.warn(`DB Error on getNewsForTab(${tab}), falling back to mock`);
    return (MOCK_NEWS as NewsItem[]).slice(0, total);
  }
}

export async function getLatestNews(limit: number = 10): Promise<NewsItem[]> {
  if (hasDatabase()) {
    try {
      const dbNews = await prisma.news.findMany({
        where: { NOT: blockedNewsWhere },
        orderBy: { publishedAt: 'desc' },
        take: limit
      });
      return dbNews.map(transformNews);
    } catch {
      console.warn("DB Error on getLatestNews, falling back to mock");
    }
  }
  return (MOCK_NEWS as NewsItem[]).slice(0, limit);
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  if (hasDatabase()) {
    try {
      const dbArticle = await prisma.news.findUnique({
        where: { slug }
      });
      if (dbArticle) return transformNews(dbArticle);
    } catch (e) {
      console.warn("DB Error on getNewsBySlug, checking mock", e);
    }
  }
  
  const mockArticle = (MOCK_NEWS as NewsItem[]).find(n => n.slug === slug);
  return mockArticle || null;
}
