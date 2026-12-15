import type { Correction } from '../content/corrections';
import { plannedSeconds, type SceneNote } from '../content/notes';
import { POLLS, type Poll } from '../content/polls';
import type { LiveHub } from '../live/hub';
import type { Script } from '../live/protocol';
import css from '../styles/notlar.css?inline';
import type { Director } from './director';

const WINDOW = 'sans-sinavi-notlar';
const OPEN = 'notlar-acik';
const CLOCK = 'notlar-sure';

/** Bu tuşlar notlar penceresindeyken de sunumu yönetir. */
const FORWARDED = new Set(['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', ' ', 'b', '.']);

interface Clock {
  /** Duraklatılana kadar biriken süre, ms */
  spent: number;
  /** Çalışıyorsa son başlangıç anı */
  since: number | null;
}

/**
 * Sunucunun ayrı penceresi: notlar, süre, oyların gidişi, olası sorular, düzeltmeler.
 * İçeriğini sunum sayfası yazar; kendi adresi yoktur. Böylece diskten açılan çevrimdışı
 * kopyada da çalışır ve projeksiyondaki pencerede bu bilgilerin izi olmaz.
 */
export class NotesWindow {
  private popup: Window | null = null;
  private clock: Clock = loadClock();
  private all = false;
  /** Yayında sunucudan, pencere açıldıktan sonra da gelebilir. */
  private script: Script | null = null;

  constructor(
    private readonly director: Director,
    private readonly live: LiveHub,
    script: Promise<Script | null>,
  ) {
    void script.then((s) => {
      this.script = s;
      this.render();
    });
    director.onChange(() => {
      // Süre, kapaktan ilk çıkışta kendiliğinden başlar.
      if (this.clock.since === null && this.clock.spent === 0 && (director.index > 0 || director.step > 0)) this.run(true);
      this.render();
    });
    live.onChange(() => this.renderLive());
    setInterval(() => this.tick(), 500);
    // Sunum sayfası yenilendiyse açık kalan pencereye yeniden bağlan. İlk sahne henüz
    // kurulmamıştır; içerik, yönetmenin ilk bildirimiyle gelir.
    if (sessionStorage.getItem(OPEN)) this.reattach(window.open('', WINDOW));
  }

  /** false: tarayıcı pencereyi engelledi. */
  toggle(): boolean {
    if (this.popup && !this.popup.closed) {
      this.popup.close();
      this.detach();
      return true;
    }
    return this.attach(window.open('', WINDOW, 'popup,width=900,height=820'));
  }

  /**
   * Diskten açılan sayfa her yenilenişte ayrı bir kaynak sayılır; eski pencereye yazamaz,
   * yalnızca kapatabilir. O zaman N ile yeniden açılır, süre kaldığı yerden sürer.
   */
  private reattach(popup: Window | null): void {
    try {
      void popup?.document;
    } catch {
      popup?.close();
      return this.detach();
    }
    this.attach(popup);
  }

