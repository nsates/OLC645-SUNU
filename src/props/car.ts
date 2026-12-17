import { CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape } from 'three';
import { font, printed } from './canvas';

export const CAR = { width: 1.15, length: 2.3 } as const;

const PAINT = [
  { body: '#3b3e44', letter: '#fdfaf0' },
  { body: '#efe4c8', letter: '#2b2d31' },
  { body: '#d3ab64', letter: '#2b2d31' },
  { body: '#587aa3', letter: '#fdfaf0' },
  { body: '#a3a49b', letter: '#2b2d31' },
] as const;

/** Oyuncak otomobil. Burnu -z yönünde, tabanı y = 0'da; tavanında adı yazar. */
export function car(index: number, name: string): Group {
  const { body, letter } = PAINT[index]!;
  const g = new Group();
  const paint = new MeshPhysicalMaterial({ color: body, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const glass = new MeshPhysicalMaterial({ color: '#22252a', roughness: 0.15, clearcoat: 1 });
  const rubber = new MeshStandardMaterial({ color: '#26282b', roughness: 0.9 });
  const hub = new MeshStandardMaterial({ color: '#cfcabb', roughness: 0.5 });
  const L = CAR.length;

  // Yandan görünüş x-y düzleminde çizilir, sonra arabanın boyu z eksenine çevrilir.
  const solid = (points: [number, number][], width: number, material: MeshPhysicalMaterial, bevel: number): void => {
    const s = new Shape();
    points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const depth = width - bevel * 2;
    const geometry = new ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 });
    geometry.translate(0, 0, -depth / 2).rotateY(Math.PI / 2);
    const m = new Mesh(geometry, material);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };
  solid([[-1.02, 0.28], [1.0, 0.28], [1.04, 0.46], [0.9, 0.62], [-0.98, 0.66], [-1.06, 0.5]], CAR.width, paint, 0.08);
  solid([[-0.72, 0.68], [0.5, 0.68], [0.24, 0.98], [-0.52, 0.98]], CAR.width * 0.84, glass, 0.05);
  solid([[-0.5, 1.02], [0.22, 1.02], [0.2, 1.06], [-0.48, 1.06]], CAR.width * 0.8, paint, 0.03);

  for (const x of [-1, 1]) {
    for (const z of [-0.62, 0.62]) {
      const tyre = new Mesh(new CylinderGeometry(0.24, 0.24, 0.18, 24).rotateZ(Math.PI / 2), rubber);
      tyre.position.set(x * (CAR.width / 2 - 0.06), 0.24, z);
      tyre.castShadow = true;
      const cap = new Mesh(new CylinderGeometry(0.11, 0.11, 0.2, 16).rotateZ(Math.PI / 2), hub);
      cap.position.copy(tyre.position);
      g.add(tyre, cap);
    }
  }

  const roof = new Mesh(
    new PlaneGeometry(0.78, 0.78).rotateX(-Math.PI / 2),
    new MeshStandardMaterial({
      transparent: true,
      roughness: 0.6,
      map: printed(192, 192, (c, w, h) => {
        c.fillStyle = letter;
        c.font = font(800, 170);
        const fit = Math.min(1, (w * 0.86) / c.measureText(name).width);
        c.font = font(800, Math.floor(170 * fit));
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(name, w / 2, h / 2 + 10);
      }),
    }),
  );
  roof.position.set(0, 1.095, 0.15);
  g.add(roof);
  g.userData.length = L;
  return g;
}
