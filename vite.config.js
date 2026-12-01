import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/auth': 'http://localhost:8081',
      '/api/usuarios': 'http://localhost:8081',
      '/api/especialidades': 'http://localhost:8082',
      '/api/profesionales': 'http://localhost:8082',
      '/api/citas': 'http://localhost:8082',
    },
  },
})
