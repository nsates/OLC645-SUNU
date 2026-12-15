import { CORRECTIONS } from '../src/content/corrections';
import { NOTES } from '../src/content/notes';
import type { Script } from '../src/live/protocol';
import { sameSecret, type Room } from './room';
export { Room } from './room';

export interface Env {
  ASSETS: Fetcher;
  ROOM: DurableObjectNamespace<Room>;
  /** Yayında `.env.yayin` dosyasından yüklenir. Tanımlı değilse kimse sunucu olamaz. */
  PRESENTER_KEY?: string;
  /** Yerel ağda prova için telefonların açacağı adres. Yayında boş kalır. */
  JOIN_URL?: string;
}

const SCRIPT: Script = { notes: NOTES, corrections: CORRECTIONS };

/** Sunucunun notları, yalnızca anahtarı bilene. */
async function script(request: Request, env: Env): Promise<Response> {
  const given = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!given || !env.PRESENTER_KEY || !(await sameSecret(given, env.PRESENTER_KEY))) {
    return new Response('Sunucu anahtarı gerekli.', { status: 403 });
  }
  return Response.json(SCRIPT, { headers: { 'cache-control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/notlar') return script(request, env);
    if (pathname === '/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('WebSocket bağlantısı bekleniyor.', { status: 426 });
      }
      return env.ROOM.get(env.ROOM.idFromName('sinif')).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
