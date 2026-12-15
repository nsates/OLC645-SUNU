import gsap from 'gsap';
import { Group, Vector3 } from 'three';
import { PollPanel } from '../core/poll';
import type { SceneContext, SceneDefinition, SceneInstance } from '../core/scene';
import { frac, tex } from '../core/tex';
import {
  EXAM,
  formatPercent,
  LONG_EXAM,
  longPassProbability,
  passProbability,
  pRight,
  scoreDistribution,
  scoreSheet,
  SHEET_COUNT,
  value,
} from '../math/probability';
import { redPen } from '../props/pencil';
import { SolutionPaper } from '../props/solution';

export const cevap: SceneDefinition = {
  no: 14,
  title: 'Cevap ve çözüm yolu',
  steps: 6,
  activity: (step) => {
    if (step === 2) return { kind: 'reveal' };
    return step === 3 || step === 4 ? { kind: 'poll', id: 'uzun', open: step === 3 } : { kind: 'idle' };
  },
  enter: (ctx) => new Cevap(ctx),
};

const passing = scoreDistribution.slice(EXAM.passMark).map((p) => p.n);
const percent = formatPercent(value(passProbability));
const longPercent = formatPercent(value(longPassProbability));

/** Kesim 7.4'teki beş adım, bizim soruya uygulanmış. */
const ROWS = [
  { title: 'Deneyi tanımla', answer: `${EXAM.questions} soruyu şansla işaretlemek` },
  { title: 'Örnek uzayı tanımla', answer: `${Array(EXAM.questions).fill(EXAM.options).join(' · ')} = ${SHEET_COUNT} farklı kâğıt` },
  { title: 'Örnek noktaların olasılıklarını hesapla', answer: `Her kâğıt 1/${SHEET_COUNT}, toplamları 1` },
  { title: 'İlgilenilen olayı tanımla', answer: `En az ${EXAM.passMark} doğru: ${passing.join(' + ')} = ${passProbability.n} kâğıt` },
  { title: 'Olayın olasılığını topla', answer: `${passProbability.n}/${passProbability.d}, yaklaşık ${percent}` },
];

const html = `
  <section class="column" data-on="0">
    <h2>Hiç çalışmadan bu sınavı geçebilir miyim?</h2>
    <p>Baştaki soruya döndük. Artık cevaplamak için her şey elimizde.</p>
  </section>
  <section class="column" data-on="1">
    <h2>Beş adımlık yol</h2>
    <p>Zar, torba ya da sınav: olasılık sorularında izlenecek yol hep aynı.</p>
    <p class="ask">En çok hangi adım atlanır?</p>
  </section>
  <section class="column" data-on="2">
    <h2>Geçebilirsin, ama ${percent} olasılıkla</h2>
    <p class="formula">${tex(`P(X \\ge ${EXAM.passMark}) = ${frac(passProbability)}`)}</p>
    <p>Yalnızca şansına güvenen 10 kişiden yaklaşık 1’i geçer.</p>
    <p data-class></p>
  </section>
  <section class="column" data-on="3-4">
    <h2>Sınav uzarsa?</h2>
    <p>${LONG_EXAM.questions} soru, geçmek için ${LONG_EXAM.passMark} doğru. Oran aynı: ${tex(`\\frac{${EXAM.passMark}}{${EXAM.questions}} = \\frac{${LONG_EXAM.passMark}}{${LONG_EXAM.questions}}`)}. Şansla geçmek…</p>
    <div data-poll></div>
    <p data-on="4">${percent}’dan ${longPercent}’ye düşer. Soru arttıkça doğru oranı ${tex(frac(pRight))}’e yaklaşır, şansa az yer kalır.</p>
  </section>
  <section class="column" data-on="5">
    <h2 class="closing">Sorularınız?</h2>
    <p>Dinlediğiniz ve sınava girdiğiniz için teşekkürler.</p>
    <p class="hint">Sıradaki konular: binom dağılımı, diğer olasılık dağılımları, normal dağılım.</p>
  </section>`;

class Cevap implements SceneInstance {
  private readonly paper = new SolutionPaper(ROWS, percent);
  private readonly pen = new Group();
  private readonly poll: PollPanel;
  private readonly t = { rows: 0, grade: 0, away: 1 };
  private step_ = 0;

  constructor(private readonly ctx: SceneContext) {
    const { overlay, group, rig } = ctx;
    overlay.mount(html);
    this.poll = new PollPanel(overlay.find('[data-poll]'), 'uzun');
    this.paper.group.position.set(0, 4.35, 0);
    this.paper.group.rotation.set(-0.1, -0.07, 0.012);
    this.pen.add(redPen());
    this.paper.group.add(this.pen);
    group.add(this.paper.group);
    rig.to({ from: [0, 5.2, 21.5], look: [0, 4.2, 0], shift: [0.215, 0] }, 0);
  }

  step(step: number, animate: boolean): void {
    const was = this.step_;
    this.step_ = step;
    const { t } = this;
    gsap.killTweensOf(t);
    const rows = step >= 1 ? ROWS.length : 0;
    const grade = step >= 2 ? 1 : 0;
    const writing = animate && step === 1 && was === 0;
    const grading = animate && step === 2 && was < 2;
    const away = (step === 1 || step === 2) ? 0 : 1;
    gsap.to(t, { rows, duration: writing ? 7 : animate ? 0.6 : 0, delay: writing ? 0.5 : 0, ease: 'none' });
    gsap.to(t, { grade, duration: grading ? 2 : animate ? 0.4 : 0, delay: grading ? 0.4 : 0, ease: 'power1.inOut' });
    gsap.to(t, { away, duration: animate ? 0.8 : 0, ease: 'power2.inOut' });
    this.people();
  }

  people(): void {
    const { people } = this.ctx.live;
    this.poll.update(people, this.step_ >= 4);
    const papers = people.flatMap((p) => (p.paper ? [scoreSheet(p.paper.answers, p.paper.key)] : []));
    const passed = papers.filter((s) => s >= EXAM.passMark).length;
    this.ctx.overlay.find('[data-class]').textContent = papers.length
      ? `Bizim sınıfta ${papers.length} kişiden ${passed > 0 ? `${passed} kişi geçti` : 'kimse geçemedi'}.`
      : '';
  }

  private readonly tip = new Vector3();

  update(_dt: number, time: number): void {
    const { t } = this;
    this.paper.draw(t.rows, t.grade);
    this.paper.tip(t.rows, t.grade, this.tip);
    // Kalem, yazmadığı anlarda kâğıttan biraz kalkar; işi bitince sahneden çekilir.
    const row = t.rows % 1;
    const touching = t.grade > 0 ? t.grade < 1 : row > 0.6;
    const lift = (touching ? 0 : 0.35) + t.away * 2.5;
    this.pen.position.set(this.tip.x + t.away * 7, this.tip.y - t.away * 5 + Math.sin(time * 1.4) * 0.03, this.tip.z + lift);
    this.pen.rotation.set(0.75, 0, -0.75);
    this.pen.visible = t.away < 0.98;
  }

  exit(): void {
    gsap.killTweensOf(this.t);
  }
}
