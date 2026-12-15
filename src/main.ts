import 'katex/dist/katex.min.css';
import './styles/sunum.css';
import { Raycaster, Timer, Vector2 } from 'three';
import { Director } from './core/director';
import { Hud } from './core/hud';
import { bindInput } from './core/input';
import { NotesWindow } from './core/notes';
import { Overlay } from './core/overlay';
import { Stage } from './core/stage';
import { LiveHub } from './live/hub';
import { loadScript } from './live/script';
import { SCENES } from './scenes';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

/**
 * Sunucu anahtarı adresin # kısmında gelir; ağa ve kayıtlara gitmez. Okunur okunmaz
 * adresten silinir ki projeksiyonda görünmesin.
 */
function presenterKey(): string | null {
  const given = /^#k=(.+)$/.exec(location.hash)?.[1];
  if (given) {
    sessionStorage.setItem('sunucu', decodeURIComponent(given));
    history.replaceState(null, '', location.pathname);
  }
  // Çevrimdışı kopya diskten açılır; orada bağlanacak oda yoktur.
  return location.protocol === 'file:' ? null : sessionStorage.getItem('sunucu');
}

async function main(): Promise<void> {
  // Kâğıt üzerindeki yazılar tuvale çizilir; yazı tipi hazır olmadan başlanamaz.
  const sample = 'Aa ÂĞİŞÖÜÇğışöüç';
  await Promise.all([600, 700, 900].map((w) => document.fonts.load(`condensed ${w} 40px "Archivo Variable"`, sample)));

  const canvas = $<HTMLCanvasElement>('stage');
  const stage = new Stage(canvas);
  const overlay = new Overlay($('text'), $('pins'));
  const key = presenterKey();
  const live = new LiveHub(key);
  const director = new Director(SCENES, stage, overlay, live, $('page'));
  const hud = new Hud(director, live);
  const notes = new NotesWindow(director, live, loadScript(key));

  const ray = new Raycaster();
  const aim = (x: number, y: number): Raycaster => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2((x / r.width) * 2 - 1, 1 - (y / r.height) * 2), stage.rig.camera);
    return ray;
  };
  bindInput({ canvas, rig: stage.rig, director, live, hud, notes, aim });
  director.start();

  const timer = new Timer();
  timer.connect(document);
  stage.renderer.setAnimationLoop((now) => {
    timer.update(now);
    const dt = timer.getDelta();
    director.current?.update?.(Math.min(dt, 0.1), timer.getElapsed());
    stage.render(dt);
    overlay.update(stage.rig.camera);
  });
}

// Sunum zaten açıkken anahtarlı bağlantı yapıştırılırsa sayfa kendiliğinden yenilenmez;
// anahtar okunsun ve adres çubuğunda kalmasın.
window.addEventListener('hashchange', () => {
  if (location.hash.startsWith('#k=')) location.reload();
});

main().catch((error: unknown) => {
  console.error(error);
  $('text').innerHTML =
    '<section class="column"><h2>Sunum açılamadı.</h2><p>Tarayıcıda WebGL kapalı olabilir. Chrome ya da Edge ile, donanım hızlandırma açıkken yeniden dene.</p></section>';
});
