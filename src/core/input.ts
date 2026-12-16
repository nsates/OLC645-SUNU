import type { Raycaster } from 'three';
import type { LiveHub } from '../live/hub';
import type { Director } from './director';
import type { Hud } from './hud';
import type { NotesWindow } from './notes';
import type { CameraRig } from './rig';

interface Deps {
  canvas: HTMLCanvasElement;
  rig: CameraRig;
  director: Director;
  live: LiveHub;
  hud: Hud;
  notes: NotesWindow;
  aim(x: number, y: number): Raycaster;
}

const ADD_COUNT = 5;
const CLICK_SLOP = 6;
const ARROWS: Record<string, 1 | -1> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Klavye, sunum kumandası (PageUp/PageDown) ve fare. */
export function bindInput({ canvas, rig, director, live, hud, notes, aim }: Deps): void {
  const keys: Record<string, () => void> = {
    ArrowRight: () => director.next(),
    PageDown: () => director.next(),
    ' ': () => director.next(),
    ArrowLeft: () => director.prev(),
    PageUp: () => director.prev(),
    g: () => hud.toggleMap(),
    h: () => hud.toggleHelp(),
    f: () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
    b: () => hud.toggleCurtain(),
    '.': () => hud.toggleCurtain(),
    n: () => {
      // Sunum adresini açan bir öğrenci notları ve cevapları görmesin.
      if (!live.canPresent) return hud.toast('Notlar, sunucu anahtarıyla açılan sunumda görünür');
      if (!notes.toggle()) hud.toast('Tarayıcı pencereyi engelledi. Açılır pencerelere izin ver.');
    },
    r: () => hud.askReset(),
    e: () => {
      live.addSimulated(ADD_COUNT);
      hud.toast(`${ADD_COUNT} simüle öğrenci eklendi`);
    },
    s: () => {
      if (!live.canGoLive) return hud.toast('Bağlanacak oda yok, sınıf zaten simüle');
      live.toggleSimulation();
      hud.toast(live.simulated ? 'Simülasyona geçildi' : 'Gerçek telefonlara dönüldü');
    },
  };

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const action = keys[key];
    const open = document.querySelector('dialog[open]');
    if (open) {
      // Açık pencere varken yalnızca onu açan tuş çalışır; boşluk pencerenin düğmesine gider.
      if ((open.id === 'map' && key === 'g') || (open.id === 'help' && key === 'h')) action?.();
      const step = ARROWS[key];
      if (open.id === 'reset' && step) {
        e.preventDefault();
        hud.moveReset(step);
      }
      return;
    }
    if (!action) return;
    e.preventDefault();
    if (e.shiftKey && (key === 'ArrowRight' || key === 'ArrowLeft')) director.skip(key === 'ArrowRight' ? 1 : -1);
    else action();
  });

  let down: { x: number; y: number; moved: boolean; holding: boolean } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    const holding = director.current?.grab?.(aim(e.clientX, e.clientY)) ?? false;
    down = { x: e.clientX, y: e.clientY, moved: false, holding };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) {
      canvas.style.cursor = director.current?.hover?.(aim(e.clientX, e.clientY)) ? 'pointer' : '';
      return;
    }
    if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) < CLICK_SLOP) return;
    down.moved = true;
    if (down.holding) director.current?.drag?.(aim(e.clientX, e.clientY));
    else rig.drag(e.movementX, e.movementY);
  });
  canvas.addEventListener('pointerup', (e) => {
    if (down?.holding) director.current?.drop?.();
    else if (down && !down.moved) director.current?.tap?.(aim(e.clientX, e.clientY));
    down = null;
  });
  canvas.addEventListener('pointercancel', () => {
    if (down?.holding) director.current?.drop?.();
    down = null;
  });
  canvas.addEventListener('dblclick', () => rig.release());
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      rig.zoom(e.deltaY);
    },
    { passive: false },
  );
}
