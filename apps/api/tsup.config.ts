import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    server: 'src/server.ts',
    'scripts/seed': 'src/scripts/seed.ts',
    'scripts/create-admin': 'src/scripts/create-admin.ts',
    'scripts/ensure-indexes': 'src/scripts/ensure-indexes.ts',
    'scripts/reindex-knowledge': 'src/scripts/reindex-knowledge.ts',
  },
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  splitting: true,
  // The workspace package ships TypeScript source, so bundle it into the API build.
  noExternal: ['@settlement/shared'],
});
