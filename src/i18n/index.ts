export const LOCALES = ['en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const SITE_META = {
  author: 'Uichan Lee',
  siteUrl: 'https://uichan-lee.github.io',
  title: 'Uichan Lee | Portfolio',
  description:
    'Uichan Lee — Incoming semiconductor engineer & UC Berkeley Data Science graduate. Machine learning, LLMs, fine-tuning, and agentic systems.',
  email: 'rickylee7185@gmail.com',
  githubUrl: 'https://github.com/uichan-lee',
  linkedinUrl: 'https://www.linkedin.com/in/uichan-lee/',
  resumePath: '/assets/UichanLee_Resume.pdf',
  ogImagePath: '/assets/og-image.jpg',
  profileImagePath: '/assets/profile-warm-stone.webp',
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
    footerRole: 'Incoming Semiconductor Engineer · Machine Learning & AI · Seoul, KR (Open to global roles)',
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
    heroEyebrow: 'MACHINE LEARNING · LLMS · AI SYSTEMS',
    heroCtaWork: 'Selected Work',
    heroCtaResume: 'Resume (PDF)',
    heroStatusCurrent: 'Education',
    heroStatusIncoming: 'Spring 2027',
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
    additionalWorkEyebrow: 'PROJECT ARCHIVE',
    additionalWorkTitle: 'Earlier Systems & Experiments',
    interactiveLabBadge: 'INTERACTIVE LAB',
    codePrivateSoon: 'Private · Public Soon',
    caseStudyLink: 'Case Study',
    sectionWritingEyebrow: '02 / WRITING',
    sectionWritingTitle: 'Technical Notes & Essays',
    sectionWritingDesc:
      'Selected deep-learning and LLM technical notes covering Transformers, RL for LLMs, and CNNs, paired with a searchable archive of 49 UC Berkeley study notes.',
    sectionWritingStatus: 'CURATED ESSAYS & STUDY NOTE ARCHIVE',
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
    expUpcomingBadge: 'INCOMING',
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
    allEssaysLink: 'All writing',
    writingIndexEyebrow: 'WRITING // TECHNICAL NOTES',
    writingIndexTitle: 'Technical Notes & Essays',
    writingIndexDesc:
      'Selected notes on machine learning, deep learning architectures, and LLM post-training, paired with the full UC Berkeley study note archive.',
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
    archiveRowEyebrow: 'ARCHIVE // STUDY NOTES',
    archiveRowTitle: 'Berkeley study & course notes (CS, STAT, DATA, ECON)',
    archiveRowPending: 'Browse Archive →',
    archiveIndexEyebrow: 'ARCHIVE // STUDY NOTES',
    archiveIndexTitle: 'Course & Study Note Archive',
    archiveIndexDesc:
      'Searchable topic-structured archive of UC Berkeley course and study notes across CS 189, DATA C101, DATA 100, DATA 144, ENVECON C118, CS 61B, STAT 33B, DEMOG 130, and DATA C104.',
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
    cmdKPlaceholder: 'Search projects, essays, study notes, or actions…',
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
    cmdKGoArchive: 'Go to Study Note Archive',
    cmdKNavHint: 'Navigate',
    cmdKOpenHint: 'Open',
    cmdKCloseHint: 'Close',
    rssFeedLabel: 'RSS Feed',
  },
} as const;

export type UiKey = keyof (typeof UI_STRINGS)['en'];

export function useTranslations(_lang: Locale = 'en') {
  const dict = UI_STRINGS.en;
  return (key: UiKey): string => dict[key];
}

/**
 * Normalizes a route path while preserving `trailingSlash: 'always'`.
 * Examples:
 *   localePath('en', '/')      -> '/'
 *   localePath('en', '#work')  -> '/#work'
 */
export function localePath(_lang: Locale = 'en', target = '/'): string {
  if (!target || target === '/') {
    return '/';
  }
  if (target.startsWith('#')) {
    return `/${target}`;
  }
  const clean = target.replace(/^\/+/, '').replace(/\/+$/, '');
  return `/${clean}/`;
}
