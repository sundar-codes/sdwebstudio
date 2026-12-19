import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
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
