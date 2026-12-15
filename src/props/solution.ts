import { BoxGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three';
import { font, grain, printed } from './canvas';

type Point = readonly [number, number];
type Stroke = readonly Point[];

export interface SolutionRow {
  title: string;
  answer: string;
}

const W = 10.4;
const H = 7.6;
const PX = 170;
const ROW = { top: 2.1, height: 1.06, left: 1.75, tick: 9.35 };
const GRADE: Point = [8.75, 1.02];
const INK = '#2b2d31';
const PENCIL = '#565a62';
const RED = '#c9202c';

/** Kâğıdın bir bölgesi; birim cinsinden sol üst köşe ve ölçü. */
interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Kâğıdın üstüne yazılan saydam şerit. Yazı sürerken her karede yalnızca o an yazılan
 * şerit ekran kartına gider; kâğıdın tamamını göndermek zayıf bilgisayarda takılma yapar.
 */
class Strip {
  readonly mesh: Mesh;
  private readonly canvas = document.createElement('canvas');
  private readonly texture: CanvasTexture;
  private drawn = -1;

  constructor(
    private readonly region: Region,
    private readonly paint: (c: CanvasRenderingContext2D, amount: number) => void,
  ) {
    this.canvas.width = Math.round(region.w * PX);
    this.canvas.height = Math.round(region.h * PX);
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 16;
    this.mesh = new Mesh(
      new PlaneGeometry(region.w, region.h),
      new MeshStandardMaterial({ map: this.texture, transparent: true, roughness: 0.95, depthWrite: false }),
    );
    this.mesh.position.set(region.x + region.w / 2 - W / 2, H / 2 - region.y - region.h / 2, 0.028);
    this.mesh.receiveShadow = true;
  }

  show(amount: number): void {
    this.mesh.visible = amount > 0;
    if (amount === this.drawn) return;
    this.drawn = amount;
    const c = this.canvas.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // Çizim kodu kâğıdın bütününe göre yazılır; şerit kendi köşesine kaydırır.
    c.translate(-this.region.x * PX, -this.region.y * PX);
    if (amount > 0) this.paint(c, amount);
    this.texture.needsUpdate = true;
  }
}

/**
 * Çözümün yazıldığı sınav kâğıdı. Satırlar kurşun kalemle yazılır, sonra kırmızı kalemle
 * işaretlenir. Yarım kalmış çizgiler de çizilebilir; kalemin ucu `tip` ile izlenir.
 */
export class SolutionPaper {
  readonly group = new Group();
  private readonly strips: Strip[];
  private readonly grade: Strip;

  constructor(private readonly rows: readonly SolutionRow[], private readonly mark: string) {
    const edge = new MeshStandardMaterial({ color: '#efe8d6', roughness: 1 });
    const face = new MeshStandardMaterial({
      map: printed(W * PX, H * PX, (c) => this.print(c)),
      roughness: 0.95,
      bumpMap: grain(),
      bumpScale: 0.4,
    });
    const sheet = new Mesh(new BoxGeometry(W, H, 0.05), [edge, edge, edge, edge, face, edge]);
    sheet.castShadow = sheet.receiveShadow = true;

    this.strips = rows.map((row, i) => {
      const y = ROW.top + i * ROW.height;
      return new Strip({ x: ROW.left, y, w: W - ROW.left - 0.3, h: ROW.height }, (c, amount) => {
        c.save();
        c.beginPath();
        c.rect(ROW.left * PX, y * PX, clamp(amount / WRITE) * (ROW.tick - ROW.left) * PX, ROW.height * PX);
        c.clip();
        c.fillStyle = PENCIL;
        c.font = font(500, 0.4 * PX, 'semi-condensed');
        c.fillText(row.answer, ROW.left * PX, (y + 0.86) * PX);
        c.restore();
        ink(c, [tick(i)], clamp((amount - WRITE) / (1 - WRITE)), 0.085);
      });
    });
    this.grade = new Strip({ x: 7.1, y: 0.05, w: W - 7.15, h: 1.9 }, (c, amount) => ink(c, this.gradeStrokes(), amount, 0.1));
    this.group.add(sheet, ...this.strips.map((s) => s.mesh), this.grade.mesh);
  }

  /** rows: 0-5, kaç satırın yazılıp işaretlendiği. grade: 0-1, notun ne kadarının yazıldığı. */
  draw(rows: number, grade: number): void {
    this.strips.forEach((s, i) => s.show(clamp(rows - i)));
    this.grade.show(grade);
  }

  /** Kırmızı kalemin ucu, kâğıdın yerel koordinatlarında. */
  tip(rows: number, grade: number, out: Vector3): Vector3 {
    let p: Point;
    if (grade > 0) p = along(this.gradeStrokes(), grade).at(-1)!.at(-1)!;
    else {
      const i = Math.min(this.rows.length - 1, Math.floor(rows));
      const u = rows >= this.rows.length ? 1 : rows - i;
      p = along([tick(i)], clamp((u - WRITE) / (1 - WRITE))).at(-1)!.at(-1)!;
    }
    return out.set(p[0] - W / 2, H / 2 - p[1], 0.03);
  }

  private gradeStrokes(): Stroke[] {
    const [x, y] = GRADE;
    const loop: Point[] = [];
    for (let i = 0; i <= 60; i++) {
      const a = -2.3 + (i / 60) * 6.9;
      const r = 1 + 0.035 * Math.sin(a * 2.3);
      loop.push([x + Math.cos(a) * 1.42 * r, y + Math.sin(a) * 0.78 * r]);
    }
    return [...glyphs(this.mark, x, y), loop];
  }

  private print(c: CanvasRenderingContext2D): void {
    const at = (x: number, y: number): [number, number] => [x * PX, y * PX];
    c.fillStyle = '#fdfaf0';
    c.fillRect(0, 0, W * PX, H * PX);
    c.fillStyle = INK;
    for (let y = 0.35; y < H - 0.3; y += 0.36) c.fillRect(...at(0.18, y), 0.28 * PX, 0.1 * PX);
    c.font = font(900, 0.82 * PX, 'extra-condensed');
    c.fillText('ÇÖZÜM KÂĞIDI', ...at(0.9, 1.1));
    c.font = font(600, 0.27 * PX);
    c.fillStyle = PENCIL;
    c.fillText('SORU: ŞANSLA GEÇME OLASILIĞI KAÇTIR?', ...at(0.9, 1.55));
    c.fillStyle = INK;
    c.fillRect(...at(0.9, 1.86), (W - 1.5) * PX, 0.03 * PX);
    this.rows.forEach((row, i) => {
      const y = ROW.top + i * ROW.height;
      c.strokeStyle = INK;
      c.lineWidth = 0.035 * PX;
      c.beginPath();
      c.arc(...at(1.24, y + 0.56), 0.28 * PX, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = INK;
      c.textAlign = 'center';
      c.font = font(800, 0.34 * PX);
      c.fillText(String(i + 1), ...at(1.24, y + 0.68));
      c.textAlign = 'left';
      c.font = font(700, 0.29 * PX);
      c.fillText(row.title, ...at(ROW.left, y + 0.4));
      c.fillStyle = '#cfcaba';
      c.fillRect(...at(0.9, y + ROW.height), (W - 1.5) * PX, 0.015 * PX);
    });
  }
}

/** Satır süresinin bu kadarı yazmaya, kalanı işaretlemeye gider. */
const WRITE = 0.6;
const clamp = (x: number): number => Math.min(1, Math.max(0, x));

const tick = (i: number): Stroke => {
  const y = ROW.top + i * ROW.height + 0.55;
  return [[ROW.tick - 0.26, y - 0.02], [ROW.tick - 0.08, y + 0.24], [ROW.tick + 0.34, y - 0.36]];
};

/** Elle yazılmış rakamlar: yalnızca notta geçen işaretler. */
function glyphs(text: string, cx: number, cy: number): Stroke[] {
  const ring = (x: number, y: number, rx: number, ry: number): Stroke =>
    Array.from({ length: 25 }, (_, i): Point => {
      const a = -1.2 - (i / 24) * Math.PI * 2.05;
      return [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
    });
  const shapes: Record<string, (x: number) => Stroke[]> = {
    '%': (x) => [ring(x - 0.2, cy - 0.2, 0.12, 0.14), [[x + 0.24, cy - 0.36], [x - 0.22, cy + 0.36]], ring(x + 0.22, cy + 0.2, 0.12, 0.14)],
    '1': (x) => [[[x - 0.14, cy - 0.2], [x + 0.06, cy - 0.38], [x + 0.03, cy + 0.38]]],
    '0': (x) => [ring(x, cy, 0.22, 0.38)],
  };
  const advance = 0.68;
  return [...text].flatMap((ch, i) => {
    const shape = shapes[ch];
    if (!shape) throw new Error(`Kırmızı kalem bu işareti yazamıyor: ${ch}`);
    return shape(cx + (i - (text.length - 1) / 2) * advance);
  });
}

/** Çizgilerin baştan `amount` oranı kadarı, uzunlukça. */
function along(strokes: readonly Stroke[], amount: number): Point[][] {
  const length = (s: Stroke): number => s.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - s[i]![0], p[1] - s[i]![1]), 0);
  let left = strokes.reduce((sum, s) => sum + length(s), 0) * amount;
  const out: Point[][] = [];
  for (const s of strokes) {
    const part: Point[] = [s[0]!];
    out.push(part);
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1]!, s[i]!];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d >= left) {
        const k = d ? left / d : 0;
        part.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
        return out;
      }
      left -= d;
      part.push(b);
    }
  }
  return out;
}

function ink(c: CanvasRenderingContext2D, strokes: readonly Stroke[], amount: number, width: number): void {
  if (amount <= 0) return;
  c.strokeStyle = RED;
  c.lineWidth = width * PX;
  c.lineCap = c.lineJoin = 'round';
  for (const part of along(strokes, amount)) {
    c.beginPath();
    part.forEach(([x, y], i) => (i ? c.lineTo(x * PX, y * PX) : c.moveTo(x * PX, y * PX)));
    c.stroke();
  }
}
