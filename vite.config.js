import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import blog from './blog-plugin.js'
import prerender from './prerender.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), blog(), prerender()],
})
