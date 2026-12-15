import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { NOTES } from './src/content/notes.ts';

const page = (file: string): string => resolve(import.meta.dirname, file);

/**
 * Her tarayıcının okuduğu woff2 kalsın, eski biçimler ve Vietnamca harfler atılsın.
 * Çevrimdışı kopyada her yazı tipi dosyanın içine gömüldüğü için bu önemlidir.
 */
const leanFonts = {
  postcssPlugin: 'yalin-yazi-tipleri',
  AtRule: {
    'font-face': (rule: import('postcss').AtRule) => {
      rule.walkDecls('src', (d) => {
        d.value = d.value.split(/,(?=\s*url\()/).filter((part) => part.includes('woff2')).join(',');
      });
      if (rule.toString().includes('-vietnamese-')) rule.remove();
    },
  },
};

/** Betiği ve biçemi HTML'in içine koyar: diskten açılan sayfa başka dosya yükleyemez. */
function singleFile(name: string): Plugin {
  return {
    name: 'tek-dosya',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.values(bundle);
      const html = files.find((f) => f.fileName.endsWith('.html'));
      if (html?.type !== 'asset') throw new Error('HTML çıktısı bulunamadı');
      const take = (file: string): string => {
        const f = files.find((x) => x.fileName === file.replace(/^\.?\//, ''));
        if (!f) throw new Error(`Çıktıda yok: ${file}`);
        return f.type === 'chunk' ? f.code : String(f.source);
      };
      const source = String(html.source)
        .replace(/<script type="module"[^>]*\ssrc="([^"]+)"[^>]*><\/script>/g, (_m, src: string) =>
          `<script type="module">${take(src).replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')}</script>`)
        .replace(/<link rel="stylesheet"[^>]*\shref="([^"]+)"[^>]*>/g, (_m, href: string) => `<style>${take(href)}</style>`);
      for (const f of files) delete bundle[f.fileName];
      this.emitFile({ type: 'asset', fileName: name, source });
    },
  };
}

/** Yayındaki dosyaları herkes okuyabilir. Notlar oraya sızarsa derleme dursun. */
const privateNotes: Plugin = {
  name: 'notlar-gizli',
  enforce: 'post',
  generateBundle(_, bundle) {
    const secret = NOTES[1]!.steps[0]!.say[0]!;
    for (const f of Object.values(bundle)) {
      if ((f.type === 'chunk' ? f.code : String(f.source)).includes(secret)) this.error(`Sunucu notları yayına sızdı: ${f.fileName}`);
    }
  },
};

export default defineConfig(({ mode }) => {
  const offline = mode === 'cevrimdisi';
  return {
    css: { postcss: { plugins: [leanFonts] } },
    plugins: [offline ? singleFile('Sans-Sinavi.html') : privateNotes],
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 2500,
      ...(offline
        ? {
            outDir: 'teslim',
            emptyOutDir: false,
            assetsInlineLimit: Number.MAX_SAFE_INTEGER,
            rolldownOptions: { input: page('sunum.html') },
          }
        : { rolldownOptions: { input: { telefon: page('index.html'), sunum: page('sunum.html') } } }),
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: { '/ws': { target: 'ws://127.0.0.1:8787', ws: true }, '/notlar': 'http://127.0.0.1:8787' },
    },
  };
});
