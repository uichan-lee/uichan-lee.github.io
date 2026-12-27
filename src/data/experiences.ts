export type ExperienceType = 'work' | 'education';

export interface Experience {
  id: string;
  type: ExperienceType;
  title: string;
  org: string;
  period: string;
  location: string;
  note?: string;
  upcoming?: boolean;
  relatedWorkSlug?: string;
}

export const EXPERIENCES: Experience[] = [
  {
    id: 'samsung-ds-2027',
    type: 'work',
    title: 'Semiconductor Engineer',
    org: 'Samsung Electronics DS · Memory Business',
    period: 'Spring 2027 –',
    location: 'Hwaseong, South Korea',
    upcoming: true,
  },
  {
    id: 'samsung-ds-2026',
    type: 'work',
    title: 'NAND Flash Memory Product Engineer Intern',
    org: 'Samsung Electronics DS',
    period: 'Jun – Jul 2026',
    location: 'Hwaseong, South Korea',
  },
  {
    id: 'berkeley-ten-strands-2025',
    type: 'work',
    title: 'Student Researcher',
    org: 'UC Berkeley Data Discovery × Ten Strands',
    period: 'Sep – Dec 2025',
    location: 'Berkeley, CA',
    relatedWorkSlug: 'dd-staffing',
  },
  {
    id: 'atom-tech-2024',
    type: 'work',
    title: 'Software Engineer Intern',
    org: 'Atom Tech Solutions',
    period: 'Mar – Aug 2024',
    location: 'Remote / US',
  },
  {
    id: 'roka-fdo',
    type: 'work',
    title: 'Fire Direction Officer',
    org: 'Republic of Korea Army (ROKA)',
    period: 'Dec 2021 – Jun 2023',
    location: 'South Korea',
  },
  {
    id: 'uc-berkeley-ba',
    type: 'education',
    title: 'B.A. in Data Science',
    org: 'University of California, Berkeley',
    period: 'Dec 2026',
    location: 'Berkeley, CA',
    note: "College of CDSS · Dean's List",
  },
  {
    id: 'pcc-aa-stats',
    type: 'education',
    title: 'A.A. in Statistics',
    org: 'Pasadena City College',
    period: 'Feb 2024 – Jun 2025',
    location: 'Pasadena, CA',
    note: 'GPA 4.00 / 4.00',
  },
];

export const WORK_EXPERIENCES = EXPERIENCES.filter((e) => e.type === 'work');
export const EDUCATION_EXPERIENCES = EXPERIENCES.filter((e) => e.type === 'education');
