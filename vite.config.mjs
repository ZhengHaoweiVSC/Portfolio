import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  build: {
    outDir: '../dist/client',
    emptyOutDir: true,
    assetsDir: 'compiled',
    copyPublicDir: false,
  },
  server: { host: '127.0.0.1' },
  plugins: [react()],
})
