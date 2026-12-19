import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __WHEEL_OPTIONAL_IMAGES__: JSON.stringify({
      sundarPortrait: fs.existsSync(path.resolve(__dirname, 'public/images/sundar-linkedin-pfp.webp')),
      mahoragaFace: fs.existsSync(path.resolve(__dirname, 'public/images/mahoraga-face.webp')),
    }),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'gsap-vendor': ['gsap', '@gsap/react'],
          'email-vendor': ['@emailjs/browser'],
          'lucide-vendor': ['lucide-react'],
          'three-vendor': ['three'],
          'r3f-vendor': ['@react-three/fiber'],
        },
      },
    },
  },
})
