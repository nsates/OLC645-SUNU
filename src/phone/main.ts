import './phone.css';
import { POLLS, type ChoicePoll, type Poll, type PollId } from '../content/polls';
import { EXAM, scoreSheet } from '../math/probability';
import type { PhoneMessage, PhoneState } from '../live/protocol';
import { Link, socketUrl } from '../live/socket';

const LETTERS = ['A', 'B', 'C', 'D'];
const STORE = 'sans-sinavi';

interface Saved {
  /** Rastgele kimlik: ekran kilidinden sonra aynı kâğıda dönmek için. Kişiyi tanıtmaz. */
  id: string;
  round: string;
  draft: (number | null)[];
  /** "Teslim et"e basıldı ama oda henüz doğrulamadı. */
  sending: boolean;
  /** Verilen ama odanın henüz doğrulamadığı oy. */
  vote: { poll: PollId; choice?: number } | null;
}

const blank = (): (number | null)[] => Array<null>(EXAM.questions).fill(null);

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) ?? '') as Saved;
    if (typeof s.id === 'string' && Array.isArray(s.draft)) return s;
  } catch {
    // İlk açılış ya da gizli sekme.
  }
  return { id: newId(), round: '', draft: blank(), sending: false, vote: null };
}

/** crypto.randomUUID yalnızca https'te vardır; yerel ağ provasında http kullanılır. */
function newId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

const saved = load();
function save(): void {
  try {
    localStorage.setItem(STORE, JSON.stringify(saved));
  } catch {
    // Depolama kapalıysa sayfa yenilenene kadar bellekte kalır.
  }
}
save();

const sheet = document.querySelector<HTMLElement>('#sheet')!;
const banner = document.querySelector<HTMLElement>('#link')!;
let state: PhoneState | null = null;
let shown = '';
let resent = false;

const say = (m: PhoneMessage): void => link.send(m);
const link = new Link(socketUrl(), {
  open: () => {
    resent = false;
    say({ t: 'hello', id: saved.id });
  },
  message: (data) => receive(data as PhoneState),
  status: (s) => (banner.hidden = s !== 'offline'),
});

function receive(next: PhoneState): void {
  if (next.t !== 'state') return;
  if (next.round !== saved.round) {
    Object.assign(saved, { round: next.round, draft: blank(), sending: false, vote: null });
    shown = '';
  }
  if (next.answers) saved.sending = false;
  state = next;
  // Bağlantı teslim sırasında koptuysa kâğıdı yeniden gönder; oda ikinciyi saymaz.
  if (saved.sending && next.activity.kind === 'test' && next.activity.open) submit();
  settleVote(next);
  save();
  render();
}

/** Oy yolda kaybolduysa yeniden gönder; oylama değiştiyse vazgeç. */
function settleVote({ activity, vote }: PhoneState): void {
  const waiting = saved.vote;
  if (!waiting) return;
  const current = activity.kind === 'poll' && activity.open && activity.id === waiting.poll;
  const arrived = waiting.choice === undefined ? vote !== null : vote === waiting.choice;
  if (!current || arrived) saved.vote = null;
  else if (!resent) {
    resent = true;
    say({ t: 'vote', ...waiting });
  }
}

function castVote(poll: PollId, choice?: number): void {
  saved.vote = choice === undefined ? { poll } : { poll, choice };
  resent = true; // bu bağlantıda gönderildi; kopup dönersek bir kez daha denenir
  save();
  say({ t: 'vote', ...saved.vote });
}

function submit(): void {
  if (saved.draft.some((a) => a === null)) return;
  saved.sending = true;
  save();
  say({ t: 'submit', answers: saved.draft as number[] });
}

/* ---------- Ekranlar ---------- */

function render(): void {
  const view = currentView();
  if (view.name === shown) return;
  shown = view.name;
  sheet.innerHTML = view.html;
  if (view.name === 'form') bindForm();
  if (view.name.startsWith('poll')) bindPoll();
  window.scrollTo(0, 0);
}

