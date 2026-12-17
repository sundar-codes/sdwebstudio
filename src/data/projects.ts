export interface ProjectLink {
  label: string;
  url: string;
  variant?: 'primary' | 'secondary';
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
  orientation?: 'landscape' | 'portrait';
}

export interface Project {
  id: string;
  number: string;
  name: string;
  category: string;
  description: string;
  details: string[];
  technologies: string[];
  status: 'Live' | 'In Progress' | 'Archived Prototype';
  statusNote?: string;
  statusTone: 'live' | 'in-progress' | 'archived';
  images: ProjectImage[];
  links: ProjectLink[];
  featuredLayout?: 'wide' | 'standard';
}

export const projects: Project[] = [
  {
    id: 'moonovenloops',
    number: '01',
    name: 'Moonovenloops',
    category: 'Product Catalog',
    description:
      'An editorial online product catalog for handmade crochet pieces (Moonwoven Loops), pairing categorized discovery with shortlist selection and direct WhatsApp ordering.',
    details: [
      'Editorial product showcase for handmade crochet items.',
      'Live catalog search and category exploration.',
      'Saved customer shortlist ("My Selection") modal.',
      'Direct WhatsApp custom order enquiry workflow.',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Cloudflare Pages'],
    status: 'Live',
    statusTone: 'live',
    images: [
      {
        src: '/projects/moonwoven.png',
        alt: 'Moonovenloops (Moonwoven Loops) live handmade crochet catalog showing featured items and wishlist header',
        caption: 'Live Catalog Grid',
        orientation: 'landscape',
      },
    ],
    links: [
      {
        label: 'Visit Live Site',
        url: 'https://moonwoven-loops-catlog.pages.dev/',
        variant: 'primary',
      },
    ],
    featuredLayout: 'wide',
  },
  {
    id: 'raakky-chicken-app-b',
    number: '02',
    name: 'Raakky Chicken App B',
    category: 'E-commerce / Online Ordering',
    description:
      'A mobile-first customer ordering web app built for fresh chicken discovery, category browsing, selectable weights and streamlined checkout.',
    details: [
      'Customer-facing online ordering experience for Press Colony counter.',
      'Product discovery, categories and selectable weight options.',
      'Custom cutting preferences per item.',
      'Firebase authentication integration and checkout flow.',
      'Live order status tracking in English and Tamil.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Firebase', 'Cloudflare Pages'],
    status: 'Live',
    statusTone: 'live',
    images: [
      {
        src: '/projects/raakky-app.png',
        alt: 'Raakky Chicken App B storefront showing categories and mobile-first ordering',
        caption: 'Customer Ordering App',
        orientation: 'landscape',
      },
      {
        src: '/projects/raakky-product.png',
        alt: 'Raakky Chicken App B weight selection and cutting preferences view',
        caption: 'Weight & Cut Selection',
        orientation: 'landscape',
      },
      {
        src: '/projects/raakky-tracking.png',
        alt: 'Raakky Chicken App B live order tracking screen',
        caption: 'Order Status Tracking',
        orientation: 'landscape',
      },
    ],
    links: [
      {
        label: 'Visit Live App',
        url: 'https://raakky-app-b.pages.dev',
        variant: 'primary',
      },
    ],
    featuredLayout: 'standard',
  },
  {
    id: 'sd-pos',
    number: '03',
    name: 'SD POS',
    category: 'Retail Technology / Point of Sale',
    description:
      'An installable retail point-of-sale and billing system built for store counter speed, bilingual product search and invoice generation.',
    details: [
      'Counter-ready billing workstation with keyboard shortcuts.',
      'English and Tamil bilingual store UI and item catalog.',
      'Offline-first IndexedDB storage via Dexie with sync queue.',
      'XLSX spreadsheet import wizard and jsPDF invoice generation.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Dexie.js', 'Supabase', 'jsPDF'],
    status: 'Live',
    statusTone: 'live',
    images: [
      {
        src: '/projects/sd-pos.png',
        alt: 'SD POS v2.0 Sri Murugan Store portal screen',
        caption: 'SD POS v2.0 Store Portal',
        orientation: 'landscape',
      },
    ],
    links: [
      {
        label: 'Visit Live App',
        url: 'https://sd-pos-seven.vercel.app/',
        variant: 'primary',
      },
    ],
    featuredLayout: 'standard',
  },
  {
    id: 'oxygenfilms',
    number: '04',
    name: 'OxygenFilms',
    category: 'Photography & Film Showcase',
    description:
      'A wedding photography and cinematography portfolio under active development for a Coimbatore studio, pairing full-bleed imagery with collection galleries.',
    details: [
      'Curated responsive hero presentation across desktop and mobile.',
      'Multi-route architecture for Collections, Films, About and Enquiry.',
      'Collection gallery views and lightbox media inspection.',
      'Film screening interface and enquiry workflow in development.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion'],
    status: 'In Progress',
    statusNote: 'Currently under active development — preview build in progress.',
    statusTone: 'in-progress',
    images: [
      {
        src: '/projects/oxygenfilms.png',
        alt: 'OxygenFilms wedding photography hero and navigation under development',
        caption: 'Preview Homepage Hero',
        orientation: 'landscape',
      },
    ],
    links: [
      {
        label: 'Preview Build',
        url: 'https://oxygen-films.vercel.app/',
        variant: 'secondary',
      },
    ],
    featuredLayout: 'standard',
  },
  {
    id: 'mourning-estate',
    number: '05',
    name: 'Mourning Estate',
    category: 'Unreal Engine Game Prototype',
    description:
      'An archived first-person Unreal Engine experiment focused on atmospheric outdoor environments, terrain fog and a custom in-game pause menu.',
    details: [
      'First-person outdoor environment exploration in Unreal Engine.',
      'Atmospheric fog, foliage and misty shoreline level design.',
      'Custom in-game Pause Menu UI (Resume, Settings, Controls, Quit).',
      'Movement, lighting and stamina systems prototyped in C++.',
    ],
    technologies: ['Unreal Engine', 'C++', 'Visual Studio'],
    status: 'Archived Prototype',
    statusNote: 'Archived experiment — original Unreal Engine files and playable build are no longer available.',
    statusTone: 'archived',
    images: [
      {
        src: '/projects/mourning-estate-lake.webp',
        alt: 'Mourning Estate Unreal Engine exterior environment overlooking misty lake and chapel roof',
        caption: 'Environment Exploration',
        orientation: 'landscape',
      },
      {
        src: '/projects/mourning-estate-pause.webp',
        alt: 'Mourning Estate in-game Pause Menu showing Resume, Settings, Controls and Quit',
        caption: 'Pause Menu UI',
        orientation: 'landscape',
      },
      {
        src: '/projects/mourning-estate-forest.webp',
        alt: 'Mourning Estate first-person view along misty forest trail',
        caption: 'Forest Trail Study',
        orientation: 'landscape',
      },
    ],
    links: [],
    featuredLayout: 'standard',
  },
];
