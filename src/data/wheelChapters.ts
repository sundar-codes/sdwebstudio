export const WHEEL_PALETTE = {
  deepShadow: '#080B10',
  deepNavyCharcoal: '#0D131A',
  coolSlate: '#243242',
  antiqueBrass: '#C5A46B',
  warmIvory: '#F4F1EA',
  secondaryText: '#CBD1D9',
} as const;

export type ChapterTextZone =
  | 'bottom-left'
  | 'center-right'
  | 'upper-left-lead'
  | 'project-showcase'
  | 'bottom-right'
  | 'lower-center';

export interface HeadlineSegment {
  text: string;
  tone?: 'ivory' | 'brass' | 'slate-light';
  italic?: boolean;
  oversized?: boolean;
  breakBefore?: boolean;
  indentClass?: string;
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
  quietScrimDirection: 'left' | 'right' | 'center' | 'top-left';
  ambientImage?: {
    src: string;
    alt: string;
    positionClass: string;
  };
}

export interface WheelProjectEntry {
  id: string;
  number: string;
  title: string;
  status: 'Live' | 'In Progress' | 'Archived Unreal Engine Prototype';
  description: string;
  image: string;
  imageAlt: string;
  url?: string;
  linkLabel?: string;
}

export interface WheelChapter {
  index: number;
  number: string;
  kicker: string;
  shortLabel: string;
  headlinePlain: string;
  headlineSegments: HeadlineSegment[];
  paragraphs: string[];
  craftGroups?: {
    label: string;
    items: string[];
  }[];
  projectsShowcase?: WheelProjectEntry[];
  actionLinks?: {
    label: string;
    href: string;
    external?: boolean;
  }[];
  textZone: ChapterTextZone;
  restingPose: WheelRestingPose;
  atmosphere: WheelSceneAtmosphere;
}

