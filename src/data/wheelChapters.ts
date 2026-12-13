export interface WheelSkillItem {
  name: string;
  tier: 'production' | 'experimental';
}

export interface WheelSkillGroup {
  category: string;
  items: WheelSkillItem[];
}

export interface WheelChapterPalette {
  bg: string;
  surface: string;
  glowPrimary: string;
  glowSecondary: string;
  accentHex: string;
  accentMutedHex: string;
  borderHex: string;
  particleHex: string;
  label: string;
}

export interface WheelChapter {
  id: string;
  number: string;
  label: string;
  headline: string;
  paragraphs: string[];
  highlightQuote?: string;
  editableNote?: string;
  palette: WheelChapterPalette;
  showSkills?: boolean;
  showProjects?: boolean;
  isFinalChapter?: boolean;
}

export const wheelSkillGroups: WheelSkillGroup[] = [
  {
    category: 'Frontend',
    items: [
      { name: 'HTML', tier: 'production' },
      { name: 'CSS', tier: 'production' },
      { name: 'JavaScript', tier: 'production' },
      { name: 'TypeScript', tier: 'production' },
      { name: 'React', tier: 'production' },
      { name: 'Tailwind CSS', tier: 'production' },
    ],
  },
  {
    category: 'Backend & Data',
    items: [
      { name: 'Firebase', tier: 'production' },
      { name: 'Supabase', tier: 'experimental' },
      { name: 'PostgreSQL fundamentals', tier: 'experimental' },
    ],
  },
  {
    category: 'Development & Tools',
    items: [
      { name: 'Git', tier: 'production' },
      { name: 'GitHub', tier: 'production' },
      { name: 'Vite', tier: 'production' },
      { name: 'Unreal Engine', tier: 'experimental' },
      { name: 'C++', tier: 'experimental' },
    ],
  },
];

