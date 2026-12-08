import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'APP_')
  const base = env.APP_BASE_PATH || '/'

  if (!/^\/(?:[^?#\\]*\/)?$/.test(base)) {
    throw new Error('APP_BASE_PATH must start and end with /, e.g. /bias-recycling-station/.')
  }

  return {
    plugins: [vue()],
    base,
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
  }
})
