export const LOCALES = ['en', 'ko'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const SITE_META = {
  author: 'Uichan Lee',
  siteUrl: 'https://uichan-lee.github.io',
  title: 'Uichan Lee | Portfolio',
  description:
    'Uichan Lee — Data Science @ UC Berkeley. Statistical modeling, machine learning, causal inference, and agentic systems.',
  email: 'rickylee7185@gmail.com',
  githubUrl: 'https://github.com/uichan-lee',
  linkedinUrl: 'https://www.linkedin.com/in/uichan-lee/',
  resumePath: '/assets/UichanLee_Resume.pdf',
  ogImagePath: '/assets/og-image.jpg',
  profileImagePath: '/assets/profile.png',
  goatCounterEndpoint: 'https://uichan-portfolio.goatcounter.com/count',
} as const;

export const UI_STRINGS = {
  en: {
    skipToContent: 'Skip to content',
    brandMeta: 'UC BERKELEY · DS',
    navLabel: 'Primary navigation',
    navWork: 'Work',
    navWriting: 'Writing',
    navExperience: 'Experience',
    navResume: 'Resume',
    navArchive: 'Archive',
    langSwitchCode: 'KO',
    langSwitchAria: '한국어로 보기',
    themeToggleAria: 'Toggle color theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    footerRole: 'Data Science @ UC Berkeley · Berkeley, CA & Seoul, KR',
    footerColophon: 'Typeset in Newsreader, Inter & JetBrains Mono',
    footerDirectory: 'Index & Contact',
    backToTop: 'Back to top',
    notFoundCode: 'ERR_404 // INDEX MISS',
    notFoundTitle: 'This page lies outside the index.',
    notFoundBody:
      'The URL may have moved during the v2 rebuild, or the requested entry is not published at this path.',
    notFoundHomeEn: 'Return to Home (EN)',
    notFoundHomeKo: '한국어 홈 (KO)',
    notFoundResume: 'Open Resume (PDF)',
    // Shared microcopy for Phases 2–4 (narrow UI chrome localization)
    viewCode: 'View Code',
    viewDemo: 'View Demo',
    readEssay: 'Read essay',
    readMore: 'Read more',
    allCategories: 'All',
    searchPlaceholder: 'Search notes (title + content)…',
    noResults: 'No entries match your query.',
    cmdKHint: 'Quick search',
  },
  ko: {
    skipToContent: '본문으로 건너뛰기',
    brandMeta: 'UC BERKELEY · DS',
    navLabel: '주 메뉴',
    navWork: '프로젝트',
    navWriting: '에세이',
    navExperience: '경력',
    navResume: '이력서',
    navArchive: '아카이브',
    langSwitchCode: 'EN',
    langSwitchAria: 'Switch to English',
    themeToggleAria: '라이트/다크 테마 전환',
    themeLight: '라이트',
    themeDark: '다크',
    openMenu: '메뉴 열기',
    closeMenu: '메뉴 닫기',
    footerRole: 'Data Science @ UC Berkeley · 버클리 & 서울',
    footerColophon: 'Newsreader · Inter · Pretendard · JetBrains Mono',
    footerDirectory: '연락처 및 링크',
    backToTop: '맨 위로',
    notFoundCode: 'ERR_404 // INDEX MISS',
    notFoundTitle: '요청하신 페이지를 찾을 수 없습니다.',
    notFoundBody:
      '주소가 변경되었거나 현재 인덱스에 등록되지 않은 경로입니다.',
    notFoundHomeEn: '영문 홈 (EN)',
    notFoundHomeKo: '한국어 홈 (KO)',
    notFoundResume: '이력서 열기 (PDF)',
    // Shared microcopy for Phases 2–4 (narrow UI chrome localization)
    viewCode: '코드 보기',
    viewDemo: '데모 보기',
    readEssay: '에세이 읽기',
    readMore: '더 읽기',
    allCategories: '전체',
    searchPlaceholder: '글 검색 (제목 + 본문)…',
    noResults: '검색 결과와 일치하는 항목이 없습니다.',
    cmdKHint: '빠른 검색',
  },
} as const;

export type UiKey = keyof (typeof UI_STRINGS)['en'];

export function useTranslations(lang: Locale) {
  const dict = UI_STRINGS[lang];
  return (key: UiKey): string => dict[key];
}

export function getLocaleFromUrl(url: URL): Locale {
  return url.pathname === '/ko' || url.pathname.startsWith('/ko/') ? 'ko' : 'en';
}

/**
 * Normalizes a route path for a given locale while preserving `trailingSlash: 'always'`.
 * Examples:
 *   localePath('en', '/')      -> '/'
 *   localePath('ko', '/')      -> '/ko/'
 *   localePath('en', '#work')  -> '/#work'
 *   localePath('ko', '#work')  -> '/ko/#work'
 */
export function localePath(lang: Locale, target = '/'): string {
  const base = lang === 'ko' ? '/ko/' : '/';
  if (!target || target === '/') {
    return base;
  }
  if (target.startsWith('#')) {
    return `${base}${target}`;
  }
  const clean = target.replace(/^\/+/, '').replace(/\/+$/, '');
  return `${base}${clean}/`;
}

/**
 * Only routes listed here have 1:1 EN <-> KO mirror pages.
 * Shared English-chrome pages (/p/<slug>/, /404, etc.) fall back cleanly to '/' or '/ko/'
 * so the language switch and hreflang links never point to nonexistent /ko/... URLs.
 */
const MIRRORED_BASE_PATHS = new Set<string>(['/']);

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const stripped = pathname.startsWith('/ko/')
    ? pathname.slice(3)
    : pathname === '/ko'
      ? '/'
      : pathname;
  if (!stripped || stripped === '/') return '/';
  return stripped.endsWith('/') ? stripped : `${stripped}/`;
}

export function isMirroredPath(pathname: string): boolean {
  return MIRRORED_BASE_PATHS.has(normalizePathname(pathname));
}

export function getAlternateLocaleUrl(pathname: string, targetLocale: Locale): string {
  const normalized = normalizePathname(pathname);
  if (!MIRRORED_BASE_PATHS.has(normalized)) {
    return targetLocale === 'ko' ? '/ko/' : '/';
  }
  if (targetLocale === 'ko') {
    return normalized === '/' ? '/ko/' : `/ko${normalized}`;
  }
  return normalized;
}
