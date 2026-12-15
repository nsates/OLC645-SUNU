import { BoxGeometry, type Color, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { font, grain, printed } from './canvas';
import { Scribbles } from './scribbles';

const W = 6.4;
const L = 8.6;
const PX = 320; // birim başına piksel
const COLUMNS = 4;
const ROWS = 10;
const LETTERS = 'ABCD';

const GRID = { x: 0.62, z: 3.06, col: 1.46, row: 0.515, bubble: 0.27, radius: 0.108 };

/** Daire merkezinin kâğıt üzerindeki yeri; sol üst köşeden. */
function bubbleAt(question: number, option: number): { x: number; z: number } {
  const column = Math.floor(question / ROWS);
  return {
    x: GRID.x + column * GRID.col + 0.31 + option * GRID.bubble,
    z: GRID.z + (question % ROWS) * GRID.row,
  };
}

/**
 * Dev cevap kâğıdı. Sınıfa katılan her kişi bir daire doldurur: n. kişi n. soruda,
 * 40'tan sonra baştan başlayıp boş kalan bir seçenekte.
 */
export class AnswerForm {
  readonly group = new Group();
  readonly capacity = COLUMNS * ROWS * LETTERS.length;
  private readonly marks: Scribbles;

  constructor() {
    const top = new MeshStandardMaterial({ map: printed(W * PX, L * PX, drawForm), roughness: 0.95, bumpMap: grain(), bumpScale: 0.4 });
    const edge = new MeshStandardMaterial({ color: '#efe8d6', roughness: 1 });
    const sheet = new Mesh(new BoxGeometry(W, 0.03, L), [edge, edge, top, edge, edge, edge]);
    sheet.castShadow = sheet.receiveShadow = true;
    sheet.position.y = 0.015;

    this.marks = new Scribbles(this.capacity, GRID.radius);
    for (let i = 0; i < this.capacity; i++) this.marks.place(i, this.spot(i));
    this.group.add(sheet, this.marks.mesh);
  }

  /** i. kişinin dairesi, kâğıdın yerel koordinatlarında. */
  spot(i: number): Vector3 {
    const questions = COLUMNS * ROWS;
    const q = i % questions;
    const option = (((q * 7 + 3) % 11) + Math.floor(i / questions)) % LETTERS.length;
    const { x, z } = bubbleAt(q, option);
    return new Vector3(x - W / 2, 0.034, z - L / 2);
  }

  fill(i: number, amount: number): void {
    if (i < this.capacity) this.marks.fill(i, amount);
  }

  color(i: number, color: Color): void {
    if (i < this.capacity) this.marks.color(i, color);
  }
}

function drawForm(c: CanvasRenderingContext2D, w: number, h: number): void {
  const u = (x: number): number => x * PX;
  const ink = '#2b2d31';
  const soft = '#6d6f73';
  c.fillStyle = '#fdfaf0';
  c.fillRect(0, 0, w, h);

  // Optik okuyucu işaretleri
  c.fillStyle = ink;
  for (let z = 0.4; z < L - 0.3; z += GRID.row / 2) c.fillRect(u(0.14), u(z), u(0.2), u(0.07));

  c.textBaseline = 'alphabetic';
  c.font = font(900, u(0.74), 'extra-condensed');
  c.fillText('CEVAP KÂĞIDI', u(GRID.x), u(0.98));
  c.font = font(600, u(0.17));
  c.fillStyle = soft;
  c.fillText('OLC 645 EĞİTİM İSTATİSTİĞİ', u(GRID.x), u(1.3));

  c.lineWidth = u(0.016);
  c.strokeStyle = ink;
  const field = (x: number, width: number, name: string, text: string): void => {
    c.strokeRect(u(x), u(1.55), u(width), u(0.62));
    c.font = font(600, u(0.11));
    c.fillStyle = soft;
    c.fillText(name, u(x + 0.09), u(1.72));
    c.font = font(700, u(0.24));
    c.fillStyle = ink;
    c.fillText(text, u(x + 0.09), u(2.05));
  };
  field(GRID.x, 2.35, 'KONU', 'OLASILIK');
  field(GRID.x + 2.35, 1.6, 'SORU METNİ', 'YOK');
  field(GRID.x + 3.95, 1.35, 'GEÇME NOTU', '3 / 5');

  c.fillStyle = ink;
  c.fillRect(u(GRID.x), u(2.5), u(5.3), u(0.02));

  c.textBaseline = 'middle';
  for (let q = 0; q < COLUMNS * ROWS; q++) {
    const first = bubbleAt(q, 0);
    c.textAlign = 'right';
    c.font = font(700, u(0.16));
    c.fillStyle = ink;
    c.fillText(String(q + 1), u(first.x - 0.15), u(first.z + 0.01));
    c.textAlign = 'center';
    for (let o = 0; o < LETTERS.length; o++) {
      const { x, z } = bubbleAt(q, o);
      c.strokeStyle = soft;
      c.lineWidth = u(0.012);
      c.beginPath();
      c.arc(u(x), u(z), u(GRID.radius), 0, Math.PI * 2);
      c.stroke();
      c.font = font(600, u(0.115), 'normal');
      c.fillStyle = soft;
      c.fillText(LETTERS[o]!, u(x), u(z + 0.008));
    }
  }
  c.textAlign = 'left';
  c.font = font(500, u(0.13));
  c.fillStyle = soft;
  c.fillText('Her dolu daire, sınava katılan bir kişidir.', u(GRID.x), u(L - 0.3));
}