  private attach(popup: Window | null): boolean {
    if (!popup) {
      this.detach();
      return false;
    }
    this.popup = popup;
    sessionStorage.setItem(OPEN, '1');
    const d = popup.document;
    d.documentElement.lang = 'tr';
    d.title = 'Şans Sınavı, notlar';
    d.head.innerHTML = `<meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Şans Sınavı, notlar</title><style>${css}</style>`;
    d.body.innerHTML = `
      <header>
        <p class="clock" data-clock>00:00</p>
        <div class="pace"><p data-pace></p><progress max="1" value="0" aria-label="Planlanan sürenin ne kadarı geçti"></progress></div>
        <div class="buttons"><button data-do="run"></button><button data-do="zero">Süreyi sıfırla</button></div>
      </header>
      <main></main>
      <footer>
        <button data-do="prev">← Geri</button>
        <p data-live role="status"></p>
        <button data-do="next">İleri →</button>
      </footer>`;
    d.onclick = (e) => this.act((e.target as Element).closest<HTMLElement>('[data-do]')?.dataset.do);
    d.onkeydown = (e) => {
      if (!FORWARDED.has(e.key) || (e.key === ' ' && (e.target as Element).closest('button, summary'))) return;
      e.preventDefault();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, shiftKey: e.shiftKey }));
    };
    this.render();
    return true;
  }

  private detach(): void {
    this.popup = null;
    sessionStorage.removeItem(OPEN);
  }

  private act(what: string | undefined): void {
    if (what === 'next') this.director.next();
    else if (what === 'prev') this.director.prev();
    else if (what === 'run') this.run(this.clock.since === null);
    else if (what === 'zero') {
      this.clock = { spent: 0, since: null };
      saveClock(this.clock);
      this.tick();
    } else if (what === 'all') {
      this.all = !this.all;
      this.render();
    }
  }

  /* ---------- Süre ---------- */

  private run(on: boolean): void {
    const now = Date.now();
    this.clock = on
      ? { spent: this.clock.spent, since: now }
      : { spent: this.clock.spent + (this.clock.since === null ? 0 : now - this.clock.since), since: null };
    saveClock(this.clock);
    this.tick();
  }

  private tick(): void {
    if (!this.popup) return;
    if (this.popup.closed) return this.detach();
    if (!this.director.current) return;
    const { spent, since } = this.clock;
    const seconds = Math.floor((spent + (since === null ? 0 : Date.now() - since)) / 1000);
    const d = this.popup.document;
    const set = (selector: string, text: string): void => {
      const el = d.querySelector(selector);
      if (el && el.textContent !== text) el.textContent = text;
    };
    set('[data-clock]', minutes(seconds));
    set('[data-do="run"]', since !== null ? 'Duraklat' : spent > 0 ? 'Sürdür' : 'Başlat');

    if (!this.script) return;
    const { no } = this.director.scene;
    const planned = plannedSeconds(this.script.notes, no, this.director.step);
    const total = plannedSeconds(this.script.notes, Infinity, 0);
    const late = seconds - planned;
    const pace = d.querySelector<HTMLElement>('[data-pace]');
    if (pace) {
      const state = seconds === 0 ? 'idle' : late > 60 ? 'late' : 'fine';
      pace.dataset.state = state;
      const gap = `${minutes(Math.abs(late))} ${late > 0 ? 'geridesin' : 'öndesin'}`;
      pace.textContent =
        state === 'idle' ? `Planlanan toplam süre ${minutes(total)}` : `Planda ${minutes(planned)}. ${Math.abs(late) <= 30 ? 'Tam zamanında.' : `${gap}.`}`;
    }
    const bar = d.querySelector('progress');
    if (bar) bar.value = Math.min(1, seconds / total);
  }

  /* ---------- İçerik ---------- */

  private render(): void {
    const main = this.popup && !this.popup.closed ? this.popup.document.querySelector('main') : null;
    const { director } = this;
    if (!main || !director.current) return;
    if (!this.script) {
      main.innerHTML = '<p>Notlar yükleniyor…</p>';
      this.renderLive();
      return this.tick();
    }
    const { no, title, steps } = director.scene;
    const note = this.script.notes[no]!;
    const step = note.steps[director.step]!;
    const open = new Set([...main.querySelectorAll('details[open]')].map((d) => d.querySelector('summary')!.textContent));
    main.innerHTML = `
      <section class="now">
        <p class="where">${no}. ${title}, ${director.step + 1}/${steps}</p>
        <ul>${step.say.map((s) => `<li>${s}</li>`).join('')}</ul>
        ${step.act ? `<p class="act">${step.act}</p>` : ''}
        <p class="after">${this.upNext(note)}</p>
        ${note.ifLate ? `<p class="late">Süre azsa: ${note.ifLate}</p>` : ''}
      </section>
      <section class="more">
        <div class="bar"><h2>${this.all ? 'Bütün olası sorular' : 'Bu sahnede sorulabilir'}</h2><button data-do="all">${this.all ? 'Yalnızca bu sahne' : 'Hepsi'}</button></div>
        ${this.questions(this.script, no)}
        ${this.corrections(this.script, no)}
      </section>`;
    main.querySelectorAll('details').forEach((d) => (d.open = open.has(d.querySelector('summary')!.textContent)));
    this.renderLive();
    this.tick();
  }

  private upNext(note: SceneNote): string {
    const { director } = this;
    const following = note.steps[director.step + 1];
    if (following) return `Sırada: ${following.say[0]}`;
    const scene = director.scenes[director.index + 1];
    return scene ? `Sıradaki sahne: ${scene.no}. ${scene.title}` : 'Son adım.';
  }

  private questions({ notes }: Script, no: number): string {
    return Object.entries(notes)
      .filter(([key]) => this.all || Number(key) === no)
      .flatMap(([, n]) => n.questions)
      .map(({ q, a }) => `<details><summary>${q}</summary><p>${a}</p></details>`)
      .join('');
  }

  private corrections({ corrections }: Script, no: number): string {
    const list = corrections.filter((c) => this.all || c.scenes.includes(no));
    if (!list.length) return '';
    const item = (c: Correction): string =>
      `<details><summary>${c.where}</summary><p><b>Kitapta:</b> ${c.book}</p><p><b>Doğrusu:</b> ${c.right}</p><p>${c.why}</p></details>`;
    return `<h2>Kitaptaki düzeltmeler</h2>${list.map(item).join('')}`;
  }

  /** Katılım ve oyların gidişi. Sınıf ara sonucu görmez, sunucu ne zaman kapatacağını görür. */
  private renderLive(): void {
    const el = this.popup && !this.popup.closed ? this.popup.document.querySelector('[data-live]') : null;
    if (!el || !this.director.current) return;
    const { people } = this.live;
    const activity = this.director.scene.activity?.(this.director.step);
    let text = `${people.length} kişi bağlı`;
    if (activity?.kind === 'test') text = `${people.length} katıldı, ${people.filter((p) => p.done).length} teslim etti`;
    if (activity?.kind === 'poll') {
      const poll: Poll = POLLS[activity.id];
      const die = poll.kind === 'die';
      const votes = people.flatMap((p) => (die ? (p.rolls ?? []) : p.vote === undefined ? [] : [p.vote]));
      const names = die ? ['1', '2', '3', '4', '5', '6'] : poll.options.map((_, i) => 'ABCD'[i]!);
      const total = die ? `${people.filter((p) => p.rolls?.length).length}/${people.length} kişi ${votes.length} zar attı` : `${votes.length}/${people.length} oy`;
      text = `${total}. ${names.map((n, i) => `${n}: ${votes.filter((v) => v === i).length}`).join('  ')}`;
    }
    el.textContent = text;
  }
}

const minutes = (s: number): string => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function loadClock(): Clock {
  try {
    const c = JSON.parse(sessionStorage.getItem(CLOCK) ?? '') as Clock;
    if (typeof c.spent === 'number') return c;
  } catch {
    // İlk açılış.
  }
  return { spent: 0, since: null };
}

const saveClock = (c: Clock): void => sessionStorage.setItem(CLOCK, JSON.stringify(c));
