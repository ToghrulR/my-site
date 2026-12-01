import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// The Capacitor build swaps in the mobile entry and lets the app draw under the status bar (safe areas handled in CSS).
const mobileEntry = (): Plugin => ({
  name: 'finsoft-mobile-entry',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html
      .replace('/src/main.tsx', '/src/mobile/main.tsx')
      .replace('width=device-width, initial-scale=1.0', 'width=device-width, initial-scale=1.0, viewport-fit=cover')
      .replace('<html lang="en">', '<html lang="az">'),
  },
})

export default defineConfig(({ mode }) => {
  const mobile = mode === 'mobile'
  return {
    plugins: mobile ? [react(), mobileEntry()] : [react()],
    // Native builds load assets from the app bundle root, so they need relative paths and a separate output folder.
    base: mobile ? './' : '/my-site/',
    build: mobile ? { outDir: 'dist-mobile' } : undefined,
  }
})
