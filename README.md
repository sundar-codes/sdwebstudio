# SD Web Studio

A modern web design and development studio focused on building clean, purposeful, and responsive digital experiences.

🌐 **Live Website:** https://sd-webstudio.vercel.app/

### Routes & Experience
- **`/`** — Studio homepage: hero positioning, core services, responsive selected work grid with project detail views, three-step process, EmailJS/WhatsApp enquiry intake, and footer.
- **`/the-wheel`** — *The Wheel — An Evolution in Progress*: six-chapter interactive 3D storytelling experience powered by Three.js, GSAP, chapter-specific color palettes, and Web Audio API mechanical lock feedback.
- **`*`** — Custom animated 404 fallback.

### Tech Stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · GSAP · Three.js · React Router v7 · Lucide React · EmailJS

### Optional 3D Model Replacement
The `/the-wheel` experience includes a clean GLB/GLTF integration point at `/public/models/wheel.glb`. When a custom `.glb` asset is placed at `public/models/wheel.glb`, `GoldenWheelCanvas.tsx` automatically loads and centers it instead of the procedural 3D WebGL wheel.

### Scripts
- `npm run dev` — Start local development server
- `npm run build` — Run TypeScript type-check (`tsc`) and Vite production build
- `npm run preview` — Preview production build locally
