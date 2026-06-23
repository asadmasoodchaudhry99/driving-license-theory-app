import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // App is built to load /driving_theory_questions.json from the public folder.
  // base is relative so it works when deployed to a subpath (e.g. GitHub Pages).
  base: './',
})
