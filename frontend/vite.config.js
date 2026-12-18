import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Set BACKEND_PORT if the backend runs somewhere other than 8081.
const backend = `localhost:${process.env.BACKEND_PORT ?? 8081}`

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Each backend port gets its own cache, so two dev servers can't invalidate each other's.
  cacheDir: `node_modules/.vite-${process.env.BACKEND_PORT ?? 8081}`,
  // Prepare the lazily loaded 3D libraries at startup rather than mid-visit.
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei', '@stomp/stompjs'],
  },
  server: {
    port: 5173,
    // In development, /api calls and the chat WebSocket go to the Spring Boot backend.
    proxy: {
      '/api': { target: `http://${backend}`, changeOrigin: true },
      '/ws': { target: `ws://${backend}`, ws: true },
    },
  },
  build: {
    chunkSizeWarningLimit: 1600,
  },
})
