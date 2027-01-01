import { defineConfig } from 'vitest/config';

// GVFT-71: Real database tests remain disabled until the
// isolated PostgreSQL environment and safety guards are verified.

export default defineConfig(() => {
  throw new Error(
    'Database-dependent tests are disabled until GVFT-71 isolation is verified.',
  );
});
