import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: 'ws', host, port: 1421 } : undefined,
    watch: { ignored: ['**/src-tauri/**'] }
  },
  build: {
    target: process.env.TAURI_ENV_PLATFORM === 'windows' ? 'chrome105' : 'safari13',
    minify: !process.env.TAURI_ENV_DEBUG,
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
    rollupOptions: { output: { manualChunks(id) {
      if (!id.includes('node_modules')) return;
      if (id.includes('recharts') || id.includes('d3-')) return 'charts';
      if (id.includes('@mui') || id.includes('@emotion')) return 'ui';
      if (id.includes('framer-motion') || id.includes('/motion')) return 'motion';
      return 'vendor';
    } } }
  },
});
