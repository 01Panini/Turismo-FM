'use server'

import prisma from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { Host, NewsItem, RssFeed, Setting, Sponsor } from '@/lib/types'

function getRequiredTextValue(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === 'string' ? value.trim() : '';
}

function getOptionalTextValue(formData: FormData, field: string): string | null {
  const value = formData.get(field);
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

// ----- Settings Actions -----
export async function getAdminSettings(): Promise<Setting | null> {
  try {
    const settings = await prisma.setting.findFirst();
    return settings as Setting | null;
  } catch {
    console.warn("DB not connected, returning null for getAdminSettings");
    return null;
  }
}

export async function updateSettings(data: { streamUrl?: string, instagramUrl?: string, contactEmail?: string}): Promise<void> {
  try {
    const existing = await prisma.setting.findFirst();
    if (existing) {
      await prisma.setting.update({
        where: { id: existing.id },
        data
      });
    } else {
      await prisma.setting.create({
        data
      });
    }
  } catch (error) {
    console.warn("DB error on updateSettings - ignoring update", error);
  }
  revalidatePath('/');
  revalidatePath('/admin/stream');
}

// ----- Sponsor Actions -----
export async function getSponsors(): Promise<Sponsor[]> {
  try {
    const sponsors = await prisma.sponsor.findMany({ orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { name: 'asc' }] });
    return sponsors as Sponsor[];
  } catch {
    return [];
  }
}

function getSponsorExtras(formData: FormData) {
  const digits = String(formData.get('whatsapp') ?? '').replace(/\D/g, '');
  const sortOrder = Number.parseInt(String(formData.get('sortOrder') ?? ''), 10);
  return {
    segment: getOptionalTextValue(formData, 'segment'),
    whatsapp: digits.length >= 10 && digits.length <= 15 ? digits : null,
    featured: formData.get('featured') === 'on',
    active: formData.get('active') === 'on',
    sortOrder: Number.isFinite(sortOrder) ? Math.max(-999, Math.min(999, sortOrder)) : 0,
  };
}

const IMAGE_ROUTE = '/api/imagens/';
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Aceita endereço completo (https://...) ou caminho do próprio site (/images/...). */
function cleanImageUrl(value: string | null): string | null {
  if (!value) return null;
  if (/^https?:\/\/\S+$/i.test(value)) return value;
  if (/^\/(?!\/)\S*$/.test(value)) return value;
  return null;
}

/** Confere pelos primeiros bytes que o arquivo é mesmo JPG, PNG ou WebP. */
function sniffImageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) return 'image/webp';
  return null;
}

