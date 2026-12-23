import { defineConfig } from 'vitest/config';

// tsconfig keeps JSX for Next to compile, so tests have to transform it here
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic' } },
});
