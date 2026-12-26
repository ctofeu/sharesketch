import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/fflate/')
          ) {
            return 'vendor';
          }
          if (id.includes('/src/domain/rulesets/') || id.includes('\\src\\domain\\rulesets\\')) {
            return 'rulesets';
          }
          if (id.includes('/src/i18n/locales/') || id.includes('\\src\\i18n\\locales\\')) {
            return 'i18n';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
