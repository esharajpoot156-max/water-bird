// Vite configuration for the Water Bird website
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  // Vercel serves the site from the domain root.
  // Other hosting (Hostinger) serves it from the /water-bird/ folder.
  base: process.env.VERCEL ? '/' : '/water-bird/',

  // Local testing only: sends form requests to the PHP server
  server: {
    proxy: {
      '/water-bird/contact.php': {
        target: 'http://localhost:8000',
        rewrite: () => '/contact.php',
      },
    },
  },
})