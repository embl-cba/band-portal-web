import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base './': the built files work under any path (/ or the test path /new/)
export default defineConfig({
  plugins: [vue()],
  base: './',
  build: { outDir: 'dist', assetsDir: 'assets', sourcemap: false }
})
