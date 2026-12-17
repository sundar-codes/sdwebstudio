export interface WheelSkillGroup {
  category: string;
  items: {
    name: string;
    tier: 'practical' | 'learning';
  }[];
}

export interface WheelChapterPalette {
  bg: string;
  glowPrimary: string;
  glowSecondary: string;
  accentHex: string;
  mutedAccentHex: string;
  particleHex: string;
}

export interface WheelChapter {
  id: string;
  number: string;
  label: string;
  headline: string;
  paragraphs: string[];
  highlightQuote?: string;
  palette: WheelChapterPalette;
  showSkills?: boolean;
  showProjects?: boolean;
  isFinalChapter?: boolean;
}

export const wheelSkillGroups: WheelSkillGroup[] = [
  {
    category: 'Practical Project Experience',
    items: [
      { name: 'HTML', tier: 'practical' },
      { name: 'CSS', tier: 'practical' },
      { name: 'JavaScript', tier: 'practical' },
      { name: 'TypeScript', tier: 'practical' },
      { name: 'React', tier: 'practical' },
      { name: 'Tailwind CSS', tier: 'practical' },
      { name: 'Firebase', tier: 'practical' },
      { name: 'Vite', tier: 'practical' },
      { name: 'Git & GitHub', tier: 'practical' },
    ],
  },
  {
    category: 'Exploring & Expanding',
    items: [
      { name: 'Supabase', tier: 'learning' },
      { name: 'IndexedDB / Dexie', tier: 'learning' },
      { name: 'PostgreSQL fundamentals', tier: 'learning' },
      { name: 'Framer Motion & GSAP', tier: 'learning' },
      { name: 'Three.js / WebGL', tier: 'learning' },
      { name: 'Unreal Engine', tier: 'learning' },
      { name: 'C++', tier: 'learning' },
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
      "I'm a Computer Science student, developer and independent creator based in Coimbatore.",
      'Long before taking on client work or launching web applications, I was drawn to how digital systems fit together — the structure underneath an interface, and what makes software genuinely useful to the person on the other side.',
      "Nothing started fully formed. Every project began with curiosity, patience and the willingness to turn an unfamiliar idea into something real.",
    ],
    palette: {
      bg: '#060608',
      glowPrimary: 'rgba(201, 174, 116, 0.12)',
      glowSecondary: 'rgba(130, 115, 92, 0.06)',
      accentHex: '#C9AE74',
      mutedAccentHex: '#8E7950',
      particleHex: '#D9BC7B',
    },
  },
  {
    id: 'the-year-that-tested-me',
    number: '01',
    label: 'The Year That Tested Me',
    headline: 'THE YEAR THAT ALMOST CHANGED EVERYTHING.',
    paragraphs: [
      'During 11th standard, an academic setback disrupted what I had expected my path to look like.',
      'For a while, it felt as though one difficult year carried the weight of defining everything that would follow — testing both my confidence and how clearly I could see a way forward.',
      'Moving past it did not happen overnight. It came from choosing steady effort over quiet doubt, returning to the work I cared about, and proving through real builds that a single chapter does not close the story.',
    ],
    highlightQuote:
      "An unexpected outcome can interrupt your plans. It doesn't get to decide what you become.",
    palette: {
      bg: '#070A0F',
      glowPrimary: 'rgba(148, 163, 184, 0.11)',
      glowSecondary: 'rgba(194, 168, 120, 0.05)',
      accentHex: '#C4CDD8',
      mutedAccentHex: '#7E8D9E',
      particleHex: '#C9AE74',
    },
  },
  {
    id: 'adaptation',
    number: '02',
    label: 'Adaptation',
    headline: "I DON'T WAIT TO BE TAUGHT.",
    paragraphs: [
      'Waiting for ideal conditions rarely leads anywhere in software. When a build demands a tool or architecture I have not used before, I open the documentation, experiment, break things in isolation and rebuild until the mechanics make sense.',
      'Every technology below comes from real problem-solving across actual projects — separating what I have already shipped in production from what I am actively exploring.',
    ],
    showSkills: true,
    palette: {
      bg: '#080A08',
      glowPrimary: 'rgba(164, 152, 114, 0.11)',
      glowSecondary: 'rgba(92, 108, 98, 0.07)',
      accentHex: '#CFA968',
      mutedAccentHex: '#8E846C',
      particleHex: '#D8BD7D',
    },
  },
  {
    id: 'the-builder',
    number: '03',
    label: 'The Builder',
    headline: 'IDEAS ARE ONLY THE BEGINNING.',
    paragraphs: [
      'From local storefronts and retail point-of-sale tools to wedding cinema showcases and early Unreal Engine prototypes, each project taught me to think beyond code — considering usability, clarity and the real people relying on the screen.',
    ],
    showProjects: true,
    palette: {
      bg: '#0A0806',
      glowPrimary: 'rgba(196, 146, 86, 0.12)',
      glowSecondary: 'rgba(116, 88, 56, 0.07)',
      accentHex: '#D4A865',
      mutedAccentHex: '#947449',
      particleHex: '#DFB673',
    },
  },
  {
    id: 'the-way-i-think',
    number: '04',
    label: 'The Way I Think',
    headline: "IF I CAN'T FIND WHAT I NEED, I BUILD IT.",
    paragraphs: [
      'Every build starts as a question: how do you make this clearer, faster or easier for the person using it?',
      'When an approach falls short, I treat it as feedback rather than friction. Debugging, simplifying an interface, discarding what feels unnecessary — adapting is part of the craft itself.',
      "I don't assume I already know enough. I assume that given enough focus, I can figure out how to build what's needed next.",
    ],
    palette: {
      bg: '#08070C',
      glowPrimary: 'rgba(153, 134, 179, 0.11)',
      glowSecondary: 'rgba(201, 174, 116, 0.06)',
      accentHex: '#C7B8DC',
      mutedAccentHex: '#9C8BB8',
      particleHex: '#D6BF86',
    },
  },
  {
    id: 'the-next-evolution',
    number: '05',
    label: 'The Next Evolution',
    headline: 'THIS IS NOT MY FINAL FORM.',
    paragraphs: [
      'I am still studying, still shipping, and still expanding how far a single idea can be engineered.',
      'Looking ahead, I want to collaborate on demanding software products, contribute to thoughtful engineering teams, and continue building digital work that lasts.',
    ],
    highlightQuote: 'THE WHEEL TURNS. I ADAPT. I BUILD. I EVOLVE.',
    isFinalChapter: true,
    palette: {
      bg: '#040405',
      glowPrimary: 'rgba(218, 184, 108, 0.14)',
      glowSecondary: 'rgba(154, 126, 68, 0.07)',
      accentHex: '#DFC17B',
      mutedAccentHex: '#9B8249',
      particleHex: '#EAD08A',
    },
  },
];

export const creatorLinks = {
  github: 'https://github.com/sundar-codes',
  linkedin: 'https://www.linkedin.com/in/sundar-codes',
  email: 'mailto:sundaresan.codes@gmail.com',
  resumePath: '/Sundaresan-S-Resume.pdf',
};
