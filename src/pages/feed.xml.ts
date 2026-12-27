import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE_META } from '@/i18n';
import { getArticleSlug, getPublishedArticles } from '@/lib/articles';
import {
  formatSourceCourses,
  getArchiveNoteUrl,
  getArchiveSummary,
  getFeaturedArchiveNotes,
} from '@/lib/archive';

export const GET: APIRoute = async (context) => {
  const articles = await getPublishedArticles();

  const items =
    articles.length > 0
      ? articles.map((article) => {
          const slug = getArticleSlug(article);
          return {
            title: article.data.title,
            description: article.data.summary,
            pubDate: article.data.publishedAt,
            link: `/writing/${slug}/`,
            categories: [article.data.category, ...article.data.tags],
          };
        })
      : (await getFeaturedArchiveNotes()).map((note) => ({
          title: note.data.title,
          description: getArchiveSummary(note, 220),
          pubDate: note.data.date,
          link: getArchiveNoteUrl(note.data.legacySlug),
          categories: [formatSourceCourses(note) || note.data.category],
        }));

  return rss({
    title: `${SITE_META.author} — Writing & Technical Notes`,
    description:
      'Technical notes and essays on machine learning, deep learning architectures, LLMs, fine-tuning, and agentic systems.',
    site: context.site ?? SITE_META.siteUrl,
    items,
    customData: '<language>en</language>',
  });
};
