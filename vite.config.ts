import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { groqProxy } from './server/proxy'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // load .env (incl. unprefixed GROQ_API_KEY) for the server-side proxy only.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), groqProxy(env)],
  }
})
