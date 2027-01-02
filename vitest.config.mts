import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// tsconfig keeps JSX for Next to compile, so tests have to transform it here
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic' } },
  // Same alias as tsconfig's paths, which Vitest doesn't read
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
