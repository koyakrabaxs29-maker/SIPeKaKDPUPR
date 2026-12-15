/**
 * Konfigurasi Vite Frontend SIPeKaK DPUPR Kabupaten Karimun
 * Developer ID / Signature: Oultra29
 */
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 1000,
    sourcemap: false,
    rollupOptions: {
      output: {
        // [Oultra29] manualChunks tunggal untuk memisahkan dependensi vendor utama
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('pdfjs-dist')) return 'vendor-pdfjs';
          if (id.includes('node_modules/vue') || id.includes('node_modules/vue-router')) return 'vendor-vue';
          return 'vendor-common';
        }
      }
    }
  }
});
