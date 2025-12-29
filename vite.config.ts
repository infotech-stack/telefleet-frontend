import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      open: true,       // Opens analysis page after build
      gzipSize: true,   // Show gzip sizes
      brotliSize: true, // Show brotli sizes
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    watch: {
      usePolling: false,
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          charts: ['recharts'],
          router: ['react-router-dom'],
          bootstrap: ['bootstrap', 'react-bootstrap'],
          utils: ['axios', 'xlsx', 'file-saver'],
          icons: ['react-icons'],
        },
      },
    },
  },
});
