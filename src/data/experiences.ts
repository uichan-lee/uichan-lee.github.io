export type ExperienceType = 'work' | 'education';

export interface Experience {
  id: string;
  type: ExperienceType;
  title: string;
  org: string;
  period: string;
  location: string;
  placeholder?: boolean;
  relatedWorkSlug?: string;
  bullets: string[];
}

export const EXPERIENCES: Experience[] = [
  {
    id: 'samsung-ds-2026',
    type: 'work',
    title: 'NAND Flash Memory Product Engineer Intern',
    org: 'Samsung Electronics DS Division',
    period: 'Jun 2026 – Jul 2026',
    location: 'Hwaseong, South Korea',
    placeholder: true,
    bullets: ['Details to be updated.'],
  },
  {
    id: 'berkeley-ten-strands-2025',
    type: 'work',
    title: 'Student Researcher',
    org: 'UC Berkeley Data Discovery × Ten Strands',
    period: 'Sep 2025 – Dec 2025',
    location: 'Berkeley, CA',
    relatedWorkSlug: 'dd-staffing',
    bullets: [
      'Advanced Statistical Modeling: Quantified the impact of staffing on environmental literacy using Average Marginal Effects (AME) in Python (Pandas, NumPy, statsmodels); discovered that Whole-System Coordinators increase the probability of superior performance by 59.5 percentage points.',
      'Data Engineering & Preprocessing: Streamlined a dataset of 938 CA school districts using Scikit-learn for missing value imputation and one-hot encoding of categorical variables, ensuring data integrity for longitudinal analysis.',
      'EDA & Visualization: Built visualizations with Matplotlib to reveal correlations between district partisan-lean and investment patterns, identifying disparities in compensation across 4 district domains.',
    ],
  },
  {
    id: 'uc-berkeley-ba',
    type: 'education',
    title: 'Bachelor of Arts, Data Science',
    org: 'University of California, Berkeley',
    period: 'Expected Dec 2026 (early graduation)',
    location: 'Berkeley, CA',
    bullets: [
      'College of Computing, Data Science & Society.',
      "Dean's List, College of CDSS.",
    ],
  },
  {
    id: 'atom-tech-2024',
    type: 'work',
    title: 'Software Engineer Intern',
    org: 'Atom Tech Solutions',
    period: 'Mar 2024 – Aug 2024',
    location: 'Remote / US',
    bullets: [
      'Collaborated in a small team environment using JavaScript and GitHub to build and refine web application features.',
      'Practiced front-end component design, basic backend integration, and version control through agile-style sprints.',
      'Strengthened understanding of modern web development workflows and full-stack project structure.',
    ],
  },
  {
    id: 'pcc-aa-stats',
    type: 'education',
    title: 'Associate of Arts, Statistics',
    org: 'Pasadena City College',
    period: 'Feb 2024 – Jun 2025',
    location: 'Pasadena, CA',
    bullets: ['Cumulative GPA: 4.00 / 4.00.'],
  },
  {
    id: 'roka-fdo',
    type: 'work',
    title: 'Fire Direction Officer',
    org: 'Republic of Korea Army (ROKA)',
    period: 'Dec 2021 – Jun 2023',
    location: 'South Korea',
    bullets: [
      'Calculated firing solutions under strict time constraints; coordinated across crews.',
      'Led briefings and comms; enforced safety and checklists in high-stakes operations.',
    ],
  },
];