export const wheelChapters: WheelChapter[] = [
  {
    id: 'the-beginning',
    number: '00',
    label: 'The Beginning',
    headline: 'BEFORE THE BUILDS, THERE WAS A BUILDER.',
    paragraphs: [
      "I'm a Computer Science student, developer and independent creator.",
      'I enjoy understanding how things work, experimenting with technology and turning ideas into working experiences.',
      "I didn't begin with everything figured out. I began with curiosity, questions and the willingness to learn.",
    ],
    palette: {
      bg: '#08080A',
      surface: '#111115',
      glowPrimary: 'rgba(194, 168, 120, 0.16)',
      glowSecondary: 'rgba(153, 134, 179, 0.08)',
      accentHex: '#C2A878',
      accentMutedHex: '#9E8860',
      borderHex: 'rgba(194, 168, 120, 0.25)',
      particleHex: '#D4AF37',
      label: 'Charcoal & Muted Gold',
    },
  },
  {
    id: 'the-year-that-tested-me',
    number: '01',
    label: 'The Year That Tested Me',
    headline: 'ONE CHAPTER ALMOST WROTE THE ENTIRE STORY.',
    paragraphs: [
      'During 11th standard, an unexpected academic setback challenged both my confidence and the expectations I held for my path forward.',
      'In the middle of that period, it was easy to feel like one difficult year might cast a shadow over everything ahead.',
      'Instead of letting one setback define my entire identity, I kept moving forward — choosing practical curiosity, building real projects, and letting consistent work speak over time.',
    ],
    highlightQuote: "An outcome can interrupt your plans. It doesn't have to determine your future.",
    editableNote: 'Personal milestone chapter — space reserved for additional context if needed.',
    palette: {
      bg: '#070B12',
      surface: '#0E1522',
      glowPrimary: 'rgba(148, 163, 184, 0.16)',
      glowSecondary: 'rgba(194, 168, 120, 0.08)',
      accentHex: '#CBD5E1',
      accentMutedHex: '#94A3B8',
      borderHex: 'rgba(148, 163, 184, 0.28)',
      particleHex: '#C2A878',
      label: 'Dark Blue-Grey & Restrained Silver',
    },
  },
  {
    id: 'adaptation',
    number: '02',
    label: 'Adaptation',
    headline: "I DON'T WAIT FOR THE PERFECT CONDITIONS. I LEARN.",
    paragraphs: [
      'Technology never stands still, and neither should a developer.',
      'When I encounter something unfamiliar, I investigate it, experiment with it and work until I understand how it functions.',
      'I learn by building, debugging, breaking things and trying again.',
      "My goal isn't to collect technologies. It's to understand how to use them to solve actual problems.",
    ],
    showSkills: true,
    palette: {
      bg: '#04100C',
      surface: '#091A14',
      glowPrimary: 'rgba(16, 185, 129, 0.14)',
      glowSecondary: 'rgba(212, 175, 55, 0.10)',
      accentHex: '#D4AF37',
      accentMutedHex: '#34D399',
      borderHex: 'rgba(52, 211, 153, 0.25)',
      particleHex: '#D4AF37',
      label: 'Deep Emerald & Antique Gold',
    },
  },
  {
    id: 'the-builder',
    number: '03',
    label: 'The Builder',
    headline: 'I STOPPED WAITING FOR IDEAS TO BECOME REAL.',
    paragraphs: [
      'Every project started with a problem, a possibility or something I wanted to create.',
      'From retail billing systems to online ordering platforms, from personal applications to interactive game environments, I enjoy moving from an idea to a working implementation.',
      "I don't want to be limited to writing code. I want to understand the complete experience: the interface, the logic, the architecture and the people using it.",
    ],
    showProjects: true,
    palette: {
      bg: '#0E0A06',
      surface: '#17110B',
      glowPrimary: 'rgba(217, 119, 6, 0.15)',
      glowSecondary: 'rgba(194, 168, 120, 0.10)',
      accentHex: '#F59E0B',
      accentMutedHex: '#D97706',
      borderHex: 'rgba(245, 158, 11, 0.25)',
      particleHex: '#F59E0B',
      label: 'Dark Graphite & Warm Amber',
    },
  },
  {
    id: 'the-way-i-think',
    number: '04',
    label: 'The Way I Think',
    headline: "IF I CAN'T FIND WHAT I NEED, I BUILD IT.",
    paragraphs: [
      "I've always been drawn to the process of creating things.",
      'A problem becomes a question. A question becomes an experiment. An experiment becomes something real.',
      "I value curiosity, independent learning, practical problem-solving and the ability to adapt when the original plan doesn't work.",
      "I don't expect to know everything. I expect myself to keep learning.",
    ],
    palette: {
      bg: '#0B0712',
      surface: '#140E1F',
      glowPrimary: 'rgba(153, 134, 179, 0.18)',
      glowSecondary: 'rgba(226, 201, 146, 0.10)',
      accentHex: '#B4A2CC',
      accentMutedHex: '#E2C992',
      borderHex: 'rgba(153, 134, 179, 0.30)',
      particleHex: '#E2C992',
      label: 'Midnight Violet & Soft Gold',
    },
  },
  {
    id: 'the-next-evolution',
    number: '05',
    label: 'The Next Evolution',
    headline: 'THIS IS NOT MY FINAL FORM.',
    paragraphs: [
      "I'm still learning, still building and still discovering what I'm capable of creating.",
      'My ambition is to grow as a software developer, work on meaningful products, collaborate with talented people and turn increasingly ambitious ideas into reality.',
      "What you've seen is a collection of things I've built so far.",
      'The next chapter is still being written.',
    ],
    highlightQuote: 'THE WHEEL TURNS. I ADAPT. I BUILD. I EVOLVE.',
    isFinalChapter: true,
    palette: {
      bg: '#030304',
      surface: '#0C0B08',
      glowPrimary: 'rgba(234, 179, 8, 0.18)',
      glowSecondary: 'rgba(194, 168, 120, 0.12)',
      accentHex: '#EAB308',
      accentMutedHex: '#DFCA9E',
      borderHex: 'rgba(234, 179, 8, 0.32)',
      particleHex: '#FACC15',
      label: 'Deep Black & Radiant Gold',
    },
  },
];

export const creatorLinks = {
  github: 'https://github.com/sundar-codes',
  linkedin: 'https://www.linkedin.com/in/sundar-codes',
  email: 'mailto:sundaresan.codes@gmail.com',
  resumePath: '/Sundaresan-S-Resume.pdf',
};
