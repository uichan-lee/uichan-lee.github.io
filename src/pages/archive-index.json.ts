import type { APIRoute } from 'astro';
import { getArchiveNotes, stripMarkdownForSearch } from '@/lib/archive';

/** Full note text for the archive page's body search, fetched only when the search field is used. */
export const GET: APIRoute = async () => {
  const notes = await getArchiveNotes();
  const entries = notes.map((note) => ({
    id: `archive:${note.data.legacySlug}`,
    body: stripMarkdownForSearch(note.body, Infinity),
  }));

  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
