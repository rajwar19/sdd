import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['{web,api,shared}/**/*.test.{ts,tsx}'],
    environmentMatchGlobs: [['web/**/*.test.{ts,tsx}', 'jsdom']],
    setupFiles: ['./web/src/test-setup.ts']
  }
});
