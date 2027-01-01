import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n';

export type ArchiveEntry = CollectionEntry<'archive'>;
export type ArchiveCategoryId = ArchiveEntry['data']['category'];

export interface ArchiveCategoryMeta {
  id: ArchiveCategoryId;
  labelEn: string;
  labelKo: string;
}

export const ARCHIVE_CATEGORIES: ArchiveCategoryMeta[] = [
  { id: 'ml-ds', labelEn: 'Data Science', labelKo: '데이터 사이언스' },
  { id: 'econometrics', labelEn: 'Econometrics', labelKo: '계량경제학' },
  {
    id: 'data-structures-algorithms',
    labelEn: 'Data Structures/Algorithms',
    labelKo: '자료구조/알고리즘',
  },
  { id: 'r-programming', labelEn: 'R Programming', labelKo: 'R 프로그래밍' },
  { id: 'data-engineering', labelEn: 'Data Engineering', labelKo: '데이터 엔지니어링' },
  { id: 'data-society', labelEn: 'Data & Society', labelKo: '데이터와 사회' },
  { id: 'others', labelEn: 'Others', labelKo: '기타' },
];

const CATEGORY_MAP = new Map<ArchiveCategoryId, ArchiveCategoryMeta>(
  ARCHIVE_CATEGORIES.map((c) => [c.id, c]),
);

export function getArchiveCategoryLabel(id: ArchiveCategoryId, _lang: Locale = 'en'): string {
  const meta = CATEGORY_MAP.get(id);
  if (!meta) return id;
  return meta.labelEn;
}

export function getArchiveNoteUrl(legacySlug: string): string {
  return `/p/${encodeURIComponent(legacySlug.normalize('NFC'))}/`;
}

export function formatSourceCourses(entry: ArchiveEntry): string {
  const sources = entry.data.sources;
  if (sources && sources.length > 0) {
    const unique = Array.from(new Set(sources.map((s) => s.course.trim()).filter(Boolean)));
    if (unique.length > 0) return unique.join(' · ');
  }
  return entry.data.sourceCourse ?? '';
}

export function getSourceSearchText(entry: ArchiveEntry): string {
  const parts: string[] = [];
  if (entry.data.sourceCourse) parts.push(entry.data.sourceCourse);
  for (const s of entry.data.sources ?? []) {
    if (s.course) parts.push(s.course);
    if (s.term) parts.push(s.term);
    for (const ch of s.chapters ?? []) {
      if (ch) parts.push(ch);
    }
  }
  return parts.join(' ');
}

export const FEATURED_ARCHIVE_SLUGS = [
  'cs-189-rl-for-llms',
  'cs-189-transformers-attention',
  'cs-189-cnn',
] as const;

export async function getArchiveNotes(): Promise<ArchiveEntry[]> {
  const entries = await getCollection('archive');
  return entries.sort((a, b) => {
    const diff = b.data.date.getTime() - a.data.date.getTime();
    if (diff !== 0) return diff;
    return a.data.legacySlug.localeCompare(b.data.legacySlug);
  });
}

export async function getFeaturedArchiveNotes(): Promise<ArchiveEntry[]> {
  const notes = await getArchiveNotes();
  const bySlug = new Map(notes.map((n) => [n.data.legacySlug, n]));
  return FEATURED_ARCHIVE_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (entry): entry is ArchiveEntry => Boolean(entry),
  );
}

export function stripMarkdownForSearch(content: string | undefined, maxLen = 2500): string {
  if (!content) return '';
  const text = content
    .replace(/^---[\s\S]*?^---\s*/m, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]+`/g, ' ')
    .replace(/!\[\[[^\]]*\]\]/g, ' ')
    .replace(/\[\[(?:#)?([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target: string, alias?: string) => alias || target)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[\^[^\]]+\]:?/g, ' ')
    .replace(/^>\s*\[![a-zA-Z0-9_-]+\][+-]?\s*/gm, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/(?<!\\)\$[^$\n]+\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/==([^=\n]+)==/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, ' ')
    .replace(/^\s*[-*+]\s+/gm, ' ')
    .replace(/^\s*\d+\.\s+/gm, ' ')
    .replace(/^\s*>\s?/gm, ' ')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/[*_~`\\|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > maxLen ? text.slice(0, maxLen) : text;
}

export function getNoteHeadings(content: string | undefined): string {
  const headings = (content ?? '').replace(/```[\s\S]*?```/g, '').match(/^#{1,6}\s+.+$/gm) ?? [];
  return stripMarkdownForSearch(headings.join('\n'), Infinity);
}

export function getArchiveSummary(entry: ArchiveEntry, maxLen = 155): string {
  const existing = entry.data.summary?.trim();
  if (existing) return existing;

  // Strip a leading duplicate H1 title if it repeats the note's frontmatter title
  const rawBody = (entry.body ?? '').replace(/^---[\s\S]*?^---\s*/m, '');
  const titleNorm = entry.data.title.trim().toLowerCase();
  const lines = rawBody.split('\n');
  const firstNonEmpty = lines.findIndex((l) => l.trim().length > 0);
  if (firstNonEmpty !== -1) {
    const firstHeading = lines[firstNonEmpty].replace(/^#\s+/, '').trim().toLowerCase();
    if (firstHeading === titleNorm || lines[firstNonEmpty].startsWith('# ')) {
      lines.splice(firstNonEmpty, 1);
    }
  }

  const plain = stripMarkdownForSearch(lines.join('\n'), maxLen + 80)
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,:;])\s*([,:;])/g, '$1')
    .trim();
  if (!plain) return `${entry.data.sourceCourse} study note.`;
  if (plain.length <= maxLen) return plain;

  const sliced = plain.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

const CJK_RE = /[\u3131-\uD79D\u4E00-\u9FFF\u3040-\u30FF]/g;

/**
 * Mixed Latin/CJK reading time estimator matching legacy build.js:
 * Latin at 200 wpm, Hangul/CJK at 500 cpm.
 */
export function estimateArchiveReadingTime(entry: ArchiveEntry): number {
  const plain = stripMarkdownForSearch(entry.body, 40000);
  if (!plain) return 1;
  const cjk = (plain.match(CJK_RE) || []).length;
  const latin = plain.replace(CJK_RE, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(latin / 200 + cjk / 500));
}
