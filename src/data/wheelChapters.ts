export type ChapterTextZone =
  | 'bottom-left'
  | 'center-right'
  | 'upper-left-lead'
  | 'lower-center';

export interface HeadlineSegment {
  text: string;
  tone?: 'ivory' | 'brass' | 'slate-light';
  italic?: boolean;
  oversized?: boolean;
  breakBefore?: boolean;
  indentClass?: string;
}

export interface CraftGroup {
  label: string;
  items: string[];
}

export interface BackgroundArtworkSlot {
  /** Configurable public path where the user asset belongs */
  slotPath: string;
  /** Compile/build-time check so missing local assets never emit console 404 errors */
  available: boolean;
  alt: string;
  variant: 'portrait' | 'mahoraga';
}

export interface WheelRestingPose {
  x: number;
  y: number;
  z: number;
  scale: number;
  rx: number;
  ry: number;
}

export interface WheelSceneAtmosphere {
  bgBase: string;
  bgSecondary: string;
  ambientGlow: string;
  horizonGlow?: string;
  keyLightHex: string;
  rimLightHex: string;
  sweepLightHex: string;
  quietScrimDirection: 'left' | 'right' | 'center';
}

export interface WheelChapter {
  index: number;
  number: string;
  kicker: string;
  shortLabel: string;
  headlinePlain: string;
  headlineSegments: HeadlineSegment[];
  centerpieceNumeral?: string;
  centralPhrase?: string;
  paragraphs: string[];
  closingQuote?: string;
  personalLines?: string[];
  finalStatement?: string[];
  craftGroups?: CraftGroup[];
  actionLinks?: {
    label: string;
    href: string;
    external?: boolean;
  }[];
  backgroundArtwork?: BackgroundArtworkSlot;
  textZone: ChapterTextZone;
  restingPose: WheelRestingPose;
  atmosphere: WheelSceneAtmosphere;
}

export const WHEEL_PALETTE = {
  deepInk: '#0D131A',
  slate: '#1A2532',
  antiqueBrass: '#C5A46B',
  warmIvory: '#F4F1EA',
  secondaryText: '#CBD1D9',
  mutedMeta: '#9CA6B2',
  deepShadow: '#080B10',
} as const;

