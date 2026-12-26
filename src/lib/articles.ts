import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n';

export type ArticleEntry = CollectionEntry<'articles'>;

export function getArticleSlug(entry: ArticleEntry): string {
  return entry.id.replace(/\.(md|mdx)$/i, '');
}

export async function getPublishedArticles(): Promise<ArticleEntry[]> {
  const entries = await getCollection('articles', ({ data }) =>
    import.meta.env.PROD ? !data.draft : true,
  );
  return entries.sort((a, b) => {
    if (a.data.featured !== b.data.featured) {
      return a.data.featured ? -1 : 1;
    }
    return b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
  });
}

export function estimateReadingTime(
  body: string | undefined,
  articleLang: Locale = 'en',
  override?: number,
): number {
  if (override && override > 0) return override;
  if (!body) return 1;

  const cleaned = body
    .replace(/^import\s.+$/gm, '')
    .replace(/^export\s.+$/gm, '')
    .replace(/```[\s\S]*?```/g, ' code ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' equation ')
    .replace(/\$[^$\n]+\$/g, ' expr ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_~`[\]()>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 1;

  if (articleLang === 'ko') {
    const chars = cleaned.replace(/\s/g, '').length;
    return Math.max(1, Math.round(chars / 500));
  }

  const words = cleaned.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatArticleDate(
  date: Date,
  lang: Locale,
  style: 'long' | 'short' = 'long',
): string {
  if (lang === 'ko') {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return style === 'short' ? `${year}.${month}` : `${year}.${month}.${day}`;
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    ...(style === 'long' ? { day: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(date);
}

export function formatReadingTime(minutes: number, lang: Locale): string {
  return lang === 'ko' ? `${minutes}분 읽기` : `${minutes} min read`;
}