function currentView(): { name: string; html: string } {
  if (!state) return { name: 'connecting', html: message('Sınıfa bağlanıyor…') };
  const { activity, answers, key, vote } = state;

  if (activity.kind === 'poll') {
    const poll: Poll = POLLS[activity.id];
    return poll.kind === 'die'
      ? { name: `poll-${activity.id}-${vote}-${activity.open}`, html: die(poll.question, vote, activity.open) }
      : { name: `poll-${activity.id}-${activity.open}`, html: choices(poll, vote, activity.open) };
  }

  if (activity.kind === 'reveal') {
    return answers && key
      ? { name: 'result', html: result(answers, key) }
      : { name: 'missed', html: message('Zarf açıldı.', 'Bu sınava yetişemedin. Sınıfın sonuçları ekranda.') };
  }
  if (answers) {
    return {
      name: 'sealed',
      html: `<h1>Kâğıdın teslim alındı.</h1>
        <p class="lead">Puanın zarf açılana kadar gizli. Gözün ekranda olsun.</p>${paper(answers)}`,
    };
  }
  if (activity.kind === 'test') {
    return activity.open
      ? { name: 'form', html: form() }
      : { name: 'closed', html: message('Sınav kapandı.', 'Bu turu kaçırdın. Sunumun devamını ekrandan izleyebilirsin.') };
  }
  return { name: 'waiting', html: message('Sınıftasın.', 'Sınav başlayınca kâğıdın burada açılacak.') };
}

/* ---------- Oylamalar ---------- */

function choices(poll: ChoicePoll, vote: number | null, open: boolean): string {
  const chosen = open ? (saved.vote?.choice ?? vote) : vote;
  const options = poll.options.map((text, i) => {
    const right = !open && i === poll.answer;
    return `<label class="opt choice ${right ? 'right' : ''}">
      <input type="radio" name="vote" value="${i}" ${chosen === i ? 'checked' : ''} ${open ? '' : 'disabled'}/>
      <span class="bubble">${LETTERS[i]}${SCRIBBLE}</span><span>${text}</span>
      ${right ? TICK : ''}</label>`;
  });
  const note = open
    ? 'Oylama kapanana kadar değiştirebilirsin.'
    : chosen === null
      ? 'Oylama kapandı. Doğru cevap kırmızı halkada.'
      : chosen === poll.answer
        ? 'Doğru tahmin.'
        : 'Doğru cevap kırmızı halkada.';
  return `<h1>${poll.question}</h1><form class="choices"><fieldset class="plain"><legend>${poll.question}</legend>${options.join('')}</fieldset></form>
    <p class="lead">${note}</p>`;
}

/** Zar yüzündeki noktaların 3×3 ızgaradaki yerleri */
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const dieFace = (face: number): string =>
  `<svg class="die" viewBox="0 0 100 100" role="img" aria-label="${face + 1}"><rect x="4" y="4" width="92" height="92" rx="18"/>
    ${PIPS[face]!.map((c) => `<circle cx="${26 + (c % 3) * 24}" cy="${26 + Math.floor(c / 3) * 24}" r="8.5"/>`).join('')}</svg>`;

function die(question: string, vote: number | null, open: boolean): string {
  if (vote !== null) {
    return `<div class="wait roll">${dieFace(vote)}<h1>${vote + 1} geldi.</h1><p class="lead">Zarın ekrandaki yığına düştü.</p></div>`;
  }
  return open
    ? `<div class="wait roll"><h1>${question}</h1><p class="lead">Herkes bir kez atıyor.</p></div><button data-roll>Zarı at</button>`
    : message('Zarlar atıldı.', 'Sonuçlar ekranda.');
}

