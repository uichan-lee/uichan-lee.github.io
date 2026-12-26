import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE_META } from '@/i18n';
import { getArticleSlug, getPublishedArticles } from '@/lib/articles';
import {
  getArchiveCategoryLabel,
  getArchiveNoteUrl,
  getArchiveNotes,
  getArchiveSummary,
} from '@/lib/archive';

export const GET: APIRoute = async (context) => {
  const [articles, archiveNotes] = await Promise.all([
    getPublishedArticles(),
    getArchiveNotes(),
  ]);

  const combined = [
    ...articles.map((article) => {
      const slug = getArticleSlug(article);
      return {
        title: article.data.title,
        description: article.data.summary,
        pubDate: article.data.publishedAt,
        link: `/writing/${slug}/`,
        categories: [article.data.category, ...article.data.tags],
      };
    }),
    ...archiveNotes.map((note) => ({
      title: note.data.title,
      description: getArchiveSummary(note),
      pubDate: note.data.date,
      link: getArchiveNoteUrl(note.data.legacySlug),
      categories: [getArchiveCategoryLabel(note.data.category, 'en')],
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${SITE_META.author} — Writing & Notes`,
    description:
      'Long-form essays and UC Berkeley study notes on data science, statistical modeling, econometrics, machine learning, and agentic systems.',
    site: context.site ?? SITE_META.siteUrl,
    items: combined,
    customData: '<language>en</language>',
  });
};
