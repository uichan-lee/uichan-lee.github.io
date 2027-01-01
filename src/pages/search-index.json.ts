import type { APIRoute } from 'astro';
import { PROJECTS } from '@/data/projects';
import { getArticleSlug, getPublishedArticles } from '@/lib/articles';
import {
  formatSourceCourses,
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
  meta?: string;
  tags?: string[];
  body?: string;
}

/** Safety cap only: both search boxes promise full-content search. */
const SEARCH_BODY_LIMIT = 200_000;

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
      tags: article.data.tags,
      body: stripMarkdownForSearch(article.body, SEARCH_BODY_LIMIT),
    });
  }

  for (const note of archiveNotes) {
    const sourceTags = (note.data.sources ?? []).flatMap((s) => [s.course, ...s.chapters]);
    items.push({
      id: `archive:${note.data.legacySlug}`,
      type: 'archive',
      title: note.data.title,
      summary: getArchiveSummary(note),
      category: getArchiveCategoryLabel(note.data.category, 'en'),
      categoryId: note.data.category,
      date: note.data.date.toISOString().slice(0, 10),
      url: getArchiveNoteUrl(note.data.legacySlug),
      meta: formatSourceCourses(note) || undefined,
      tags: sourceTags.length > 0 ? sourceTags : undefined,
      body: stripMarkdownForSearch(note.body, SEARCH_BODY_LIMIT),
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
