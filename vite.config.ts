import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' — относительные пути, поэтому одна и та же сборка работает
// и на GitHub Pages (в подпапке репозитория), и на Vercel (в корне).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1000 },
})
