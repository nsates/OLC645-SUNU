import {
  BoxGeometry,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  type Quaternion,
  Vector2,
  type Vector3,
} from 'three';
import { PALETTE } from '../core/palette';

/** Bir cevap kâğıdının ölçüleri (en, boy). */
export const SHEET = { w: 1.5, l: 2.1 } as const;

/**
 * Çok sayıda cevap kâğıdı, tek çizimde. Her kâğıdın beş cevabı bir sayı olarak gider ve
 * daireler gölgelendiricide çizilir; 1024 kâğıdın her biri gerçekten kendi örüntüsünü taşır.
 * Yerel eksenler: +y basılı yüz, -z kâğıdın üst kenarı.
 */
export class Sheets {
  readonly mesh: InstancedMesh;
  private readonly bend: InstancedBufferAttribute;
  private readonly grade: InstancedBufferAttribute;
  private readonly rows: InstancedBufferAttribute;
  private readonly dummy = new Object3D();

  constructor(papers: readonly { code: number; key: number }[], thickness: number) {
    const n = papers.length;
    const geometry = new BoxGeometry(SHEET.w, thickness, SHEET.l, 1, 1, 8);
    const attr = (name: string, values: Float32Array): InstancedBufferAttribute => {
      const a = new InstancedBufferAttribute(values, 1);
      geometry.setAttribute(name, a);
      return a;
    };
    attr('aCode', Float32Array.from(papers, (p) => p.code));
    attr('aKey', Float32Array.from(papers, (p) => p.key));
    this.bend = attr('aBend', new Float32Array(n)).setUsage(DynamicDrawUsage);
    this.grade = attr('aGrade', new Float32Array(n)).setUsage(DynamicDrawUsage);

    this.rows = attr('aRows', new Float32Array(n).fill(5));

    this.mesh = new InstancedMesh(geometry, sheetMaterial(), n);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    for (let i = 0; i < n; i++) this.mesh.setColorAt(i, PALETTE.paper);
  }

  place(i: number, at: Vector3, turn: Quaternion, scale = 1, bend = 0): void {
    this.dummy.position.copy(at);
    this.dummy.quaternion.copy(turn);
    this.dummy.scale.setScalar(scale);
    this.dummy.updateMatrix();
    this.mesh.setMatrixAt(i, this.dummy.matrix);
    this.bend.array[i] = bend;
  }

  /** 0: puanlanmamış, 1: beş soru da kırmızı kalemle işaretlenmiş. */
  setGrade(i: number, amount: number): void {
    this.grade.array[i] = amount;
    this.grade.needsUpdate = true;
  }

  /** Yalnızca ilk n sorusu işaretlenmiş kâğıt. */
  setRows(i: number, n: number): void {
    this.rows.array[i] = n;
    this.rows.needsUpdate = true;
  }

  tint(i: number, color: Color): void {
    this.mesh.setColorAt(i, color);
    this.mesh.instanceColor!.needsUpdate = true;
  }

  commit(): void {
    this.mesh.instanceMatrix.needsUpdate = true;
    this.bend.needsUpdate = true;
    this.mesh.boundingSphere = null; // tıklama sınaması yeni yerlere göre yapılsın
  }
}

function sheetMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ roughness: 0.94, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSize = { value: new Vector2(SHEET.w, SHEET.l) };
    shader.uniforms.uInk = { value: PALETTE.graphite };
    shader.uniforms.uRed = { value: PALETTE.red };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        attribute float aCode, aKey, aBend, aGrade, aRows;
        uniform vec2 uSize;
        varying vec2 vPage;
        varying float vFront, vShade;
        flat varying vec4 vPaper;`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `#include <beginnormal_vertex>
        float along = position.z / uSize.y;
        vFront = step(.5, normal.y);
        if (abs(normal.y) > .5) objectNormal = normalize(vec3(0., 1., -aBend * 1.6 * along) * sign(normal.y));`,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
        transformed.y += aBend * .8 * uSize.y * (along * along - .08);
        vPage = vec2(position.x / uSize.x + .5, (.5 - along) * uSize.y / uSize.x);
        vPaper = vec4(aCode, aKey, aGrade, aRows);
        vShade = fract(sin(aCode * 12.9898) * 43758.5453);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform vec3 uInk, uRed;
        varying vec2 vPage;
        varying float vFront, vShade;
        flat varying vec4 vPaper;
        float digitOf(float code, float row) { return mod(floor(code / exp2(2. * row) + .001), 4.); }
        float seg(vec2 p, vec2 a, vec2 b) {
          vec2 pa = p - a, ba = b - a;
          return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.));
        }
        float box(vec2 p, vec2 a, vec2 b, float aa) {
          vec2 d = max(a - p, p - b);
          return 1. - smoothstep(-aa, aa, max(d.x, d.y));
        }`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        if (vFront > .5) {
          // vPage: x 0-1 soldan sağa, y 0-1.4 aşağıdan yukarı
          vec2 p = vPage;
          float aa = max(fwidth(p.x), fwidth(p.y)) * .75 + 1e-5;
          float ink = box(p, vec2(.1, 1.25), vec2(.62, 1.3), aa);
          ink = max(ink, .45 * box(p, vec2(.1, 1.185), vec2(.9, 1.197), aa));
          float pen = 0.;
          const float TOP = 1.1, ROW = .2, LEFT = .3, COL = .165, R = .062;
          float row = floor((TOP - p.y) / ROW);
          if (row >= 0. && row < 5.) {
            float y = TOP - (row + .5) * ROW;
            ink = max(ink, box(p, vec2(.03, y - .022), vec2(.075, y + .022), aa));
            float col = floor((p.x - LEFT) / COL);
            float chosen = digitOf(vPaper.x, row), right = digitOf(vPaper.y, row);
            float graded = step(row + .5, vPaper.z * 5.);
            if (col >= 0. && col < 4.) {
              float d = length(p - vec2(LEFT + (col + .5) * COL, y));
              ink = max(ink, .55 * (1. - smoothstep(.007, .007 + aa * 1.6, abs(d - R))));
              if (col == chosen && row < vPaper.w) ink = max(ink, 1. - smoothstep(R - aa, R + aa, d));
            }
            // Kırmızı halka sütundan geniştir; sütuna göre değil, doğru şıkkın merkezine göre çizilir, yoksa yanları kesilir.
            float ring = length(p - vec2(LEFT + (right + .5) * COL, y)) - R - .019;
            pen = graded * (1. - smoothstep(.009, .009 + aa * 1.6, abs(ring)));
            vec2 m = p - vec2(.19, y);
            float mark = chosen == right
              ? min(seg(m, vec2(-.045, -.005), vec2(-.015, -.045)), seg(m, vec2(-.015, -.045), vec2(.05, .055)))
              : min(seg(m, vec2(-.035, -.035), vec2(.035, .035)), seg(m, vec2(-.035, .035), vec2(.035, -.035)));
            pen = max(pen, graded * (1. - smoothstep(.009, .009 + aa * 1.6, mark)));
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, uInk, ink);
          diffuseColor.rgb = mix(diffuseColor.rgb, uRed, pen);
        } else {
          diffuseColor.rgb *= .8 + .2 * vShade; // yığında yapraklar tek tek seçilsin
        }`,
      );
  };
  return material;
}