export const wheelChapters: WheelChapter[] = [
  {
    index: 0,
    number: '00',
    kicker: 'Introduction',
    shortLabel: 'Sundar',
    headlinePlain: "Hi. I'm Sundar.",
    headlineSegments: [
      { text: "Hi. I'm ", tone: 'ivory' },
      {
        text: 'Sundar.',
        tone: 'brass',
        breakBefore: true,
        indentClass: 'sm:pl-8 md:pl-12',
        oversized: true,
      },
    ],
    paragraphs: [
      "I'm a student trying to become the best version of myself.",
      'I create websites, web applications and games. I enjoy turning ideas into things that someone can actually use.',
      "And honestly, that's pretty much me.",
    ],
    closingQuote: "It's okay not to have everything figured out.",
    backgroundArtwork: {
      slotPath: '/images/sundar-linkedin-pfp.webp',
      available: __WHEEL_OPTIONAL_IMAGES__.sundarPortrait,
      alt: 'Soft background portrait of Sundar',
      variant: 'portrait',
    },
    textZone: 'bottom-left',
    restingPose: {
      x: 2.38,
      y: 0.65,
      z: 11.8,
      scale: 0.54,
      rx: 0.14,
      ry: -0.22,
    },
    atmosphere: {
      bgBase: '#0D131A',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(244, 241, 234, 0.045)',
      keyLightHex: '#F2E7CF',
      rimLightHex: '#465B70',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'left',
    },
  },
  {
    index: 1,
    number: '01',
    kicker: 'The Maths Chapter',
    shortLabel: '35 Marks',
    centerpieceNumeral: '35',
    headlinePlain: '35 Marks. One pass. Still here.',
    headlineSegments: [
      { text: '35 Marks.', tone: 'brass', oversized: true },
      { text: ' One pass.', tone: 'ivory', breakBefore: true },
      { text: ' Still here.', tone: 'slate-light' },
    ],
    paragraphs: [
      'Maths was never my strength.',
      'In my 11th-standard public exam, I scored 35 — just enough to pass.',
      "I know someone's goodwill helped me cross that line.",
      'Had I failed, perhaps my perception of what was possible for me would have changed.',
      'But I made it through.',
      "The hardest part wasn't the number. It was everything I thought that number could decide.",
    ],
    closingQuote: 'The harder the fall, the longer the rise.',
    personalLines: [
      'Just a normal guy with an insane amount of delusion that everything will work out.',
      'Always God, never luck.',
    ],
    textZone: 'center-right',
    restingPose: {
      x: -2.4,
      y: 0.62,
      z: 11.8,
      scale: 0.5,
      rx: 0.1,
      ry: 0.28,
    },
    atmosphere: {
      bgBase: '#111822',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(92, 124, 156, 0.085)',
      keyLightHex: '#DCE4EC',
      rimLightHex: '#243242',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'right',
    },
  },
  {
    index: 2,
    number: '02',
    kicker: 'The Dreamer',
    shortLabel: 'Dreamer',
    headlinePlain: 'Small dude. Big dreams.',
    headlineSegments: [
      { text: 'Small dude.', tone: 'slate-light' },
      {
        text: 'Big dreams.',
        tone: 'brass',
        breakBefore: true,
        indentClass: 'sm:pl-8 md:pl-12',
        oversized: true,
      },
    ],
    paragraphs: [
      'I just wanted to create something useful. Something someone could use and genuinely benefit from.',
      'I kept building, kept exploring, and somehow ended up here.',
    ],
    closingQuote:
      "You're scared because you don't know what's next. Once you do, the fear gets smaller.",
    backgroundArtwork: {
      slotPath: '/images/mahoraga-face.webp',
      available: __WHEEL_OPTIONAL_IMAGES__.mahoragaFace,
      alt: 'Atmospheric artwork for The Dreamer scene',
      variant: 'mahoraga',
    },
    textZone: 'bottom-left',
    restingPose: {
      x: 2.38,
      y: 0.45,
      z: 11.8,
      scale: 0.52,
      rx: 0.14,
      ry: -0.26,
    },
    atmosphere: {
      bgBase: '#0E1617',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(72, 108, 92, 0.08)',
      keyLightHex: '#E5DBBE',
      rimLightHex: '#2A4038',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'left',
    },
  },
  {
    index: 3,
    number: '03',
    kicker: "What I've Learned",
    shortLabel: 'Learned',
    headlinePlain: "Things I've picked up along the way.",
    headlineSegments: [
      { text: "Things I've ", tone: 'ivory' },
      { text: 'picked up', tone: 'brass', breakBefore: true, oversized: true },
      { text: ' along the way.', tone: 'slate-light' },
    ],
    paragraphs: [
      'I never wanted to collect technology names just to put them on a website.',
      'I wanted to understand how things worked, experiment with them and use what I learned to build something real.',
    ],
    craftGroups: [
      {
        label: 'Web',
        items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Vite'],
      },
      {
        label: 'Backend and Data',
        items: ['Firebase', 'Supabase', 'PostgreSQL fundamentals'],
      },
      {
        label: 'Tools and Experiments',
        items: ['Git', 'GitHub', 'Unreal Engine', 'C++'],
      },
    ],
    textZone: 'upper-left-lead',
    restingPose: {
      x: 2.48,
      y: 0.52,
      z: 11.9,
      scale: 0.49,
      rx: 0.12,
      ry: -0.24,
    },
    atmosphere: {
      bgBase: '#12151B',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(197, 164, 107, 0.06)',
      keyLightHex: '#EADDC4',
      rimLightHex: '#333844',
      sweepLightHex: '#D8B77C',
      quietScrimDirection: 'left',
    },
  },
  {
    index: 4,
    number: '04',
    kicker: 'Still Evolving',
    shortLabel: 'Evolving',
    headlinePlain: 'Still learning. Still evolving.',
    headlineSegments: [
      { text: 'Still learning.', tone: 'ivory' },
      { text: 'Still evolving.', tone: 'brass', breakBefore: true, oversized: true },
    ],
    centralPhrase: 'ADAPT OR DIE.',
    paragraphs: [
      'I might not be the smartest, the coolest or the bravest person in the room.',
      'But I can keep learning.',
      'I can keep building.',
      'And I will find a way to make it possible.',
    ],
    closingQuote: 'Every dog has its day.',
    finalStatement: ['THE WHEEL TURNS.', 'I KEEP BECOMING.'],
    actionLinks: [
      { label: 'GitHub', href: 'https://github.com/sundar-codes', external: true },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sundar-codes', external: true },
      { label: 'Email', href: 'mailto:sundaresan.codes@gmail.com' },
      { label: 'Back to Studio', href: '/' },
    ],
    textZone: 'upper-left-lead',
    restingPose: {
      x: 2.36,
      y: 0.36,
      z: 11.9,
      scale: 0.51,
      rx: 0.08,
      ry: -0.18,
    },
    atmosphere: {
      bgBase: '#0B1016',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(197, 164, 107, 0.08)',
      horizonGlow:
        'linear-gradient(to top, rgba(197, 164, 107, 0.1) 0%, rgba(197, 164, 107, 0.025) 35%, transparent 100%)',
      keyLightHex: '#F3DFB4',
      rimLightHex: '#243242',
      sweepLightHex: '#DFBE7E',
      quietScrimDirection: 'left',
    },
  },
];
