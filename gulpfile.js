const { series, parallel, src, dest } = require('gulp');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const REMOTOS = [
  { proyecto: 'mfe-tablas', env: 'MFE_TABLAS_URL', porDefecto: 'http://localhost:4201' },
  { proyecto: 'mfe-graficos', env: 'MFE_GRAFICOS_URL', porDefecto: 'http://localhost:4202' },
];
const PROYECTOS = ['shell', ...REMOTOS.map((r) => r.proyecto)];

function tarea(nombre, fn) {
  fn.displayName = nombre;
  return fn;
}

function ng(args) {
  return new Promise((resolve, reject) => {
    const bin = path.join(__dirname, 'node_modules', '.bin', process.platform === 'win32' ? 'ng.cmd' : 'ng');
    const proceso = spawn(bin, args, { stdio: 'inherit', shell: process.platform === 'win32' });
    proceso.on('close', (codigo) =>
      codigo === 0 ? resolve() : reject(new Error(`"ng ${args.join(' ')}" terminó con código ${codigo}`)),
    );
  });
}

const limpiar = tarea('limpiar', async () => fs.rmSync(path.join(__dirname, 'dist'), { recursive: true, force: true }));

function luminancia(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((c) => c / 255)
    .map((s) => (s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4))
    .reduce((acc, v, i) => acc + v * [0.2126, 0.7152, 0.0722][i], 0);
}

const contraste = tarea('contraste', async () => {
  const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/pares-contraste.json'), 'utf8'));
  const fallos = [];
  for (const par of config.pares) {
    const [a, b] = [luminancia(par.texto), luminancia(par.fondo)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const ok = ratio >= config.minimoTextoNormal;
    console.log(`${ok ? '✔' : '✘'} ${par.nombre.padEnd(28)} ${par.texto} / ${par.fondo} → ${ratio.toFixed(2)}:1`);
    if (!ok) fallos.push(par.nombre);
  }
  if (fallos.length) throw new Error(`Pares que no cumplen AAA: ${fallos.join(', ')}`);
});

const buildRemotos = parallel(
  ...REMOTOS.map((r) => tarea(`build:${r.proyecto}`, () => ng(['build', r.proyecto]))),
);
const buildShell = tarea('build:shell', () => ng(['build', 'shell']));

const manifiesto = tarea('manifiesto', async () => {
  const contenido = Object.fromEntries(
    REMOTOS.map((r) => [r.proyecto, `${(process.env[r.env] || r.porDefecto).replace(/\/$/, '')}/remoteEntry.js`]),
  );
  const destino = path.join(__dirname, 'dist/shell/browser');
  const carpeta = fs.existsSync(destino) ? destino : path.join(__dirname, 'dist/shell');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'mf.manifest.json'), JSON.stringify(contenido, null, 2));
  console.log('Manifiesto generado:', contenido);
});

const copiarDocumentacion = tarea('copiar:documentacion', () =>
  src(['README.md'], { allowEmpty: true }).pipe(dest('dist/shell')),
);

const serve = parallel(...PROYECTOS.map((p) => tarea(`serve:${p}`, () => ng(['serve', p]))));

const test = series(
  ...PROYECTOS.map((p) =>
    tarea(`test:${p}`, () => ng(['test', p, '--watch=false', '--browsers=ChromeHeadless', '--code-coverage'])),
  ),
);

const BASE_PAGES = (process.env.PAGES_BASE || '/angular-challenge/').replace(/\/?$/, '/');
const URL_PAGES = (process.env.PAGES_URL || 'https://danieldeveloper08.github.io/angular-challenge').replace(/\/$/, '');
const DIST_PAGES = 'dist/pages';

const configurarPages = tarea('pages:configurar', async () => {
  for (const r of REMOTOS) process.env[r.env] = `${URL_PAGES}/${r.proyecto}`;
});

const buildRemotosPages = parallel(
  ...REMOTOS.map((r) =>
    tarea(`pages:build:${r.proyecto}`, () => ng(['build', r.proyecto, `--base-href=${BASE_PAGES}${r.proyecto}/`])),
  ),
);
const buildShellPages = tarea('pages:build:shell', () => ng(['build', 'shell', `--base-href=${BASE_PAGES}`]));

const ensamblarPages = parallel(
  tarea('pages:copiar:shell', () => src('dist/shell/**/*').pipe(dest(DIST_PAGES))),
  ...REMOTOS.map((r) =>
    tarea(`pages:copiar:${r.proyecto}`, () => src(`dist/${r.proyecto}/**/*`).pipe(dest(`${DIST_PAGES}/${r.proyecto}`))),
  ),
);

const finalizarPages = tarea('pages:finalizar', async () => {
  fs.copyFileSync(path.join(__dirname, DIST_PAGES, 'index.html'), path.join(__dirname, DIST_PAGES, '404.html'));
  fs.writeFileSync(path.join(__dirname, DIST_PAGES, '.nojekyll'), '');
  console.log(`Sitio listo en ${DIST_PAGES} para ${URL_PAGES}/`);
});

exports.pages = series(
  limpiar,
  contraste,
  configurarPages,
  buildRemotosPages,
  buildShellPages,
  manifiesto,
  ensamblarPages,
  finalizarPages,
);
exports.limpiar = limpiar;
exports.contraste = contraste;
exports.manifiesto = manifiesto;
exports.build = series(limpiar, contraste, buildRemotos, buildShell, parallel(manifiesto, copiarDocumentacion));
exports.serve = serve;
exports.test = series(contraste, test);
exports.default = exports.build;
