import type { Group, Raycaster } from 'three';
import type { LiveHub } from '../live/hub';
import type { Activity } from '../live/protocol';
import type { Overlay } from './overlay';
import type { CameraRig } from './rig';

export interface SceneContext {
  /** Sahnenin kendi grubu; çıkışta bütünüyle temizlenir. */
  readonly group: Group;
  readonly rig: CameraRig;
  readonly overlay: Overlay;
  readonly live: LiveHub;
  /** Tıklama, ileri tuşunun yaptığı işi yaptığında çağrılır. */
  next(): void;
}

export interface SceneDefinition {
  readonly no: number;
  readonly title: string;
  readonly steps: number;
  /** Bu adımda telefonlarda ne açık olacak? */
  activity?(step: number): Activity;
  enter(ctx: SceneContext): SceneInstance;
}

export interface SceneInstance {
  /**
   * Sahneyi verilen adımın durumuna götürür. Hangi adımdan gelindiğine bakmadan doğru
   * sonuca varmalıdır; geri alma ve atlama buna dayanır. `animate` yoksa anında kurulur.
   */
  step(step: number, animate: boolean): void;
  update?(dt: number, time: number): void;
  /** Sınıfın durumu değişti. */
  people?(): void;
  /** 3B alana tıklandı. */
  tap?(ray: Raycaster): void;
  /** Fare 3B alanda geziniyor; true dönerse imleç "tıklanabilir" olur. */
  hover?(ray: Raycaster): boolean;
  /** Nesne sürükleme: true dönerse fare kamerayı değil nesneyi taşır. */
  grab?(ray: Raycaster): boolean;
  drag?(ray: Raycaster): void;
  drop?(): void;
  exit?(): void;
}

export const IDLE: Activity = { kind: 'idle' };
