import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['three'],
  },
  build: {
    chunkSizeWarningLimit: 1300,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules/zustand/')
          ) {
            return 'vendor-react';
          }
          if (
            id.includes('/src/constants/moleculeRecipes') ||
            id.includes('/src/constants/particles') ||
            id.includes('/src/recipes.js') ||
            id.includes('/src/constants/matter/')
          ) {
            return 'data-matter-catalog';
          }
          if (id.includes('/src/particle-lab/components/icons/')) {
            return 'ui-particle-icons';
          }
        },
      },
    },
  },
  server: { port: 5173 },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    testTimeout: 15000,
  },
});