export const wheelChapters: WheelChapter[] = [
  {
    index: 0,
    number: '00',
    kicker: 'Origin',
    shortLabel: 'Origin',
    headlinePlain: 'Not a straight line.',
    headlineSegments: [
      { text: 'Not a ', tone: 'ivory' },
      { text: 'straight', tone: 'brass', breakBefore: true, indentClass: 'sm:pl-8 md:pl-12', oversized: true },
      { text: ' line.', tone: 'ivory' },
    ],
    paragraphs: [
      'Most software rarely starts from a finished blueprint. Before structured builds and shipped interfaces, there was quiet observation — taking things apart to see why they worked and how a rough idea could become reliable.',
      'What stays constant across every experiment is a willingness to begin before every answer is visible.',
    ],
    textZone: 'bottom-left',
    restingPose: {
      x: 2.4,
      y: 0.72,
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
    kicker: 'Redirection',
    shortLabel: 'Redirection',
    headlinePlain: 'The chapter that changed direction.',
    headlineSegments: [
      { text: 'The chapter that', tone: 'slate-light' },
      { text: 'changed ', tone: 'ivory', breakBefore: true },
      { text: 'direction.', tone: 'brass', oversized: true },
    ],
    paragraphs: [
      'A single unexpected year interrupted expected momentum and forced a more honest reassessment of pace, priorities, and intent.',
      'Moving forward meant trading noise for steady work — returning to the fundamentals, building tangible systems, and letting consistency quietly reshape the path ahead.',
    ],
    textZone: 'center-right',
    restingPose: {
      x: -2.4,
      y: 0.74,
      z: 11.8,
      scale: 0.52,
      rx: 0.1,
      ry: 0.3,
    },
    atmosphere: {
      bgBase: '#121C27',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(92, 124, 156, 0.09)',
      keyLightHex: '#DCE4EC',
      rimLightHex: '#243242',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'right',
      ambientImage: {
        src: '/projects/mourning-estate-lake.webp',
        alt: '',
        positionClass: 'left-0 top-0',
      },
    },
  },
  {
    index: 2,
    number: '02',
    kicker: 'Adaptation',
    shortLabel: 'Adaptation',
    headlinePlain: 'Learning never stops.',
    headlineSegments: [
      { text: 'Learning ', tone: 'ivory', oversized: true },
      { text: 'never stops.', tone: 'brass', breakBefore: true, indentClass: 'sm:pl-6 md:pl-10' },
    ],
    paragraphs: [
      'The ability to adapt is not about knowing everything. It is about understanding what needs to change when the original approach stops working.',
      'Unfamiliar runtimes and interfaces become manageable once treated as problems to test directly — inspecting documentation, debugging failure states, and refining until clarity holds.',
    ],
    craftGroups: [
      {
        label: 'Applied in Builds',
        items: ['HTML', 'CSS', 'TypeScript', 'React', 'Tailwind CSS', 'Firebase', 'Vite', 'Git'],
      },
      {
        label: 'Active Practice',
        items: ['React Three Fiber', 'Three.js', 'Supabase', 'IndexedDB / Dexie', 'Unreal Engine', 'C++'],
      },
    ],
    textZone: 'upper-left-lead',
    restingPose: {
      x: 2.38,
      y: 0.25,
      z: 11.8,
      scale: 0.52,
      rx: 0.16,
      ry: -0.3,
    },
    atmosphere: {
      bgBase: '#0E1716',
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
    kicker: 'Selected Work',
    shortLabel: 'Work',
    headlinePlain: 'Ideas become real.',
    headlineSegments: [
      { text: 'Ideas ', tone: 'ivory' },
      { text: 'become ', tone: 'slate-light' },
      { text: 'real.', tone: 'brass', oversized: true },
    ],
    paragraphs: [
      'Real constraints turn abstract concepts into durable interfaces — spanning client catalogs, customer ordering apps, retail billing tools, active studio commissions and archived prototypes.',
    ],
    projectsShowcase: [
      {
        id: 'moonovenloops',
        number: '01',
        title: 'Moonovenloops',
        status: 'Live',
        description:
          'An editorial online product catalog for handmade crochet items (Moonwoven Loops), pairing categorized browsing with wishlisting and WhatsApp order enquiries.',
        image: '/projects/moonwoven.png',
        imageAlt: 'Moonovenloops live handmade crochet product catalog',
        url: 'https://moonwoven-loops-catlog.pages.dev/',
        linkLabel: 'Visit Live Site',
      },
      {
        id: 'raakky-chicken-app-b',
        number: '02',
        title: 'Raakky Chicken App B',
        status: 'Live',
        description:
          'Mobile-first online ordering application built for local fresh meat discovery, product categories, weight options, Firebase authentication and checkout.',
        image: '/projects/raakky-app.png',
        imageAlt: 'Raakky Chicken App B mobile ordering storefront',
        url: 'https://raakky-app-b.pages.dev',
        linkLabel: 'Visit Live App',
      },
      {
        id: 'sd-pos',
        number: '03',
        title: 'SD POS',
        status: 'Live',
        description:
          'Installable retail point-of-sale and billing system engineered for store counter workflows, bilingual item lookup, offline persistence and PDF billing.',
        image: '/projects/sd-pos.png',
        imageAlt: 'SD POS v2.0 Sri Murugan Store portal',
        url: 'https://sd-pos-seven.vercel.app/',
        linkLabel: 'Visit Live App',
      },
      {
        id: 'oxygenfilms',
        number: '04',
        title: 'OxygenFilms',
        status: 'In Progress',
        description:
          'Wedding photography and cinematography portfolio under active development for a Coimbatore studio, combining full-bleed imagery with collection galleries.',
        image: '/projects/oxygenfilms.png',
        imageAlt: 'OxygenFilms photography showcase preview under development',
        url: 'https://oxygen-films.vercel.app/',
        linkLabel: 'Preview Build',
      },
      {
        id: 'mourning-estate',
        number: '05',
        title: 'Mourning Estate',
        status: 'Archived Unreal Engine Prototype',
        description:
          'An earlier first-person Unreal Engine experiment exploring misty outdoor terrain and a custom pause menu interface. No playable build remains.',
        image: '/projects/mourning-estate-lake.webp',
        imageAlt: 'Mourning Estate archived Unreal Engine misty lake environment study',
      },
    ],
    textZone: 'project-showcase',
    restingPose: {
      x: 2.65,
      y: 1.56,
      z: 12.1,
      scale: 0.43,
      rx: 0.14,
      ry: -0.22,
    },
    atmosphere: {
      bgBase: '#12151B',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(197, 154, 96, 0.07)',
      keyLightHex: '#EADDC4',
      rimLightHex: '#333844',
      sweepLightHex: '#D8B77C',
      quietScrimDirection: 'top-left',
    },
  },
  {
    index: 4,
    number: '04',
    kicker: 'Practice',
    shortLabel: 'Practice',
    headlinePlain: 'Adaptation is a practice.',
    headlineSegments: [
      { text: 'Adaptation', tone: 'ivory', oversized: true },
      { text: 'is a practice.', tone: 'brass', breakBefore: true, indentClass: 'sm:pl-8 md:pl-12' },
    ],
    paragraphs: [
      'Craft matures in quiet revisions. Frame budgets expose unnecessary render loops; narrow mobile screens reveal wherever visual hierarchy depended on excess space.',
      'What survives real testing grows sharper and lighter. Everything extraneous gets edited out.',
    ],
    textZone: 'bottom-right',
    restingPose: {
      x: -2.35,
      y: 0.35,
      z: 11.8,
      scale: 0.52,
      rx: 0.08,
      ry: 0.26,
    },
    atmosphere: {
      bgBase: '#111523',
      bgSecondary: '#080B10',
      ambientGlow: 'rgba(104, 114, 174, 0.08)',
      keyLightHex: '#E7E4DC',
      rimLightHex: '#2E3454',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'right',
    },
  },
  {
    index: 5,
    number: '05',
    kicker: 'Continuation',
    shortLabel: 'Horizon',
    headlinePlain: 'Still becoming.',
    headlineSegments: [
      { text: 'Still ', tone: 'ivory' },
      { text: 'becoming.', tone: 'brass', oversized: true },
    ],
    paragraphs: [
      'What exists so far is only the current turning of a longer discipline — continuing to study deeper systems, build thoughtful web experiences, and collaborate on work that holds up.',
    ],
    actionLinks: [
      { label: 'GitHub', href: 'https://github.com/sundar-codes', external: true },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sundar-codes', external: true },
      { label: 'Email', href: 'mailto:sundaresan.codes@gmail.com' },
      { label: 'Back to Studio', href: '/' },
    ],
    textZone: 'lower-center',
    restingPose: {
      x: 0,
      y: 1.56,
      z: 12.0,
      scale: 0.46,
      rx: 0.06,
      ry: -0.06,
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
      quietScrimDirection: 'center',
    },
  },
];
