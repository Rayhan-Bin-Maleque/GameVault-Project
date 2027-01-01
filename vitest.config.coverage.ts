import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],

  test: {
    globals: true,
    root: './',

    include: ['src/**/*.spec.ts', 'test/http/**/*.http-spec.ts'],

    coverage: {
      provider: 'v8',

      include: ['src/**/*.ts'],

      exclude: [
        'src/**/*.spec.ts',
        'src/**/*.d.ts',
        'src/**/interfaces/**',
        'src/database/migrations/**',
      ],

      reporter: ['text', 'html', 'json-summary', 'lcov'],

      reportsDirectory: './coverage',
    },
  },
});
