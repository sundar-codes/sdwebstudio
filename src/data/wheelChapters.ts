export const WHEEL_PALETTE = {
  deepShadow: '#090C10',
  deepInk: '#101820',
  slate: '#263442',
  antiqueBrass: '#C5A46B',
  warmIvory: '#F2EFE8',
  secondaryText: '#C1C7CE',
} as const;

export type ChapterTextZone =
  | 'bottom-left'
  | 'center-right'
  | 'mid-left'
  | 'upper-right-wide'
  | 'bottom-right'
  | 'lower-center';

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
  ambientImage?: {
    src: string;
    alt: string;
    positionClass: string;
  };
}

export interface WheelArtifactRef {
  title: string;
  status: 'Live' | 'In Progress' | 'Archived';
  src: string;
  url?: string;
}

export interface WheelChapter {
  index: number;
  number: string;
  shortLabel: string;
  sceneTitle: string;
  headline: string;
  paragraphs: string[];
  craftGroups?: {
    label: string;
    items: string[];
  }[];
  artifacts?: WheelArtifactRef[];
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
    shortLabel: 'Origin',
    sceneTitle: 'Scene 00 — Prologue',
    headline: 'NOT A STRAIGHT LINE.',
    paragraphs: [
      'Temporary placeholder text for Chapter 00 — tracing how every build starts from quiet curiosity, unfinished notebooks and learning how systems hold together underneath the interface.',
      'Before any completed product exists, there is an ongoing discipline of observing what breaks, simplifying what feels heavy, and refining the mechanism one turn at a time.',
    ],
    textZone: 'bottom-left',
    restingPose: {
      x: 2.35,
      y: 0.72,
      z: 11.4,
      scale: 0.64,
      rx: 0.14,
      ry: -0.24,
    },
    atmosphere: {
      bgBase: '#101820',
      bgSecondary: '#090C10',
      ambientGlow: 'rgba(242, 239, 232, 0.05)',
      keyLightHex: '#F2E7CF',
      rimLightHex: '#465B70',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'left',
    },
  },
  {
    index: 1,
    number: '01',
    shortLabel: 'Shift',
    sceneTitle: 'Scene 01 — Direction',
    headline: 'THE CHAPTER THAT CHANGED DIRECTION.',
    paragraphs: [
      'Temporary placeholder text for Chapter 01 — examining a turning point where expected timelines paused, forcing a sober reassessment of trajectory, focus and craft.',
      'Rather than framing setbacks as dramatic peaks, the emphasis stays grounded in steady adaptation: learning to continue building with clearer intent.',
    ],
    textZone: 'center-right',
    restingPose: {
      x: -2.35,
      y: 0.78,
      z: 11.4,
      scale: 0.62,
      rx: 0.1,
      ry: 0.34,
    },
    atmosphere: {
      bgBase: '#141E28',
      bgSecondary: '#090C10',
      ambientGlow: 'rgba(92, 124, 156, 0.10)',
      keyLightHex: '#DCE4EC',
      rimLightHex: '#263442',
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
    shortLabel: 'Study',
    sceneTitle: 'Scene 02 — Practice',
    headline: 'LEARNING NEVER STOPS.',
    paragraphs: [
      'Temporary placeholder text for Chapter 02 — approaching unfamiliar documentation, web interfaces and runtime constraints directly through hands-on experimentation.',
    ],
    craftGroups: [
      {
        label: 'Applied in Builds',
        items: ['HTML', 'CSS', 'TypeScript', 'React', 'Tailwind CSS', 'Firebase', 'Vite', 'Git'],
      },
      {
        label: 'Ongoing Exploration',
        items: ['Three.js / R3F', 'Supabase', 'IndexedDB / Dexie', 'Unreal Engine', 'C++'],
      },
    ],
    textZone: 'mid-left',
    restingPose: {
      x: 2.25,
      y: 1.0,
      z: 11.6,
      scale: 0.58,
      rx: 0.18,
      ry: -0.34,
    },
    atmosphere: {
      bgBase: '#0E1715',
      bgSecondary: '#090C10',
      ambientGlow: 'rgba(72, 108, 92, 0.09)',
      keyLightHex: '#E5DBBE',
      rimLightHex: '#2A4038',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'left',
    },
  },
  {
    index: 3,
    number: '03',
    shortLabel: 'Builds',
    sceneTitle: 'Scene 03 — Execution',
    headline: 'IDEAS BECOME REAL.',
    paragraphs: [
      'Temporary placeholder text for Chapter 03 — translating concepts into shipped storefronts, mobile ordering tools, retail billing workflows and early interactive prototypes.',
    ],
    artifacts: [
      {
        title: 'Moonovenloops',
        status: 'Live',
        src: '/projects/moonwoven.png',
        url: 'https://moonwoven-loops-catlog.pages.dev/',
      },
      {
        title: 'Raakky Chicken App B',
        status: 'Live',
        src: '/projects/raakky-app.png',
        url: 'https://raakky-app-b.pages.dev',
      },
      {
        title: 'SD POS',
        status: 'Live',
        src: '/projects/sd-pos.png',
        url: 'https://sd-pos-seven.vercel.app/',
      },
      {
        title: 'OxygenFilms',
        status: 'In Progress',
        src: '/projects/oxygenfilms.png',
        url: 'https://oxygen-films.vercel.app/',
      },
      {
        title: 'Mourning Estate',
        status: 'Archived',
        src: '/projects/mourning-estate-pause.webp',
      },
    ],
    textZone: 'upper-right-wide',
    restingPose: {
      x: -2.55,
      y: 1.38,
      z: 11.8,
      scale: 0.52,
      rx: 0.14,
      ry: 0.25,
    },
    atmosphere: {
      bgBase: '#13161A',
      bgSecondary: '#090C10',
      ambientGlow: 'rgba(197, 152, 92, 0.08)',
      keyLightHex: '#EADDC4',
      rimLightHex: '#3B362E',
      sweepLightHex: '#D8B77C',
      quietScrimDirection: 'right',
    },
  },
  {
    index: 4,
    number: '04',
    shortLabel: 'Method',
    sceneTitle: 'Scene 04 — Adaptation',
    headline: 'ADAPTATION IS A PRACTICE.',
    paragraphs: [
      'Temporary placeholder text for Chapter 04 — refining performance budgets, questioning busy interfaces, and adjusting architecture whenever an earlier approach falls short.',
      'Discipline lives in small revisions: removing friction, protecting clarity, and letting real constraints shape stronger engineering.',
    ],
    textZone: 'bottom-right',
    restingPose: {
      x: -2.3,
      y: 0.25,
      z: 11.4,
      scale: 0.62,
      rx: 0.08,
      ry: 0.26,
    },
    atmosphere: {
      bgBase: '#121523',
      bgSecondary: '#090C10',
      ambientGlow: 'rgba(104, 114, 174, 0.09)',
      keyLightHex: '#E7E4DC',
      rimLightHex: '#2E3454',
      sweepLightHex: '#C5A46B',
      quietScrimDirection: 'right',
    },
  },
  {
    index: 5,
    number: '05',
    shortLabel: 'Horizon',
    sceneTitle: 'Scene 05 — Continuation',
    headline: 'STILL IN MOTION.',
    paragraphs: [
      'Temporary placeholder text for Chapter 05 — looking toward the builds still ahead, collaborating on thoughtful products, and treating mastery as a continuous turn of the wheel.',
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
      y: 1.52,
      z: 11.6,
      scale: 0.56,
      rx: 0.06,
      ry: -0.06,
    },
    atmosphere: {
      bgBase: '#0C1117',
      bgSecondary: '#090C10',
      ambientGlow: 'rgba(197, 164, 107, 0.09)',
      horizonGlow:
        'linear-gradient(to top, rgba(197, 164, 107, 0.11) 0%, rgba(197, 164, 107, 0.03) 35%, transparent 100%)',
      keyLightHex: '#F3DFB4',
      rimLightHex: '#263442',
      sweepLightHex: '#DFBE7E',
      quietScrimDirection: 'center',
    },
  },
];
