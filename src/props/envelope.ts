import {
  BufferGeometry,
  type CanvasTexture,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
} from 'three';
import { PALETTE } from '../core/palette';
import { font, grain, printed } from './canvas';

const W = 5.2;
const H = 3.5;
const T = 0.03;

/**
 * Sınav zarfı. Ön yüzü +z yönünde, ortası grubun başlangıç noktasında. Kapak üst kenardan
 * menteşelidir; mum mühür iki parçadır ve mühür açılırken ortadan kırılır.
 */
export class Envelope {
  readonly group = new Group();
  readonly seal = new Group();
  readonly halves: [Mesh, Mesh];
  /** Kâğıtların girip çıktığı ağız, grubun yerel koordinatlarında. */
  readonly mouth = { x: 0, y: H / 2, z: 0.12 } as const;
  private readonly flap = new Group();
  private readonly front: MeshStandardMaterial;
  private count = -1;

  constructor() {
    const bumpMap = grain(256, 60);
    const manila = new MeshStandardMaterial({ color: PALETTE.manila, roughness: 0.9, bumpMap, bumpScale: 0.5 });
    const inside = new MeshStandardMaterial({ color: '#c9a973', roughness: 1 });
    this.front = new MeshStandardMaterial({ roughness: 0.9, bumpMap, bumpScale: 0.5 });

    const back = panel([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], inside);
    const face = panel(
      [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [W * 0.08, H * 0.12], [-W * 0.08, H * 0.12], [-W / 2, H / 2]],
      this.front,
    );
    face.position.z = 0.24;

    const lid = panel([[-W / 2, 0], [W / 2, 0], [W * 0.07, H * 0.56], [-W * 0.07, H * 0.56]], manila);
    this.flap.add(lid);
    this.flap.position.set(0, H / 2, 0.12);

    const wax = new MeshPhysicalMaterial({ color: PALETTE.red, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    this.halves = [waxHalf(-1, wax), waxHalf(1, wax)];
    this.seal.add(...this.halves);
    this.seal.position.set(0, -H * 0.03, 0.36);

    this.group.add(back, face, this.flap, this.seal);
    this.setOpen(1);
    this.label(0);
  }

  /** 1: kapak yukarıda, 0: kapalı. */
  setOpen(amount: number): void {
    this.flap.rotation.x = Math.PI * (1 - amount);
    // Kapanınca ön yüzün üstüne binsin, açıkken arkada kalsın.
    this.flap.position.z = 0.02 + (1 - amount) * 0.3;
  }

  label(papers: number): void {
    if (papers === this.count) return;
    this.count = papers;
    this.front.map?.dispose();
    this.front.map = frontPrint(papers);
    this.front.needsUpdate = true;
  }
}

function panel(points: [number, number][], material: MeshStandardMaterial): Mesh {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const geometry = new ExtrudeGeometry(shape, { depth: T, bevelEnabled: false });
  const m = new Mesh(fitUv(geometry), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** ExtrudeGeometry uv'yi birim cinsinden verir; zarf yüzünü 0-1 aralığına oturt. */
function fitUv(g: BufferGeometry): BufferGeometry {
  const p = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  return g;
}

function frontPrint(papers: number): CanvasTexture {
  return printed(1560, 1050, (c, w, h) => {
    c.fillStyle = `#${PALETTE.manila.getHexString()}`;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a3f2a';
    c.font = font(800, 92);
    c.fillText('ŞANS SINAVI', 90, h - 190);
    c.font = font(600, 50);
    c.fillText(papers > 0 ? `${papers} cevap kâğıdı` : 'Cevap kâğıtları', 90, h - 112);
    c.textAlign = 'right';
    c.fillText('OLC 645', w - 90, h - 112);
  });
}

/** Mumun kenarı düzgün değildir; iki parça aynı kırık çizgiyi paylaşır. */
function waxHalf(side: -1 | 1, material: MeshPhysicalMaterial): Mesh {
  const R = 0.5;
  const crack: [number, number][] = [[0.04, R], [-0.07, 0.3], [0.08, 0.14], [-0.05, -0.04], [0.07, -0.2], [-0.03, -0.36], [0.02, -R]];
  const shape = new Shape();
  crack.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  for (let i = 1; i < 24; i++) {
    const a = -Math.PI / 2 + side * (i / 24) * Math.PI;
    const r = R * (1 + 0.06 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 11));
    shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const outer = new ExtrudeGeometry(shape, { depth: 0.06, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 4 });
  const m = new Mesh(outer, material);
  m.castShadow = true;

  // Damga: çukurdaki yarım halka
  const ring = new Shape();
  const arc = (r: number, from: number, to: number): void => {
    for (let i = 0; i <= 20; i++) {
      const a = from + ((to - from) * i) / 20;
      const [x, y] = [Math.cos(a) * r, Math.sin(a) * r];
      if (i === 0 && r > 0.31) ring.moveTo(x, y);
      else ring.lineTo(x, y);
    }
  };
  const [a0, a1] = side > 0 ? [-1.38, 1.38] : [Math.PI - 1.38, Math.PI + 1.38];
  arc(0.36, a0, a1);
  arc(0.29, a1, a0);
  const stamp = new Mesh(new ExtrudeGeometry(ring, { depth: 0.03, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), material);
  stamp.position.z = 0.11;
  m.add(stamp);
  return m;
}
