import { type Color, MathUtils, Vector3 } from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';

/** Kalınlığı piksel cinsinden verilen, uçtan uca çizilebilen çizgiler. Projeksiyonda ince kalmaz. */
export class InkLines {
  readonly mesh: LineSegments2;
  readonly material: LineMaterial;
  private readonly geometry = new LineSegmentsGeometry();
  private grown = -1;

  constructor(
    private readonly segments: readonly (readonly [Vector3, Vector3])[],
    { color, width }: { color: Color; width: number },
  ) {
    this.geometry.setPositions(segments.flatMap(([a, b]) => [...a.toArray(), ...b.toArray()]));
    this.material = new LineMaterial({ color, linewidth: width, transparent: true });
    this.mesh = new LineSegments2(this.geometry, this.material);
    this.mesh.frustumCulled = false;
  }

  /** 0: görünmez, 1: bütün çizgiler tamam. */
  grow(amount: number): void {
    this.mesh.visible = amount > 0.001;
    if (amount === this.grown) return;
    this.grown = amount;
    // Çok kısa çizgiden geriye yalnızca yuvarlak uçları, yani bir leke kalır; o yüzden solarak başlar.
    this.material.opacity = MathUtils.smoothstep(amount, 0, 0.2);
    const { data } = this.geometry.attributes.instanceEnd as unknown as { data: { array: Float32Array; needsUpdate: boolean } };
    const p = new Vector3();
    this.segments.forEach(([a, b], i) => p.lerpVectors(a, b, amount).toArray(data.array, i * 6 + 3));
    data.needsUpdate = true;
  }

  /** Her çizgi kendi ilerlemesiyle; `fade` bütün çizgilerin görünürlüğü. */
  growEach(amount: (i: number) => number, fade: number): void {
    this.grown = -1;
    this.mesh.visible = fade > 0.001;
    if (!this.mesh.visible) return;
    this.material.opacity = fade;
    const { data } = this.geometry.attributes.instanceEnd as unknown as { data: { array: Float32Array; needsUpdate: boolean } };
    const p = new Vector3();
    this.segments.forEach(([a, b], i) => p.lerpVectors(a, b, amount(i)).toArray(data.array, i * 6 + 3));
    data.needsUpdate = true;
  }
}

/** Kutunun on iki kenarı; tabanı y = 0'da. */
export function boxEdges(w: number, h: number, d: number, x = 0, z = 0): [Vector3, Vector3][] {
  const corner = (i: number): Vector3 =>
    new Vector3(x + (i & 1 ? w : -w) / 2, i & 2 ? h : 0, z + (i & 4 ? d : -d) / 2);
  const edges: [Vector3, Vector3][] = [];
  for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) edges.push([corner(i), corner(i | bit)]);
  return edges;
}
