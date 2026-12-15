import { bindings, defineConfig, exports } from 'cf/config';

/**
 * Yayın ayarları (`npm run yayinla`). Yereldeki `wrangler dev` bunu değil wrangler.jsonc'yi
 * okur; burada değişen bağlama ya da yol orada da değişmeli.
 */
export default defineConfig({
  worker: {
    name: 'sans-sinavi',
    entrypoint: './worker/index.ts',
    compatibilityDate: '2026-12-01',
    workersDev: true,
    previewUrls: false,
    assets: { runWorkerFirst: ['/ws', '/notlar'] },
    exports: { Room: exports.durableObject({ storage: 'sqlite' }) },
    env: {
      ASSETS: bindings.assets(),
      ROOM: bindings.durableObject({ worker: 'sans-sinavi', exportName: 'Room' }),
      PRESENTER_KEY: bindings.secret(),
    },
  },
});
