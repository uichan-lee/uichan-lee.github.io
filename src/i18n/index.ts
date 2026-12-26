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
  profileImagePath: '/assets/profile.jpeg',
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
    heroEyebrow: 'DATA SCIENCE · UC BERKELEY · DEC 2026',
    heroCtaWork: 'Selected Work',
    heroCtaResume: 'Resume (PDF)',
    heroStatusCurrent: 'Current',
    heroStatusIncoming: 'Summer 2026',
    heroStatusBase: 'Base',
    heroStatusFocus: 'Focus',
    heroFigureCaption: 'FIG. 00 // AMBIENT LIGHT STUDY',
    heroFigureNote: 'FLUTED GLASS LOOP · REDUCED-MOTION SAFE',
    heroVideoPause: 'Pause ambient loop',
    heroVideoPlay: 'Play ambient loop',
    sectionWorkEyebrow: '01 / SELECTED WORK',
    sectionWorkTitle: 'Interactive Lab & Systems',
    sectionWorkDesc:
      'Empirical models, quantitative pipelines, and distributed agent protocols — built for reproducibility and inspectable directly in the browser.',
    additionalWorkEyebrow: 'ADDITIONAL ENGINEERING',
    additionalWorkTitle: 'Selected Systems & Applications',
    interactiveLabBadge: 'INTERACTIVE LAB',
    caseStudyLink: 'Case Study',
    sectionWritingEyebrow: '02 / WRITING',
    sectionWritingTitle: 'Long-Form Essays & Notes',
    sectionWritingDesc:
      'Curated technical essays on statistical modeling, causal inference, and agent architectures, paired with a searchable archive of 77 Berkeley study notes.',
    sectionWritingStatus: 'CURATED ESSAY & 77-NOTE ARCHIVE PUBLISHING NEXT',
    sectionExpEyebrow: '03 / EXPERIENCE',
    sectionExpTitle: 'Research, Engineering & Education',
    sectionExpDesc:
      'Academic research, quantitative modeling, product engineering, and leadership across Berkeley, Pasadena, and South Korea.',
    filterAll: 'All',
    filterWork: 'Work',
    filterEducation: 'Education',
    expTypeWork: 'WORK',
    expTypeEducation: 'EDU',
    expPendingBadge: 'UPCOMING · PLACEHOLDER',
    relatedCaseStudy: 'Related case study',
    backToWork: 'Back to Selected Work',
    allSelectedWork: 'All Selected Work',
    caseStudyEyebrow: 'CASE STUDY',
    specRole: 'Role',
    specYear: 'Timeline',
    specMetric: 'Key Metric',
    specStack: 'Primary Stack',
    sectionProblem: '01 / Problem & Motivation',
    sectionArchitecture: '02 / Architecture & Methodology',
    sectionOutcomes: '03 / Outcomes & Verification',
    sectionTakeaways: '04 / Engineering Takeaways',
    prevCaseStudy: 'Previous Study',
    nextCaseStudy: 'Next Study',
    viewCode: 'View Code',
    viewDemo: 'View Demo',
    readEssay: 'Read essay',
    readMore: 'Read more',
    allEssaysLink: 'All essays',
    writingIndexEyebrow: 'WRITING // LONG-FORM ESSAYS',
    writingIndexTitle: 'Essays & Technical Notes',
    writingIndexDesc:
      'Long-form notes on quantitative pipelines, statistical modeling, causal inference, and agentic systems — written with derivations, code, and interactive figures.',
    writingLeadLabel: 'FEATURED ESSAY',
    writingCountLabel: 'PUBLISHED',
    writingMoreTitle: 'More Essays',
    backToWriting: 'Back to Writing',
    backToHome: 'Back to Home',
    essayEyebrow: 'ESSAY',
    publishedLabel: 'Published',
    updatedLabel: 'Updated',
    readingTimeLabel: 'Reading Time',
    categoryLabel: 'Category',
    tocLabel: 'Contents',
    tocToggleLabel: 'Table of Contents',
    marginNoteLabel: 'Note',
    copyCodeLabel: 'Copy',
    copiedCodeLabel: 'Copied ✓',
    prevEssay: 'Previous Essay',
    nextEssay: 'Next Essay',
    essayColophonLabel: 'COLOPHON',
    essayColophonText:
      'Typeset in Newsreader, Inter & JetBrains Mono. Interactive figures inherit active theme & accent tokens.',
    archiveRowEyebrow: 'ARCHIVE // 77 NOTES',
    archiveRowTitle: 'Berkeley study & course notes (CS, STAT, DATA)',
    archiveRowPending: 'Browse Archive →',
    archiveIndexEyebrow: 'ARCHIVE // 77 STUDY NOTES',
    archiveIndexTitle: 'Course & Study Note Archive',
    archiveIndexDesc:
      'Complete searchable archive of 77 UC Berkeley course and topic notes (CS 61B, DATA 100, DATA C101, DATA 144, ENVECON C118, STAT 33B, ML/DL). All original /p/<slug>/ URLs are preserved.',
    archiveCountLabel: 'NOTES',
    backToArchive: 'Back to Archive',
    archivePrevNote: 'Newer Note',
    archiveNextNote: 'Older Note',
    archiveCourseLabel: 'Course / Category',
    archiveEssaysLink: 'Curated Essays',
    showingLabel: 'Showing',
    ofLabel: 'of',
    clearSearch: 'Clear',
    matchedInBody: 'Match in body',
    allCategories: 'All',
    searchPlaceholder: 'Search notes (title + content)…',
    noResults: 'No entries match your query.',
    cmdKHint: 'Quick search',
    cmdKPlaceholder: 'Search projects, essays, 77 notes, or actions…',
    cmdKNoResults: 'No matching commands or documents.',
    cmdKLoading: 'Loading search index…',
    cmdKGroupActions: 'Quick Actions',
    cmdKGroupProjects: 'Projects',
    cmdKGroupWriting: 'Writing',
    cmdKGroupArchive: 'Archive Notes',
    cmdKToggleTheme: 'Toggle Light / Dark Theme',
    cmdKSwitchLang: 'Switch Language to 한국어',
    cmdKOpenResume: 'Open Resume (PDF)',
    cmdKGoWriting: 'Go to Writing Index',
    cmdKGoArchive: 'Go to 77-Note Archive',
    cmdKNavHint: 'Navigate',
    cmdKOpenHint: 'Open',
    cmdKCloseHint: 'Close',
    rssFeedLabel: 'RSS Feed',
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
    heroEyebrow: 'DATA SCIENCE · UC BERKELEY · 2026년 12월 졸업 예정',
    heroCtaWork: '대표 프로젝트',
    heroCtaResume: '이력서 (PDF)',
    heroStatusCurrent: '소속',
    heroStatusIncoming: '2026 여름',
    heroStatusBase: '활동 지역',
    heroStatusFocus: '연구·개발 분야',
    heroFigureCaption: 'FIG. 00 // AMBIENT LIGHT STUDY',
    heroFigureNote: '플루티드 글라스 루프 · 모션 감소 환경 자동 대응',
    heroVideoPause: '배경 루프 일시정지',
    heroVideoPlay: '배경 루프 재생',
    sectionWorkEyebrow: '01 / SELECTED WORK',
    sectionWorkTitle: '인터랙티브 랩 & 프로젝트',
    sectionWorkDesc:
      '통계 모델링, 정량 시그널 파이프라인, 멀티 에이전트 프로토콜 작업을 브라우저에서 직접 조작하며 확인할 수 있도록 구성했습니다.',
    additionalWorkEyebrow: 'ADDITIONAL ENGINEERING',
    additionalWorkTitle: '추가 시스템 & 애플리케이션',
    interactiveLabBadge: '인터랙티브 랩',
    caseStudyLink: '케이스 스터디',
    sectionWritingEyebrow: '02 / WRITING',
    sectionWritingTitle: '롱폼 에세이 & 리서치 노트',
    sectionWritingDesc:
      '통계 모델링, 인과추론, 에이전트 아키텍처에 관한 큐레이션 에세이와 77편의 버클리 학습 노트 아카이브가 연결될 섹션입니다.',
    sectionWritingStatus: '에세이 및 77편 아카이브 연결 예정',
    sectionExpEyebrow: '03 / EXPERIENCE',
    sectionExpTitle: '경력 및 학력',
    sectionExpDesc:
      '버클리, 패서디나, 한국을 오가며 수행한 연구, 엔지니어링 및 리더십 이력입니다.',
    filterAll: '전체',
    filterWork: '경력',
    filterEducation: '학력',
    expTypeWork: 'WORK',
    expTypeEducation: 'EDU',
    expPendingBadge: '예정 · 추후 업데이트',
    relatedCaseStudy: '관련 케이스 스터디',
    backToWork: '프로젝트 목록으로',
    allSelectedWork: '전체 대표 프로젝트',
    caseStudyEyebrow: '케이스 스터디',
    specRole: '역할',
    specYear: '시기',
    specMetric: '핵심 지표',
    specStack: '주요 기술',
    sectionProblem: '01 / 문제 정의 및 배경',
    sectionArchitecture: '02 / 아키텍처 및 방법론',
    sectionOutcomes: '03 / 결과 및 검증',
    sectionTakeaways: '04 / 핵심 인사이트',
    prevCaseStudy: '이전 케이스 스터디',
    nextCaseStudy: '다음 케이스 스터디',
    viewCode: '코드 보기',
    viewDemo: '데모 보기',
    readEssay: '에세이 읽기',
    readMore: '더 읽기',
    allEssaysLink: '전체 에세이 보기',
    writingIndexEyebrow: 'WRITING // 롱폼 에세이',
    writingIndexTitle: '에세이 & 테크니컬 노트',
    writingIndexDesc:
      '정량 시그널 파이프라인, 통계 모델링, 인과추론, 멀티 에이전트 아키텍처에 관한 롱폼 에세이입니다. 수식 유도, 코드, 인터랙티브 차트를 함께 수록합니다.',
    writingLeadLabel: '대표 에세이',
    writingCountLabel: '편 발행',
    writingMoreTitle: '추가 에세이',
    backToWriting: '에세이 목록으로',
    backToHome: '홈으로 돌아가기',
    essayEyebrow: 'ESSAY',
    publishedLabel: '발행일',
    updatedLabel: '수정일',
    readingTimeLabel: '읽기 시간',
    categoryLabel: '분야',
    tocLabel: '목차',
    tocToggleLabel: '목차 열기 / 닫기',
    marginNoteLabel: '각주',
    copyCodeLabel: '복사',
    copiedCodeLabel: '복사됨 ✓',
    prevEssay: '이전 에세이',
    nextEssay: '다음 에세이',
    essayColophonLabel: 'COLOPHON',
    essayColophonText:
      'Newsreader · Inter · Pretendard · JetBrains Mono로 조판되었습니다. 본문 내 인터랙티브 차트는 현재 테마와 액센트 토큰을 그대로 반영합니다.',
    archiveRowEyebrow: 'ARCHIVE // 77 NOTES',
    archiveRowTitle: '버클리 학습 및 강의 노트 77편 (CS · STAT · DATA)',
    archiveRowPending: '아카이브 보기 →',
    archiveIndexEyebrow: 'ARCHIVE // 77 STUDY NOTES',
    archiveIndexTitle: '학습 노트 아카이브',
    archiveIndexDesc:
      'UC Berkeley 강의 및 주제별 학습 노트 77편(CS 61B, DATA 100, DATA C101, DATA 144, ENVECON C118, STAT 33B, ML/DL)의 전체 검색 아카이브입니다. 기존 /p/<slug>/ 주소가 모두 그대로 유지됩니다.',
    archiveCountLabel: '편 수록',
    backToArchive: '아카이브로 돌아가기',
    archivePrevNote: '최신 노트',
    archiveNextNote: '이전 노트',
    archiveCourseLabel: '과목 / 분야',
    archiveEssaysLink: '큐레이션 에세이',
    showingLabel: '표시 중',
    ofLabel: '/',
    clearSearch: '초기화',
    matchedInBody: '본문 일치',
    allCategories: '전체',
    searchPlaceholder: '글 검색 (제목 + 본문)…',
    noResults: '검색 결과와 일치하는 항목이 없습니다.',
    cmdKHint: '빠른 검색',
    cmdKPlaceholder: '프로젝트, 에세이, 77편 노트, 빠른 작업 검색…',
    cmdKNoResults: '일치하는 항목이나 명령이 없습니다.',
    cmdKLoading: '검색 인덱스 불러오는 중…',
    cmdKGroupActions: '빠른 작업',
    cmdKGroupProjects: '프로젝트',
    cmdKGroupWriting: '에세이',
    cmdKGroupArchive: '아카이브 노트',
    cmdKToggleTheme: '라이트 / 다크 테마 전환',
    cmdKSwitchLang: 'Switch Language to English',
    cmdKOpenResume: '이력서 열기 (PDF)',
    cmdKGoWriting: '에세이 목록으로 이동',
    cmdKGoArchive: '77편 아카이브로 이동',
    cmdKNavHint: '이동',
    cmdKOpenHint: '열기',
    cmdKCloseHint: '닫기',
    rssFeedLabel: 'RSS 피드',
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
  const normalized = normalizePathname(pathname);
  return (
    MIRRORED_BASE_PATHS.has(normalized) ||
    normalized.startsWith('/work/') ||
    normalized === '/writing/' ||
    normalized.startsWith('/writing/') ||
    normalized === '/archive/'
  );
}

export function getAlternateLocaleUrl(pathname: string, targetLocale: Locale): string {
  const normalized = normalizePathname(pathname);
  if (!isMirroredPath(normalized)) {
    return targetLocale === 'ko' ? '/ko/' : '/';
  }
  if (targetLocale === 'ko') {
    return normalized === '/' ? '/ko/' : `/ko${normalized}`;
  }
  return normalized;
}