/** Guarda a imagem arrastada no painel e devolve o endereço dela, ou null se não veio imagem válida. */
async function saveUploadedImage(imageId: string, formData: FormData): Promise<string | null> {
  const file = formData.get('imageFile');
  if (!file || typeof file === 'string' || file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return null;
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffImageMime(bytes);
  if (!mime) return null;

  await prisma.siteImage.upsert({
    where: { id: imageId },
    create: { id: imageId, data: bytes, mime },
    update: { data: bytes, mime },
  });
  return `${IMAGE_ROUTE}${imageId}?v=${Date.now()}`;
}

/** Apaga a imagem guardada quando o cadastro deixou de usá-la. */
async function dropUnusedImage(imageId: string, currentUrl: string | null) {
  if (!currentUrl || !currentUrl.startsWith(`${IMAGE_ROUTE}${imageId}`)) {
    await prisma.siteImage.deleteMany({ where: { id: imageId } });
  }
}

export async function createSponsor(formData: FormData): Promise<void> {
  const name = getRequiredTextValue(formData, 'name');
  const logo = cleanImageUrl(getOptionalTextValue(formData, 'logo'));
  const website = getOptionalTextValue(formData, 'website');
  const extra = getSponsorExtras(formData);

  if (!name) {
    return;
  }

  try {
    const created = await prisma.sponsor.create({
      data: { name, logo, website, ...extra },
    });
    const uploaded = await saveUploadedImage(`patrocinador-${created.id}`, formData);
    if (uploaded) {
      await prisma.sponsor.update({ where: { id: created.id }, data: { logo: uploaded } });
    }
  } catch (error) {
    console.warn("DB error on createSponsor - ignoring update", error);
  }

  revalidatePath('/');
  revalidatePath('/admin/sponsors');
}

export async function deleteSponsor(id: string): Promise<void> {
  try {
    await prisma.sponsor.delete({ where: { id }});
    await prisma.siteImage.deleteMany({ where: { id: `patrocinador-${id}` } });
  } catch (error) {
    console.warn("DB error on deleteSponsor - ignoring update", error);
  }

  revalidatePath('/');
  revalidatePath('/admin/sponsors');
}

export async function updateSponsor(id: string, formData: FormData): Promise<void> {
  const name = getRequiredTextValue(formData, 'name');
  const typedLogo = cleanImageUrl(getOptionalTextValue(formData, 'logo'));
  const website = getOptionalTextValue(formData, 'website');
  const extra = getSponsorExtras(formData);

  if (!name) {
    return;
  }

  try {
    const uploaded = await saveUploadedImage(`patrocinador-${id}`, formData);
    const logo = uploaded ?? typedLogo;
    await prisma.sponsor.update({
      where: { id },
      data: { name, logo, website, ...extra },
    });
    await dropUnusedImage(`patrocinador-${id}`, logo);
  } catch (error) {
    console.warn('DB error on updateSponsor - ignoring update', error);
  }

  revalidatePath('/');
  revalidatePath('/admin/sponsors');
}
// ----- Host Actions -----
function getSortOrder(formData: FormData): number {
  const value = Number.parseInt(String(formData.get('sortOrder') ?? ''), 10);
  return Number.isFinite(value) ? Math.max(-999, Math.min(999, value)) : 0;
}

export async function getHosts(): Promise<Host[]> {
  try {
    const hosts = await prisma.host.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
    return hosts as Host[];
  } catch {
    return [];
  }
}

export async function createHost(formData: FormData): Promise<void> {
  const name = getRequiredTextValue(formData, 'name');
  const bio = getOptionalTextValue(formData, 'bio');
  const avatar = getOptionalTextValue(formData, 'avatar');
  const role = getOptionalTextValue(formData, 'role');
  const sortOrder = getSortOrder(formData);

  if (!name) {
    return;
  }

  try {
    await prisma.host.create({
      data: { name, bio, avatar, role, sortOrder },
    });
  } catch (error) {
    console.warn("DB error on createHost - ignoring update", error);
  }

  revalidatePath('/');
  revalidatePath('/admin/hosts');
}

export async function deleteHost(id: string): Promise<void> {
  try {
    await prisma.host.delete({ where: { id }});
  } catch (error) {
    console.warn("DB error on deleteHost - ignoring update", error);
  }

  revalidatePath('/');
  revalidatePath('/admin/hosts');
}

export async function updateHost(id: string, formData: FormData): Promise<void> {
  const name = getRequiredTextValue(formData, 'name');
  const bio = getOptionalTextValue(formData, 'bio');
  const avatar = getOptionalTextValue(formData, 'avatar');
  const role = getOptionalTextValue(formData, 'role');
  const sortOrder = getSortOrder(formData);

  if (!name) {
    return;
  }

  try {
    await prisma.host.update({
      where: { id },
      data: { name, bio, avatar, role, sortOrder },
    });
  } catch (error) {
    console.warn('DB error on updateHost - ignoring update', error);
  }

  revalidatePath('/');
  revalidatePath('/admin/hosts');
}
// ----- Program Actions -----
export async function createProgram(formData: FormData): Promise<void> {
  const title = formData.get('title') as string;
  const dayOfWeek = parseInt(formData.get('dayOfWeek') as string, 10);
  const startTime = formData.get('startTime') as string;
  const endTime = formData.get('endTime') as string;
  const hostName = formData.get('hostName') as string;

  if (!title || !hostName || !startTime || !endTime || !Number.isInteger(dayOfWeek) || dayOfWeek < -1 || dayOfWeek > 7) {
    return;
  }

  const typedImage = cleanImageUrl(getOptionalTextValue(formData, 'image'));

  try {
    const created = await prisma.program.create({
      data: { title, dayOfWeek, startTime, endTime, hostName, image: typedImage },
    });
    const uploaded = await saveUploadedImage(`programa-${created.id}`, formData);
    if (uploaded) {
      await prisma.program.update({ where: { id: created.id }, data: { image: uploaded } });
    }
  } catch (error) {
    console.warn("DB error on createProgram - ignoring update", error);
  }

  revalidatePath('/');
  revalidatePath('/admin/programming');
}

export async function deleteProgram(id: string): Promise<void> {
  try {
    await prisma.program.delete({ where: { id }});
    await prisma.siteImage.deleteMany({ where: { id: `programa-${id}` } });
  } catch (error) {
    console.warn("DB error on deleteProgram - ignoring update", error);
  }
  revalidatePath('/');
  revalidatePath('/admin/programming');
}

export async function updateProgram(id: string, formData: FormData): Promise<void> {
  const title = getRequiredTextValue(formData, 'title');
  const hostName = getRequiredTextValue(formData, 'hostName');
  const startTime = getRequiredTextValue(formData, 'startTime');
  const endTime = getRequiredTextValue(formData, 'endTime');
  const dayOfWeek = Number.parseInt(getRequiredTextValue(formData, 'dayOfWeek'), 10);

  if (!title || !hostName || !startTime || !endTime || !Number.isInteger(dayOfWeek) || dayOfWeek < -1 || dayOfWeek > 7) {
    return;
  }

  const typedImage = cleanImageUrl(getOptionalTextValue(formData, 'image'));

  try {
    const uploaded = await saveUploadedImage(`programa-${id}`, formData);
    const image = uploaded ?? typedImage;
    await prisma.program.update({
      where: { id },
      data: { title, hostName, startTime, endTime, dayOfWeek, image },
    });
    await dropUnusedImage(`programa-${id}`, image);
  } catch (error) {
    console.warn('DB error on updateProgram - ignoring update', error);
  }

  revalidatePath('/');
  revalidatePath('/admin/programming');
}
// ----- News Actions -----
export async function getNews(limit: number = 10): Promise<NewsItem[]> {
  try {
    const news = await prisma.news.findMany({
      orderBy: { publishedAt: 'desc' },
      take: limit
    });
    return news as unknown as NewsItem[];
  } catch {
    return [];
  }
}

// ----- RSS Feed Actions -----
export async function getRssFeeds(): Promise<RssFeed[]> {
  try {
    const feeds = await prisma.rssFeed.findMany({
      orderBy: { name: 'asc' }
    });
    return feeds as RssFeed[];
  } catch {
    return [];
  }
}

export async function createRssFeed(formData: FormData): Promise<void> {
  const name = formData.get('name') as string;
  const url = formData.get('url') as string;
  const category = formData.get('category') as string;

  try {
    await prisma.rssFeed.create({
      data: { name, url, category, isActive: true },
    });
  } catch (error) {
    console.warn("DB error on createRssFeed - ignoring update", error);
  }

  revalidatePath('/admin/rss');
}

export async function deleteRssFeed(id: string): Promise<void> {
  try {
    await prisma.rssFeed.delete({ where: { id }});
  } catch (error) {
    console.warn("DB error on deleteRssFeed - ignoring update", error);
  }
  revalidatePath('/admin/rss');
}
export async function updateRssFeed(id: string, formData: FormData): Promise<void> {
  const name = getRequiredTextValue(formData, 'name');
  const url = getRequiredTextValue(formData, 'url');
  const category = getRequiredTextValue(formData, 'category');
  const isActive = getRequiredTextValue(formData, 'isActive') === 'true';

  if (!name || !url || !['REGIONAL', 'BRASIL', 'MUNDO'].includes(category)) {
    return;
  }

  try {
    await prisma.rssFeed.update({
      where: { id },
      data: { name, url, category, isActive },
    });
  } catch (error) {
    console.warn('DB error on updateRssFeed - ignoring update', error);
  }

  revalidatePath('/admin/rss');
}
