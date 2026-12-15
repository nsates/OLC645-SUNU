import { CORRECTIONS } from '../content/corrections';
import { NOTES } from '../content/notes';
import type { Script } from './protocol';

/**
 * Yayındaki sayfanın betiğini herkes okuyabilir; bu yüzden notlar oraya hiç girmez.
 * Diskten açılan kopyanın soracağı bir sunucu yoktur, orada içine gömülür.
 */
const BUNDLED: Script | null = import.meta.env.MODE === 'cevrimdisi' ? { notes: NOTES, corrections: CORRECTIONS } : null;

const RETRY_MS = 2000;

/** null: anahtar yok ya da geçersiz. Ağ yoksa gelene kadar dener. */
export async function loadScript(presenterKey: string | null): Promise<Script | null> {
  if (BUNDLED) return BUNDLED;
  if (!presenterKey) return null;
  for (;;) {
    try {
      const reply = await fetch('/notlar', { headers: { authorization: `Bearer ${presenterKey}` } });
      if (reply.ok) return (await reply.json()) as Script;
      if (reply.status === 403) return null;
    } catch {
      // Bağlantı yok; birazdan yeniden dene.
    }
    await new Promise((done) => setTimeout(done, RETRY_MS));
  }
}
