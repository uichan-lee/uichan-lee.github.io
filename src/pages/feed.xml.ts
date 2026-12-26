import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE_META } from '@/i18n';
import { getArticleSlug, getPublishedArticles } from '@/lib/articles';

export const GET: APIRoute = async (context) => {
  const articles = await getPublishedArticles();

  const items = articles.map((article) => {
    const slug = getArticleSlug(article);
    return {
      title: article.data.title,
      description: article.data.summary,
      pubDate: article.data.publishedAt,
      link: `/writing/${slug}/`,
      categories: [article.data.category, ...article.data.tags],
    };
  });

  return rss({
    title: `${SITE_META.author} — Writing`,
    description:
      'Long-form essays on data science, statistical modeling, econometrics, machine learning, and agentic systems.',
    site: context.site ?? SITE_META.siteUrl,
    items,
    customData: '<language>en</language>',
  });
};
