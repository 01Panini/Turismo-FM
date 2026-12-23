import prisma from '@/lib/db';
import { fetchFeed } from '@/lib/rss/parser';
import { isBlockedNewsTitle } from '@/lib/rss/filters';
import { classifyNews } from '@/lib/rss/classify';
import { fetchOgImage, mapLimit } from '@/lib/rss/og-image';

const PLACEHOLDER_IMAGE = '/images/news-placeholder.svg';

/** Quantas notícias mais recentes de cada fonte entram por rodada. */
const MAX_ITEMS_PER_FEED = 30;
/** Limite total de notícias guardadas no banco. */
const MAX_STORED_NEWS = 1500;

export interface SyncResult {
  success: boolean;
  message: string;
  synced: number;
  deleted: number;
  errors: string[];
}

/**
 * RSS Service
 * Handles the business logic for fetching, parsing, and storing news from RSS feeds.
 * This service is decoupled from Next.js API routes to allow execution from standalone workers.
 */
export const rssService = {
  /**
   * Synchronizes all active RSS feeds.
   * Fetches data, generates deterministic slugs, and upserts into the database.
   */
  async syncAllFeeds(): Promise<SyncResult> {
    const results: SyncResult = {
      success: true,
      message: 'Sync process initialized',
      synced: 0,
      deleted: 0,
      errors: []
    };

    try {
      const activeFeeds = await prisma.rssFeed.findMany({
        where: { isActive: true },
        select: { url: true, name: true, category: true }
      });

      if (activeFeeds.length === 0) {
        results.message = 'No active RSS feeds to sync.';
        return results;
      }

      // Busca todas as fontes ao mesmo tempo e grava cada uma num só comando,
      // para a rotina caber no tempo da Vercel mesmo com muitas fontes.
      const feedResults = await Promise.allSettled(
        activeFeeds.map(async (source) => {
          const items = await fetchFeed(source.url, source.name);
          const fresh = items
            .filter((item) => !isBlockedNewsTitle(item.title))
            .slice(0, MAX_ITEMS_PER_FEED);
          if (fresh.length === 0) return 0;

          // O que já está no banco (para não buscar foto de novo à toa).
          const existing = await prisma.news.findMany({
            where: { slug: { in: fresh.map((i) => i.slug) } },
            select: { slug: true, image: true },
          });
          const existingBySlug = new Map(existing.map((e) => [e.slug, e.image]));

          // Sem foto no feed: tenta a imagem de capa da página da matéria.
          await mapLimit(fresh, 6, async (item) => {
            const stored = existingBySlug.get(item.slug);
            const needsImage = item.image === PLACEHOLDER_IMAGE && (stored === undefined || stored === PLACEHOLDER_IMAGE);
            if (!needsImage) return;
            const og = await fetchOgImage(item.url);
            if (!og) return;
            item.image = og;
            if (stored === PLACEHOLDER_IMAGE) {
              await prisma.news.update({ where: { slug: item.slug }, data: { image: og } });
            }
          });

          const toCreate = fresh.filter((item) => !existingBySlug.has(item.slug));
          if (toCreate.length === 0) return 0;
          const { count } = await prisma.news.createMany({
            data: toCreate.map((item) => ({
              ...item,
              category: classifyNews(item, source.category, source.name),
            })),
            skipDuplicates: true,
          });
          console.log(`[RSS-SERVICE] ${source.name}: ${items.length} lidas, ${count} novas`);
          return count;
        })
      );

      feedResults.forEach((r, i) => {
        if (r.status === 'fulfilled') {
          results.synced += r.value;
        } else {
          const source = activeFeeds[i];
          const reason = r.reason instanceof Error ? r.reason.message : String(r.reason);
          const errMsg = `Failed to fetch feed ${source.name}: ${reason}`;
          console.error(`[RSS-SERVICE] ${errMsg}`);
          results.errors.push(errMsg);
        }
      });

      // Cleanup phase
      const pruneResults = await this.pruneOldRecords();
      results.deleted = pruneResults;
      results.message = `Sync complete: ${results.synced} items synced, ${results.deleted} items pruned.`;

    } catch (error) {
      results.success = false;
      const errMsg = `Critical Sync Error: ${error instanceof Error ? error.message : String(error)}`;
      console.error(`[RSS-SERVICE] ${errMsg}`);
      results.errors.push(errMsg);
      results.message = 'Sync failed completely';
    }

    return results;
  },

  /**
   * Prunes old records based on retention policies.
   * 1. Deletes records older than 30 days.
   * 2. Enforces a hard limit of MAX_STORED_NEWS records.
   */
  async pruneOldRecords(): Promise<number> {
    let totalDeleted = 0;

    try {
      // 1. Time-based retention (30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { count: timeDeleted } = await prisma.news.deleteMany({
        where: { createdAt: { lt: thirtyDaysAgo } }
      });
      totalDeleted += timeDeleted;

      // 2. Count-based retention
      const currentCount = await prisma.news.count();
      if (currentCount > MAX_STORED_NEWS) {
        const recordsToDelete = currentCount - MAX_STORED_NEWS;
        const staleNews = await prisma.news.findMany({
          orderBy: { publishedAt: 'asc' },
          take: recordsToDelete,
          select: { id: true }
        });
        
        const staleIds = staleNews.map(n => n.id);
        const { count: limitDeleted } = await prisma.news.deleteMany({
          where: { id: { in: staleIds } }
        });
        totalDeleted += limitDeleted;
      }

      console.log(`[RSS-SERVICE] Pruning complete: ${totalDeleted} records removed.`);
      return totalDeleted;
    } catch (pruneError) {
      console.error('[RSS-SERVICE] Pruning error:', pruneError);
      return totalDeleted;
    }
  }
};
