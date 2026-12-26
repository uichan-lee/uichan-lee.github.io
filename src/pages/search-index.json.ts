import type { APIRoute } from 'astro';
import { PROJECTS } from '@/data/projects';
import { getArticleSlug, getPublishedArticles } from '@/lib/articles';
import {
  getArchiveCategoryLabel,
  getArchiveNoteUrl,
  getArchiveNotes,
  getArchiveSummary,
  stripMarkdownForSearch,
} from '@/lib/archive';

export interface SearchIndexItem {
  id: string;
  type: 'project' | 'article' | 'archive';
  title: string;
  summary: string;
  category: string;
  categoryId?: string;
  date?: string;
  url: string;
  koUrl?: string;
  meta?: string;
  tags?: string[];
  body?: string;
}

export const GET: APIRoute = async () => {
  const [articles, archiveNotes] = await Promise.all([
    getPublishedArticles(),
    getArchiveNotes(),
  ]);

  const items: SearchIndexItem[] = [];

  for (const project of PROJECTS) {
    items.push({
      id: `project:${project.slug}`,
      type: 'project',
      title: project.title,
      summary: project.summary,
      category: project.category,
      date: project.year,
      url: `/work/${project.slug}/`,
      koUrl: `/ko/work/${project.slug}/`,
      meta: `${project.metric.value} ${project.metric.label}`,
      tags: project.tags,
    });
  }

  for (const article of articles) {
    const slug = getArticleSlug(article);
    items.push({
      id: `article:${slug}`,
      type: 'article',
      title: article.data.title,
      summary: article.data.summary,
      category: article.data.category,
      date: article.data.publishedAt.toISOString().slice(0, 10),
      url: `/writing/${slug}/`,
      koUrl: `/ko/writing/${slug}/`,
      tags: article.data.tags,
      body: stripMarkdownForSearch(article.body, 2500),
    });
  }

  for (const note of archiveNotes) {
    items.push({
      id: `archive:${note.data.legacySlug}`,
      type: 'archive',
      title: note.data.title,
      summary: getArchiveSummary(note),
      category: getArchiveCategoryLabel(note.data.category, 'en'),
      categoryId: note.data.category,
      date: note.data.date.toISOString().slice(0, 10),
      url: getArchiveNoteUrl(note.data.legacySlug),
      meta: note.data.sourceCourse,
      body: stripMarkdownForSearch(note.body, 2500),
    });
  }

  return new Response(JSON.stringify(items), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
