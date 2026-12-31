import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const apps = [
  { id: 'paare', name: '99 Fragen für Paare', short: '99 Fragen', color: '#F7F2EA', ink: '#2A2622', accent: '#B0573C' },
  { id: 'human-design', name: 'Human Design Selbstanalyse', short: 'HD Analyse', color: '#F5F4F2', ink: '#18202E', accent: '#0E7F93' }
];
async function files(dir, prefix = '') {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory() ? files(`${dir}/${e.name}`, `${prefix}${e.name}/`) : `${prefix}${e.name}`))).flat().sort();
}
await rm('dist', { recursive: true, force: true });
for (const app of apps) {
  const out = `dist/${app.id}`;
  await mkdir(out, { recursive: true });
  await cp(`apps/${app.id}`, out, { recursive: true });
  await cp('shared', out, { recursive: true });
  const art = app.id === 'paare'
    ? '<rect x="270" y="190" width="484" height="644" rx="30" fill="#FFFDF9"/><rect x="270" y="190" width="22" height="644" fill="#B0573C"/><text x="512" y="574" font-family="Georgia,serif" font-size="236" text-anchor="middle" fill="#2A2622">99</text><path d="M432 675 Q472 640 512 675 Q552 710 592 675" fill="none" stroke="#B0573C" stroke-width="12"/>'
    : '<circle cx="512" cy="512" r="280" fill="none" stroke="#0E7F93" stroke-width="12" stroke-dasharray="16 25"/><path d="M512 286 674 512 512 738 350 512Z" fill="none" stroke="#18202E" stroke-width="20"/><circle cx="512" cy="512" r="30" fill="#18202E"/><circle cx="512" cy="232" r="30" fill="#C42E7C"/><circle cx="512" cy="792" r="30" fill="#0E7F93"/>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${app.color}"/>${art}</svg>`;
  await writeFile(`${out}/icon.svg`, svg);
  for (const size of [32, 180, 192, 512, 1024]) await sharp(Buffer.from(svg)).resize(size, size).removeAlpha().png().toFile(`${out}/${size === 32 ? 'favicon-32' : `icon-${size}`}.png`);
  await writeFile(`${out}/manifest.json`, JSON.stringify({ id: '/', name: app.name, short_name: app.short, lang: 'de', start_url: '/', scope: '/', display: 'standalone', background_color: app.color, theme_color: app.color, icons: [192, 512].map(size => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any maskable' })) }, null, 2));
  if (app.id === 'paare') {
    // CSS screen dimensions and pixel ratios; generate both launch orientations.
    const screens = [[320,568,2],[375,667,2],[414,736,3],[375,812,3],
      [414,896,2],[414,896,3],[390,844,3],[428,926,3],[393,852,3],
      [430,932,3],[402,874,3],[440,956,3],[420,912,3]];
    const links = [];
    for (const [deviceWidth, deviceHeight, ratio] of screens) {
      for (const orientation of ['portrait', 'landscape']) {
        const width = (orientation === 'portrait' ? deviceWidth : deviceHeight) * ratio;
        const height = (orientation === 'portrait' ? deviceHeight : deviceWidth) * ratio;
        const iconSize = 96 * ratio;
        const icon = await sharp(Buffer.from(svg)).resize(iconSize, iconSize).png().toBuffer();
        const filename = `startup-${width}x${height}.png`;
        const title = Buffer.from(`<svg width="${width}" height="${height}"><text x="50%" y="${Math.round(height / 2 + 84 * ratio)}" text-anchor="middle" font-family="Georgia,serif" font-size="${24 * ratio}" fill="${app.ink}">99 Fragen für Paare</text></svg>`);
        await sharp({ create: { width, height, channels: 3, background: app.color } })
          .composite([{ input: icon, left: Math.round((width - iconSize) / 2), top: Math.round(height / 2 - 64 * ratio) }, { input: title }])
          .removeAlpha().png().toFile(`${out}/${filename}`);
        links.push(`<link rel="apple-touch-startup-image" href="/${filename}" media="(device-width: ${deviceWidth}px) and (device-height: ${deviceHeight}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})">`);
      }
    }
    const html = await readFile(`${out}/index.html`, 'utf8');
    await writeFile(`${out}/index.html`, html.replace('<!-- iPhone startup images are added by the build. -->', links.join('\n')));
  }
  const paths = await files(out);
  const hash = createHash('sha256');
  for (const file of paths) { hash.update(file); hash.update(await readFile(`${out}/${file}`)); }
  const cache = `spiellab-${app.id}-${hash.digest('hex').slice(0, 16)}`;
  await writeFile(`${out}/sw.js`, `// Generated from the complete static app. Never cache user data or external requests.\nconst CACHE = ${JSON.stringify(cache)};\nconst PREFIX = ${JSON.stringify(`spiellab-${app.id}-`)};\nconst ASSETS = ${JSON.stringify(['/', ...paths.map(p => '/' + p)])};\nself.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))));\nself.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));\nself.addEventListener('fetch', e => {\n const url = new URL(e.request.url);\n if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.search || !ASSETS.includes(url.pathname)) return;\n if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('/'))); return; }\n e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));\n});\n`);
  await writeFile(`${out}/vercel.json`, JSON.stringify({ framework: null, buildCommand: null, outputDirectory: '.', headers: [{ source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }, { source: '/manifest.json', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }] }, null, 2));
  console.log(`${app.name}: ${paths.length} local assets, cache ${cache}`);
}
