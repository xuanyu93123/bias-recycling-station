import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build } from 'vite'
import { pagesMediaPath } from '../src/config/storyVideoFiles.js'

const root = resolve(import.meta.dirname, '..')
const outDir = resolve(root, 'dist/pages')

Object.assign(process.env, {
  APP_BASE_PATH: '/',
  VITE_USE_PAGES_R2: 'true',
  VITE_ENABLE_MEDIA_CHECK: 'false',
  VITE_ENABLE_COMPONENT_PREVIEW: 'false',
  VITE_TEST_VIDEO_URL: '',
})

await build({ root, build: { outDir, emptyOutDir: true } })
await build({
  root,
  configFile: false,
  publicDir: false,
  build: {
    outDir,
    emptyOutDir: false,
    lib: {
      entry: resolve(root, 'cloudflare/worker.js'),
      formats: ['es'],
      fileName: () => '_worker.js',
    },
  },
})

const routes = { version: 1, include: [pagesMediaPath + '*'], exclude: [] }
await writeFile(resolve(outDir, '_routes.json'), JSON.stringify(routes, null, 2) + '\n')
