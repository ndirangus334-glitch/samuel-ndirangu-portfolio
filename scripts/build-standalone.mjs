// Builds the site as single HTML files, with Tailwind CSS compiled and inlined
// and the React app bundled and inlined:
//   dist-standalone/index.html          fully self-contained, CV PDF embedded
//   dist-standalone/hosted/index.html   + the CV PDF beside it, loaded at runtime
// For normal development and deployment, use `npm run dev` / `npm run build` (Vite).
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { compile } from 'tailwindcss';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const outDir = path.join(root, 'dist-standalone');
const tailwindDir = path.resolve(path.dirname(require.resolve('tailwindcss')), '..');

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return files.flat();
}

async function buildCss() {
  const input = await readFile(path.join(src, 'index.css'), 'utf8');
  const compiler = await compile(input, {
    base: src,
    async loadStylesheet(id, base) {
      const file = id === 'tailwindcss' ? path.join(tailwindDir, 'index.css') : id.startsWith('tailwindcss/') ? path.join(tailwindDir, id.slice('tailwindcss/'.length)) : path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: await readFile(file, 'utf8') };
    },
  });
  const files = (await walk(src)).filter((f) => /\.(tsx?|css)$/.test(f));
  const candidates = new Set();
  for (const f of files) {
    const text = await readFile(f, 'utf8');
    for (const token of text.split(/[\s"'`{}]|\$\{/)) if (token) candidates.add(token);
  }
  return compiler.build([...candidates]).replace(/\/\*[\s\S]*?\*\//g, '');
}

async function buildJs(cvEmbed) {
  const result = await esbuild.build({
    entryPoints: [path.join(src, 'main.tsx')],
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    target: ['es2020'],
    jsx: 'automatic',
    loader: { '.css': 'empty' },
    define: { 'process.env.NODE_ENV': '"production"', __CV_EMBED__: JSON.stringify(cvEmbed) },
    legalComments: 'none',
  });
  return result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
}

const data = await readFile(path.join(src, 'data', 'portfolio.ts'), 'utf8');
const cvName = data.match(/url: '([^']+\.pdf)'/)?.[1];
if (!cvName) throw new Error('profile.cv.url not found in src/data/portfolio.ts');
const cvBytes = await readFile(path.join(root, 'public', cvName));

const [css, jsEmbedded, jsHosted, html, favicon] = await Promise.all([
  buildCss(),
  buildJs(cvBytes.toString('base64')),
  buildJs(''),
  readFile(path.join(root, 'index.html'), 'utf8'),
  readFile(path.join(root, 'public', 'favicon.svg'), 'utf8'),
]);

const faviconUri = `data:image/svg+xml,${encodeURIComponent(favicon.trim())}`;
const page = (js) =>
  html
    .replace('href="/favicon.svg"', () => `href="${faviconUri}"`)
    .replace(/\s*<script type="module" src="\/src\/main.tsx"><\/script>/, '')
    .replace('</head>', () => `<style>${css}</style>\n  </head>`) // function form: no $-pattern expansion
    .replace('</body>', () => `<script>${js}</script>\n  </body>`);

await mkdir(path.join(outDir, 'hosted'), { recursive: true });
const embedded = page(jsEmbedded);
await writeFile(path.join(outDir, 'index.html'), embedded);
await writeFile(path.join(outDir, 'hosted', 'index.html'), page(jsHosted));
await writeFile(path.join(outDir, 'hosted', cvName), cvBytes);
console.log(`dist-standalone/index.html  ${(embedded.length / 1024).toFixed(0)} KB (CV embedded)`);
console.log(`dist-standalone/hosted/     index.html + ${cvName}`);
