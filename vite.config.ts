import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0', // เปิดรับทุก IP
    port: 5173,
    strictPort: true,
    cors: true, // อนุญาตให้โหลดข้าม Origin ได้
  }
})
