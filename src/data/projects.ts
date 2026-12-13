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
  status: string;
  statusNote?: string;
  statusTone: 'live' | 'prototype' | 'development' | 'experimental' | 'studio';
  images: ProjectImage[];
  links: ProjectLink[];
  accent: 'lavender' | 'gold' | 'emerald' | 'slate';
  featuredLayout?: 'wide' | 'standard';
  pendingAssetNote?: string;
}

export const projects: Project[] = [
  {
    id: 'raakky-chicken',
    number: '01',
    name: 'Raakky Chicken',
    category: 'E-commerce / Online Ordering',
    description:
      'An online chicken ordering experience designed to simplify product discovery, selection and checkout for local customers.',
    details: [
      'Customer-facing online ordering application.',
      'Product categories and selectable weight options.',
      'Mobile-first shopping experience.',
      'Authentication integration.',
      'UPI payment workflow exploration.',
      'Delivery-location-based ordering requirements.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Firebase', 'Cloudflare Pages'],
    status: 'Customer Application Deployed',
    statusNote: 'Owner-side application is a separate development phase.',
    statusTone: 'live',
    images: [
      {
        src: '/projects/raakky-app.png',
        alt: 'Raakky Chicken online ordering app showing categories and weight selection',
        caption: 'Customer Ordering App',
        orientation: 'landscape',
      },
      {
        src: '/projects/raakky-product.png',
        alt: 'Raakky Chicken product detail view with package size and cutting preferences',
        caption: 'Weight & Cut Selection',
        orientation: 'landscape',
      },
      {
        src: '/projects/raakky-tracking.png',
        alt: 'Raakky Chicken live order tracking view',
        caption: 'Order Status Tracking',
        orientation: 'landscape',
      },
      {
        src: '/projects/rockey-chicken.jpg',
        alt: 'The Raakky Chicken storefront in Press Colony, Coimbatore',
        caption: 'Press Colony Counter',
        orientation: 'landscape',
      },
    ],
    links: [
      {
        label: 'Live Application',
        url: 'https://raakky-app-b.pages.dev/',
        variant: 'primary',
      },
      {
        label: 'Business Website',
        url: 'https://raakky-chicken-website.vercel.app/',
        variant: 'secondary',
      },
    ],
    accent: 'gold',
    featuredLayout: 'wide',
  },
  {
    id: 'sd-pos',
    number: '02',
    name: 'SD POS / Murugan Stores',
    category: 'Retail Technology / Point of Sale',
    description:
      'A retail billing and inventory management system designed to streamline everyday operations for a provision store.',
    details: [
      'Billing workstation.',
      'Product catalogue management.',
      'Tamil and English product naming.',
      'Product search and autocomplete.',
      'Invoice generation and printing.',
      'Multiple product pricing support.',
      'Structured database migration planning.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'jsPDF', 'Supabase (Migration Planning)'],
    status: 'Frontend Prototype',
    statusNote: 'Ongoing development; planned backend migration is not yet live.',
    statusTone: 'prototype',
    images: [
      {
        src: '/projects/sd-pos.png',
        alt: 'SD POS v2.0 retail interface designed for Sri Murugan Store',
        caption: 'SD POS v2.0 Store Portal',
        orientation: 'landscape',
      },
    ],
    links: [],
    accent: 'lavender',
    featuredLayout: 'standard',
  },
  {
    id: 'beegram',
    number: '03',
    name: 'Beegram',
    category: 'Progressive Web Application',
    description:
      'A private social and messaging application concept built around meaningful interactions and a mobile-first experience.',
    details: [
      'Messaging interface.',
      'Moments and media experiences.',
      'Interactive navigation.',
      'Personalised application sections.',
      'Authentication integration.',
      'Progressive Web App architecture.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Supabase'],
    status: 'Development Project',
    statusNote: 'Private application architecture with PWA support.',
    statusTone: 'development',
    images: [
      {
        src: '/projects/beegram-home.png',
        alt: 'Beegram mobile home screen and Memory Garden section',
        caption: 'Home & Memory Garden',
        orientation: 'portrait',
      },
      {
        src: '/projects/beegram-games.png',
        alt: 'Beegram interactive mini-games hub',
        caption: 'Games Navigation',
        orientation: 'portrait',
      },
      {
        src: '/projects/beegram-login.png',
        alt: 'Beegram private authentication view',
        caption: 'Private Authentication',
        orientation: 'portrait',
      },
    ],
    links: [],
    accent: 'lavender',
    featuredLayout: 'standard',
  },
  {
    id: 'mourning-estate',
    number: '04',
    name: 'Mourning Estate / Aftermath',
    category: 'Game Development / Interactive Experiences',
    description:
      'A dark narrative-driven game development experiment exploring atmospheric environments, interactive systems and environmental storytelling.',
    details: [
      'Unreal Engine experimentation.',
      'First-person movement systems.',
      'Flashlight mechanics.',
      'Stamina system.',
      'Audio implementation.',
      'Environmental and level design.',
      'Narrative development.',
    ],
    technologies: ['Unreal Engine', 'C++', 'Visual Studio'],
    status: 'Prototype & Experimental Development',
    statusNote: 'Unreal Engine gameplay screenshots pending capture.',
    statusTone: 'experimental',
    images: [],
    links: [],
    accent: 'slate',
    featuredLayout: 'standard',
    pendingAssetNote: 'Unreal Engine gameplay captures pending upload.',
  },
  {
    id: 'sd-web-studio',
    number: '05',
    name: 'SD Web Studio',
    category: 'Web Development / Digital Studio',
    description:
      'My own digital studio and an ongoing experiment in building useful, accessible and visually refined digital experiences.',
    details: [
      'Brand identity and editorial dark design system.',
      'Responsive portfolio and studio capability showcase.',
      'Interactive 3D storytelling experience (/the-wheel).',
      'Lead enquiry workflows via EmailJS and WhatsApp.',
      'Performance optimisation and SEO implementation.',
    ],
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'GSAP', 'Three.js'],
    status: 'Live Studio Website',
    statusTone: 'studio',
    images: [
      {
        src: '/projects/sd-webstudio.png',
        alt: 'SD Web Studio live homepage preview',
        caption: 'Studio Platform',
        orientation: 'landscape',
      },
    ],
    links: [
      {
        label: 'Visit Studio',
        url: 'https://sd-webstudio.vercel.app/',
        variant: 'primary',
      },
    ],
    accent: 'gold',
    featuredLayout: 'standard',
  },
];
