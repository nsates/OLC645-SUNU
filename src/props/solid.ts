import { BufferAttribute, BufferGeometry, type Color, DoubleSide, Mesh, MeshStandardMaterial } from 'three';

/**
 * Bir fonksiyonun altında kalan, derinliği olan dolu cisim: ön yüz, sırt ve iki yan.
 * Sınırları ve yüksekliği her karede değişebilir; histogram ve eğri aynı cisimle çizilir.
 */
export class AreaSolid {
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;
  private readonly position: BufferAttribute;
  private readonly normal: BufferAttribute;

  constructor(
    private readonly samples: number,
    private readonly depth: number,
    color: Color,
  ) {
    // Ön yüz ve sırt için sütun başına 2'şer, iki yan için 4'er köşe.
    const count = samples * 4 + 8;
    const geometry = new BufferGeometry();
    this.position = new BufferAttribute(new Float32Array(count * 3), 3);
    this.normal = new BufferAttribute(new Float32Array(count * 3), 3);
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('normal', this.normal);
    const index: number[] = [];
    for (let i = 0; i < samples - 1; i++) {
      for (const start of [0, samples * 2]) {
        const a = start + i * 2;
        index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const side = samples * 4;
    for (const s of [side, side + 4]) index.push(s, s + 1, s + 2, s + 2, s + 1, s + 3);
    geometry.setIndex(index);
    this.mesh = new Mesh(geometry, new MeshStandardMaterial({ color, roughness: 0.9, side: DoubleSide }));
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  shape(from: number, to: number, height: (x: number) => number): void {
    const { samples: n, depth, position: p, normal } = this;
    const front = depth / 2;
    const step = (to - from) / (n - 1);
    for (let i = 0; i < n; i++) {
      const x = from + i * step;
      const y = height(x);
      p.setXYZ(i * 2, x, 0, front);
      p.setXYZ(i * 2 + 1, x, y, front);
      normal.setXYZ(i * 2, 0, 0, 1);
      normal.setXYZ(i * 2 + 1, 0, 0, 1);

      const slope = step > 0 ? (height(x + step) - height(x - step)) / (2 * step) : 0;
      const l = Math.hypot(slope, 1);
      const top = n * 2 + i * 2;
      p.setXYZ(top, x, y, front);
      p.setXYZ(top + 1, x, y, -front);
      for (const v of [top, top + 1]) normal.setXYZ(v, -slope / l, 1 / l, 0);
    }
    [from, to].forEach((x, s) => {
      const v = n * 4 + s * 4;
      const y = height(x);
      p.setXYZ(v, x, 0, front);
      p.setXYZ(v + 1, x, y, front);
      p.setXYZ(v + 2, x, 0, -front);
      p.setXYZ(v + 3, x, y, -front);
      for (let i = 0; i < 4; i++) normal.setXYZ(v + i, s ? 1 : -1, 0, 0);
    });
    p.needsUpdate = normal.needsUpdate = true;
    this.mesh.geometry.boundingSphere = null;
  }
}
