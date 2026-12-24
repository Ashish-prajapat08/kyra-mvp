import { defineConfig, loadEnv, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { assistant } from './server/assistant.ts'
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['OPENAI_API_KEY', 'KYRA_GUIDE_MODEL'])
  const setup = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use(
      '/api/assistant',
      assistant({ key: env.OPENAI_API_KEY, model: env.KYRA_GUIDE_MODEL }),
    )
  }
  return {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: 'three-core', test: /three[\\/]build[\\/]three.core/ }] },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      { name: 'kyra-guide', configureServer: setup, configurePreviewServer: setup },
    ],
  }
})
