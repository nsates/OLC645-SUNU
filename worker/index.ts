import type { Room } from './room';
export { Room } from './room';

export interface Env {
  ASSETS: Fetcher;
  ROOM: DurableObjectNamespace<Room>;
  /** `wrangler secret put PRESENTER_KEY`. Tanımlı değilse kimse sunucu olamaz. */
  PRESENTER_KEY?: string;
  /** Yerel ağda prova için telefonların açacağı adres. Yayında boş kalır. */
  JOIN_URL?: string;
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('WebSocket bağlantısı bekleniyor.', { status: 426 });
      }
      return env.ROOM.get(env.ROOM.idFromName('sinif')).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
