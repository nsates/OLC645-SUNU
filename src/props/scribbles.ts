import {
  CircleGeometry,
  type Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  ShaderMaterial,
  type Vector3,
} from 'three';
import { PALETTE } from '../core/palette';

/** Kurşun kalemle doldurulmuş daireler; yere paralel durur, +y yönüne bakar. */
export class Scribbles {
  readonly mesh: InstancedMesh;
  private readonly progress: InstancedBufferAttribute;

  constructor(count: number, radius: number) {
    const disc = new CircleGeometry(radius * 1.12, 24).rotateX(-Math.PI / 2);
    this.progress = new InstancedBufferAttribute(new Float32Array(count), 1).setUsage(DynamicDrawUsage);
    disc.setAttribute('aFill', this.progress);
    this.mesh = new InstancedMesh(disc, graphiteMaterial(), count);
    this.mesh.frustumCulled = false;
    for (let i = 0; i < count; i++) this.mesh.setColorAt(i, PALETTE.graphite);
  }

  place(i: number, at: Vector3): void {
    this.mesh.setMatrixAt(i, new Matrix4().makeTranslation(at.x, at.y, at.z));
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  /** 0: boş, 1: tamamen karalanmış. */
  fill(i: number, amount: number): void {
    this.progress.array[i] = amount;
    this.progress.needsUpdate = true;
  }

  color(i: number, color: Color): void {
    this.mesh.setColorAt(i, color);
    this.mesh.instanceColor!.needsUpdate = true;
  }
}

/** Kurşun kalemle karalama: eğik çizgiler daireyi soldan sağa doldurur. */
function graphiteMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    vertexShader: /* glsl */ `
      attribute float aFill;
      varying vec2 vUvC;
      varying vec3 vColor;
      varying float vFill, vSeed;
      void main() {
        vUvC = uv * 2. - 1.;
        vFill = aFill;
        vColor = instanceColor;
        vSeed = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUvC;
      varying vec3 vColor;
      varying float vFill, vSeed;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        if (vFill <= 0.) discard;
        vec2 p = vUvC;
        float rough = noise(p * 5. + vSeed * 40.) * .16;
        float edge = 1. - smoothstep(.84, .97, length(p) + rough);
        float a = .6 + vSeed * .5;
        vec2 r = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
        float sweep = smoothstep(0., .18, vFill * 2.5 - (r.x + 1.15) - noise(vec2(r.y * 9., vSeed * 9.)) * .22);
        float stroke = .88 + .12 * sin(r.x * 62. + noise(p * 2.5) * 2.2);
        float tooth = .84 + .16 * noise(p * 38. + vSeed * 9.);
        gl_FragColor = vec4(vColor, edge * sweep * stroke * tooth);
        #include <colorspace_fragment>
      }`,
  });
}