function bindPoll(): void {
  if (state?.activity.kind !== 'poll') return;
  const { id, open } = state.activity;
  // Yeni oylama açıldığında cebe girmiş telefonu haber ver (destekleyen telefonlarda).
  if (open && state.vote === null) navigator.vibrate?.(60);
  sheet.querySelector('form')?.addEventListener('change', (e) => castVote(id, Number((e.target as HTMLInputElement).value)));
  sheet.querySelector<HTMLButtonElement>('[data-roll]')?.addEventListener('click', (e) => {
    const button = e.currentTarget as HTMLButtonElement;
    button.disabled = true;
    button.textContent = 'Atılıyor…';
    castVote(id);
  });
}

const message = (title: string, text = ''): string =>
  `<div class="wait"><h1>${title}</h1>${text ? `<p class="lead">${text}</p>` : ''}</div>`;

// Kurşun kalemle karalanmış daire
const SCRIBBLE = `<svg viewBox="0 0 48 48" aria-hidden="true"><path pathLength="1"
  d="M9 18 L22 7 L8 29 L33 7 L11 37 L41 13 L17 43 L43 23 L27 44 L42 33"/></svg>`;

function form(): string {
  const rows = saved.draft.map(
    (chosen, q) => `<fieldset><legend>${q + 1}. soru</legend><span class="no" aria-hidden="true">${q + 1}</span>
      ${LETTERS.map(
        (l, o) => `<label class="opt"><input type="radio" name="q${q}" value="${o}" ${chosen === o ? 'checked' : ''}/>
          <span class="bubble">${l}${SCRIBBLE}</span></label>`,
      ).join('')}</fieldset>`,
  );
  return `<h1>Soru metni yok.<br />Yine de cevapla.</h1>
    <p class="lead">Her satırda bir seçenek işaretle. Doğru cevaplar rastgele belirlendi.</p>
    <form><div class="rows">${rows.join('')}</div><button disabled></button></form>`;
}

function bindForm(): void {
  const el = sheet.querySelector('form')!;
  const button = el.querySelector('button')!;
  const refresh = (): void => {
    const left = saved.draft.filter((a) => a === null).length;
    button.disabled = left > 0 || saved.sending;
    button.textContent = saved.sending ? 'Gönderiliyor…' : left > 0 ? `${left} soru kaldı` : 'Kâğıdı teslim et';
  };
  el.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    saved.draft[Number(input.name.slice(1))] = Number(input.value);
    save();
    refresh();
  });
  el.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
    refresh();
  });
  refresh();
}

const TICK = '<svg class="mark" viewBox="0 0 28 28" role="img" aria-label="doğru"><path d="M5 15 L11 22 L24 5"/></svg>';
const CROSS = '<svg class="mark" viewBox="0 0 28 28" role="img" aria-label="yanlış"><path d="M7 7 L21 21 M21 7 L7 21"/></svg>';

function paper(answers: number[], key?: number[]): string {
  const rows = answers.map((a, q) => {
    const bubbles = LETTERS.map((l, o) => {
      const cls = [a === o && 'filled', key?.[q] === o && 'right'].filter(Boolean).join(' ');
      return `<span class="bubble ${cls}">${l}</span>`;
    }).join('');
    return `<li><span class="no">${q + 1}</span>${bubbles}${key ? (key[q] === a ? TICK : CROSS) : '<span></span>'}</li>`;
  });
  return `<ol class="paper">${rows.join('')}</ol>`;
}

function result(answers: number[], key: number[]): string {
  const score = scoreSheet(answers, key);
  const passed = score >= EXAM.passMark;
  return `<div class="score"><b>${score}/${EXAM.questions}</b>
      <div><h1>${passed ? 'Geçtin.' : 'Kaldın.'}</h1>
      <p class="lead">Geçmek için ${EXAM.passMark} doğru gerekiyordu.</p></div></div>
    ${paper(answers, key)}
    <p class="lead">Kırmızı halkalar doğru seçenekler.</p>`;
}

render();
