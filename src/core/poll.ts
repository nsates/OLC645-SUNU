import { POLLS, type ChoicePoll, type PollId } from '../content/polls';
import type { Person } from '../live/protocol';

type ChoiceId = { [K in PollId]: (typeof POLLS)[K]['kind'] extends 'choice' ? K : never }[PollId];

/**
 * Oylamanın ekrandaki yüzü. Oylama açıkken yalnızca kaç oy geldiği görünür; ara sonuç
 * gösterilirse sınıf çoğunluğa uyar. Kapanınca çubuklar ve doğru seçenek belirir.
 */
export class PollPanel {
  private readonly poll: ChoicePoll;
  private readonly rows: HTMLElement[];
  private readonly note: HTMLElement;

  constructor(root: HTMLElement, id: ChoiceId) {
    this.poll = POLLS[id];
    root.innerHTML = `<ol class="poll">${this.poll.options
      .map((text, i) => `<li><i>${'ABCD'[i]}</i><span>${text}</span><b></b></li>`)
      .join('')}</ol><p class="hint"></p>`;
    this.rows = [...root.querySelectorAll('li')];
    this.note = root.querySelector('.hint')!;
  }

  update(people: readonly Person[], revealed: boolean): void {
    const votes = people.flatMap((p) => (p.vote === undefined ? [] : [p.vote]));
    this.rows.forEach((row, i) => {
      const n = votes.filter((v) => v === i).length;
      row.style.setProperty('--share', String(revealed && votes.length ? n / votes.length : 0));
      row.classList.toggle('right', revealed && i === this.poll.answer);
      row.querySelector('b')!.textContent = revealed ? String(n) : '';
    });
    this.note.textContent = revealed ? `${votes.length} oy` : `Telefonundan seç. ${votes.length} oy geldi.`;
  }
}
