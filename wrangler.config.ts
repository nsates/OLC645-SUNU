import { defineWranglerConfig } from 'wrangler/experimental-config';

/** `cf deploy` yayınlanacak dosyaları buradan bulur; önce `npm run build` çalışmalı. */
export default defineWranglerConfig({ assetsDirectory: './dist' });
