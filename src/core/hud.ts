import type { LiveHub } from '../live/hub';
import type { Director } from './director';

const SHORTCUTS: [string, string][] = [
  ['→ / Boşluk', 'İleri'],
  ['←', 'Geri al'],
  ['Shift + → / ←', 'Sahneyi atla'],
  ['N', 'Notlar penceresi, yalnızca sana görünür'],
  ['G', 'Sahne haritası'],
  ['S', 'Simülasyona geç ya da dön'],
  ['E', '5 simüle öğrenci ekle'],
  ['R', 'Sınıfı sıfırla'],
  ['B', 'Perdeyi indir ya da kaldır'],
  ['F', 'Tam ekran'],
  ['H', 'Bu liste'],
  ['Fare', 'Sürükle: çevir. Tekerlek: yaklaş. Çift tık: ilk bakışa dön.'],
];

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

/** Sahnelerin dışında kalan her şey: ilerleme işaretleri, bağlantı durumu, pencereler. */
export class Hud {
  private toastTimer = 0;

  constructor(
    private readonly director: Director,
    private readonly live: LiveHub,
  ) {
    $('help').innerHTML = `<h2>Kısayollar</h2><dl>${SHORTCUTS.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
    $('reset').innerHTML = `<h2>Sınıf sıfırlansın mı?</h2>
      <p>Katılanlar ve bütün cevaplar silinir. Bağlı telefonlar yeniden başlar.</p>
      <form method="dialog"><button value="evet">Sıfırla</button><button value="hayir" autofocus>Vazgeç</button></form>`;
    const reset = $<HTMLDialogElement>('reset');
    reset.addEventListener('close', () => {
      if (reset.returnValue === 'evet') {
        live.reset();
        this.toast('Sınıf sıfırlandı');
      }
      reset.returnValue = '';
    });
    for (const id of ['track', 'map']) $(id).addEventListener('click', this.jump);
    // Pencerenin dışına tıklamak kapatır.
    for (const id of ['map', 'help']) {
      const d = $<HTMLDialogElement>(id);
      d.addEventListener('click', (e) => e.target === d && d.close());
    }
    director.onChange(() => this.draw());
    live.onChange(() => this.drawStatus());
    this.drawStatus();
  }

  toggleMap(): void {
    this.toggle('map');
  }

  toggleHelp(): void {
    this.toggle('help');
  }

  askReset(): void {
    $<HTMLDialogElement>('reset').showModal();
  }

  /** Ok tuşları sıfırlama penceresinin düğmeleri arasında gezdirir. Uçta durur, başa sarmaz. */
  moveReset(step: 1 | -1): void {
    const buttons = [...$('reset').querySelectorAll('button')];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    // Odak pencerenin boş yerindeyse güvenli seçenekten, Vazgeç'ten başlar.
    const to = at < 0 ? buttons.length - 1 : at + step;
    buttons[to]?.focus();
  }

  toggleCurtain(): void {
    $('curtain').classList.toggle('on');
  }

  toast(text: string): void {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => el.classList.remove('on'), 2200);
  }

  private toggle(id: string): void {
    const d = $<HTMLDialogElement>(id);
    if (d.open) d.close();
    else d.showModal();
  }

  private jump = (e: Event): void => {
    const button = (e.target as Element).closest<HTMLButtonElement>('button[data-no]');
    if (!button) return;
    $<HTMLDialogElement>('map').close();
    button.blur(); // boşluk tuşu düğmeyi değil sunumu ilerletsin
    void this.director.go(this.director.scenes.findIndex((s) => s.no === Number(button.dataset.no)));
  };

  private draw(): void {
    const { scenes, scene } = this.director;
    const button = (p: (typeof scenes)[number], body: string): string =>
      `<button data-no="${p.no}" ${p.no === scene.no ? 'aria-current="step"' : ''}
        title="${p.no}. ${p.title}" aria-label="${p.no}. ${p.title}">${body}</button>`;
    $('track').innerHTML = scenes.map((p) => button(p, '<i></i>')).join('');
    $('map').innerHTML = `<h2>Sahneler</h2><ol>${scenes.map(
      (p) => `<li>${button(p, `<b>${p.no}</b><span>${p.title}</span>`)}</li>`,
    ).join('')}</ol>`;
  }

  private drawStatus(): void {
    const { people, status } = this.live;
    const added = people.filter((p) => p.simulated).length;
    const text: Record<typeof status, string> = {
      connecting: 'Odaya bağlanıyor…',
      online: added ? `${people.length - added} telefon + ${added} simüle` : `${people.length} telefon`,
      offline: 'Bağlantı koptu, yeniden deneniyor. S: simülasyon',
      denied: 'Sunucu anahtarı geçersiz. S: simülasyon',
      simulated: `Simülasyon, ${people.length} öğrenci`,
    };
    $('status').textContent = text[status];
    $('status').dataset.status = status;
  }
}
