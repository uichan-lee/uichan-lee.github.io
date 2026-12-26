import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from 'astro:transitions/client';
import {
  SITE_META,
  UI_STRINGS,
  getAlternateLocaleUrl,
  localePath,
  type Locale,
} from '@/i18n';
import './CommandPalette.css';

interface SearchIndexItem {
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

interface PaletteEntry {
  id: string;
  group: 'actions' | 'project' | 'article' | 'archive';
  title: string;
  subtitle?: string;
  badge?: string;
  snippet?: string;
  shortcut?: string;
  run: () => void;
}

interface WindowWithTheme extends Window {
  __toggleTheme?: () => void;
}

let cachedIndexPromise: Promise<SearchIndexItem[]> | null = null;

function fetchSearchIndex(): Promise<SearchIndexItem[]> {
  if (cachedIndexPromise) return cachedIndexPromise;
  cachedIndexPromise = fetch('/search-index.json')
    .then((res) => (res.ok ? (res.json() as Promise<SearchIndexItem[]>) : []))
    .catch(() => {
      cachedIndexPromise = null;
      return [];
    });
  return cachedIndexPromise;
}

function getCurrentLocale(): Locale {
  if (typeof document === 'undefined') return 'en';
  return document.documentElement.lang === 'ko' ? 'ko' : 'en';
}

function getCurrentTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function makeSnippet(text: string, query: string): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(query);
  if (idx === -1) return '';
  const start = Math.max(0, idx - 34);
  const end = Math.min(text.length, idx + query.length + 72);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < text.length ? '…' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

function scoreItem(item: SearchIndexItem, q: string): { score: number; snippet?: string } {
  const titleLower = item.title.toLowerCase();
  const summaryLower = (item.summary ?? '').toLowerCase();
  const catLower = (item.category ?? '').toLowerCase();
  const metaLower = (item.meta ?? '').toLowerCase();
  const tagsLower = (item.tags ?? []).join(' ').toLowerCase();

  if (titleLower === q) return { score: 120 };
  if (titleLower.startsWith(q)) return { score: 95 };
  if (titleLower.includes(q)) return { score: 75 };
  if (catLower.includes(q) || metaLower.includes(q) || tagsLower.includes(q)) return { score: 50 };
  if (summaryLower.includes(q)) return { score: 35 };

  if (item.body && item.body.toLowerCase().includes(q)) {
    return { score: 15, snippet: makeSnippet(item.body, q) };
  }

  return { score: 0 };
}

function goInternal(url: string): void {
  try {
    void navigate(url);
  } catch {
    window.location.href = url;
  }
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [items, setItems] = useState<SearchIndexItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Locale>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [pathname, setPathname] = useState('/');

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const syncContext = useCallback(() => {
    setLang(getCurrentLocale());
    setTheme(getCurrentTheme());
    setPathname(window.location.pathname);
  }, []);

  const openPalette = useCallback(() => {
    prevFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    syncContext();
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
    if (!items) {
      setLoading(true);
      fetchSearchIndex().then((data) => {
        setItems(data);
        setLoading(false);
      });
    }
  }, [items, syncContext]);

  const closePalette = useCallback(() => {
    setOpen(false);
    const prev = prevFocusRef.current;
    prevFocusRef.current = null;
    if (prev && prev.isConnected) {
      window.requestAnimationFrame(() => prev.focus());
    }
  }, []);

  useEffect(() => {
    syncContext();

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            const restore = prevFocusRef.current;
            prevFocusRef.current = null;
            if (restore && restore.isConnected) {
              window.requestAnimationFrame(() => restore.focus());
            }
            return false;
          }
          prevFocusRef.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          syncContext();
          setQuery('');
          setActiveIndex(0);
          if (!cachedIndexPromise) {
            setLoading(true);
          }
          fetchSearchIndex().then((data) => {
            setItems(data);
            setLoading(false);
          });
          return true;
        });
      }
    };

    const onOpenEvent = () => openPalette();
    const onPageLoad = () => {
      syncContext();
      setOpen(false);
    };
    const onThemeChange = () => setTheme(getCurrentTheme());

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-cmdk', onOpenEvent);
    window.addEventListener('themechange', onThemeChange);
    document.addEventListener('astro:page-load', onPageLoad);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-cmdk', onOpenEvent);
      window.removeEventListener('themechange', onThemeChange);
      document.removeEventListener('astro:page-load', onPageLoad);
    };
  }, [openPalette, syncContext]);

  // Body scroll lock & autofocus when open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(raf);
    };
  }, [open]);

  const t = UI_STRINGS[lang];

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const nextLocale: Locale = lang === 'ko' ? 'en' : 'ko';
    const nextLocaleHref = getAlternateLocaleUrl(pathname, nextLocale);

    const actions: PaletteEntry[] = [
      {
        id: 'action:theme',
        group: 'actions',
        title: t.cmdKToggleTheme,
        subtitle: theme === 'dark' ? `${t.themeDark} → ${t.themeLight}` : `${t.themeLight} → ${t.themeDark}`,
        shortcut: 'THEME',
        run: () => {
          closePalette();
          (window as WindowWithTheme).__toggleTheme?.();
        },
      },
      {
        id: 'action:lang',
        group: 'actions',
        title: t.cmdKSwitchLang,
        subtitle: nextLocaleHref,
        shortcut: nextLocale.toUpperCase(),
        run: () => {
          closePalette();
          goInternal(nextLocaleHref);
        },
      },
      {
        id: 'action:writing',
        group: 'actions',
        title: t.cmdKGoWriting,
        subtitle: localePath(lang, '/writing/'),
        shortcut: 'ESSAY',
        run: () => {
          closePalette();
          goInternal(localePath(lang, '/writing/'));
        },
      },
      {
        id: 'action:archive',
        group: 'actions',
        title: t.cmdKGoArchive,
        subtitle: localePath(lang, '/archive/'),
        shortcut: '77',
        run: () => {
          closePalette();
          goInternal(localePath(lang, '/archive/'));
        },
      },
      {
        id: 'action:resume',
        group: 'actions',
        title: t.cmdKOpenResume,
        subtitle: SITE_META.resumePath,
        shortcut: 'PDF ↗',
        run: () => {
          closePalette();
          window.open(SITE_META.resumePath, '_blank', 'noopener,noreferrer');
        },
      },
    ];

    const filteredActions = q
      ? actions.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            (a.subtitle ?? '').toLowerCase().includes(q) ||
            (a.shortcut ?? '').toLowerCase().includes(q),
        )
      : actions;

    const indexData = items ?? [];
    const projects: Array<{ entry: PaletteEntry; score: number }> = [];
    const articles: Array<{ entry: PaletteEntry; score: number }> = [];
    const archive: Array<{ entry: PaletteEntry; score: number }> = [];

    for (const item of indexData) {
      const targetUrl = lang === 'ko' && item.koUrl ? item.koUrl : item.url;
      if (!q) {
        const entry: PaletteEntry = {
          id: item.id,
          group: item.type,
          title: item.title,
          subtitle: item.meta || item.category,
          badge: item.date,
          run: () => {
            closePalette();
            goInternal(targetUrl);
          },
        };
        if (item.type === 'project') projects.push({ entry, score: 1 });
        else if (item.type === 'article') articles.push({ entry, score: 1 });
        else archive.push({ entry, score: 1 });
        continue;
      }

      const { score, snippet } = scoreItem(item, q);
      if (score === 0) continue;

      const entry: PaletteEntry = {
        id: item.id,
        group: item.type,
        title: item.title,
        subtitle: item.meta || item.category,
        badge: item.date,
        snippet,
        run: () => {
          closePalette();
          goInternal(targetUrl);
        },
      };
      if (item.type === 'project') projects.push({ entry, score });
      else if (item.type === 'article') articles.push({ entry, score });
      else archive.push({ entry, score });
    }

    const sortByScore = (a: { score: number }, b: { score: number }) => b.score - a.score;
    if (q) {
      projects.sort(sortByScore);
      articles.sort(sortByScore);
      archive.sort(sortByScore);
    }

    const sections: Array<{ key: string; label: string; entries: PaletteEntry[] }> = [];
    if (filteredActions.length) {
      sections.push({ key: 'actions', label: t.cmdKGroupActions, entries: filteredActions });
    }
    if (projects.length) {
      sections.push({
        key: 'project',
        label: t.cmdKGroupProjects,
        entries: projects.map((p) => p.entry),
      });
    }
    if (articles.length) {
      sections.push({
        key: 'article',
        label: t.cmdKGroupWriting,
        entries: articles.map((a) => a.entry),
      });
    }
    if (archive.length) {
      const cap = q ? 15 : 6;
      sections.push({
        key: 'archive',
        label: t.cmdKGroupArchive,
        entries: archive.slice(0, cap).map((a) => a.entry),
      });
    }

    const flat: PaletteEntry[] = sections.flatMap((s) => s.entries);
    return { sections, flat };
  }, [closePalette, items, lang, pathname, query, t, theme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  // Keep active option visible during keyboard navigation
  useEffect(() => {
    if (!open || !listRef.current) return;
    const active = grouped.flat[activeIndex];
    if (!active) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-cmdk-id="${CSS.escape(active.id)}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, grouped.flat, open]);

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const count = grouped.flat.length;
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (count > 0) setActiveIndex((prev) => (prev + 1) % count);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (count > 0) setActiveIndex((prev) => (prev - 1 + count) % count);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = grouped.flat[activeIndex];
      if (target) target.run();
    }
  };

  const onDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
      return;
    }
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !dialogRef.current.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialogRef.current.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  const activeEntry = grouped.flat[activeIndex];
  let runningIdx = 0;

  return (
    <div
      className="cmdk-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closePalette();
      }}
    >
      <div
        ref={dialogRef}
        className="cmdk-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t.cmdKHint}
        onKeyDown={onDialogKeyDown}
      >
        <div className="cmdk-search">
          <svg
            className="cmdk-search__icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.2" y2="16.2" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="cmdk-search__input"
            placeholder={t.cmdKPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-listbox"
            aria-activedescendant={activeEntry ? `cmdk-opt-${activeEntry.id}` : undefined}
            aria-autocomplete="list"
            spellCheck={false}
          />
          <button
            type="button"
            className="cmdk-esc"
            onClick={closePalette}
            aria-label={t.cmdKCloseHint}
          >
            ESC
          </button>
        </div>

        <div
          id="cmdk-listbox"
          ref={listRef}
          className="cmdk-list"
          role="listbox"
          aria-label={t.cmdKHint}
        >
          {grouped.sections.map((section) => (
            <div className="cmdk-group" key={section.key} role="group" aria-label={section.label}>
              <div className="cmdk-group__label">{section.label}</div>
              {section.entries.map((entry) => {
                const idx = runningIdx++;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={entry.id}
                    id={`cmdk-opt-${entry.id}`}
                    data-cmdk-id={entry.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    className={`cmdk-item${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={entry.run}
                  >
                    <div className="cmdk-item__main">
                      <span className="cmdk-item__title">{entry.title}</span>
                      {entry.subtitle && (
                        <span className="cmdk-item__sub">{entry.subtitle}</span>
                      )}
                      {entry.snippet && (
                        <span className="cmdk-item__snippet">{entry.snippet}</span>
                      )}
                    </div>
                    {(entry.shortcut || entry.badge) && (
                      <span className="cmdk-item__meta">{entry.shortcut || entry.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}

          {loading && !items && (
            <div className="cmdk-state">{t.cmdKLoading}</div>
          )}

          {!loading && grouped.flat.length === 0 && (
            <div className="cmdk-state">{t.cmdKNoResults}</div>
          )}
        </div>

        <div className="cmdk-footer">
          <div className="cmdk-footer__hints">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> {t.cmdKNavHint}
            </span>
            <span>
              <kbd>↵</kbd> {t.cmdKOpenHint}
            </span>
            <span>
              <kbd>ESC</kbd> {t.cmdKCloseHint}
            </span>
          </div>
          <span className="cmdk-footer__brand">UICHAN LEE // INDEX</span>
        </div>
      </div>
    </div>
  );
}
