import { defineConfig } from 'vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import paths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [
    paths(),
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({ srcDirectory: 'src' }),
    viteReact(),
  ],
  environments: {
    client: {
      build: {
        rollupOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('/src/data/catalog')) return 'engine-index'
              if (id.includes('/src/data/english')) return 'copy-en'
              if (id.includes('/src/data/chinese')) return 'copy-zh'
              if (id.includes('/src/data/taiwan')) return 'copy-tw'
              if (id.includes('/src/data/media-manifest')) return 'media-map'
              if (id.includes('/src/lib/i18n/en.ts')) return 'dict-en'
              if (id.includes('/src/data/collections')) return 'collections'
            },
          },
        },
      },
    },
  },
})
