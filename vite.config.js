import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = env.BACKEND_PROXY_TARGET || 'http://localhost:8000'
  const paymentTarget = env.PAYMENT_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: backendTarget, changeOrigin: true },
        // payment-manager sends no CORS headers, so the browser must reach it through the same origin.
        '/pm': {
          target: paymentTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/pm/, ''),
        },
      },
    },
  }
})
