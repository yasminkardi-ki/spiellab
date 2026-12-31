import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import sharp from 'sharp';
const read = path => readFile(path, 'utf8');

test('all 99 original questions remain available in three chapters', async () => {
  const context = { window: {} };
  vm.runInNewContext(await read('apps/paare/resources/efbec9c6-8833-48f8-89bb-49a5b0215915.js'), context);
  const { CATS, QUESTIONS } = context.window.KARTEN;
  assert.equal(CATS.length, 3);
  for (const chapter of QUESTIONS) assert.equal(chapter.length, 33);
  assert.equal(new Set(QUESTIONS.flat()).size, 99);
  assert.match(QUESTIONS[0][0], /gemeinsamen Leben/);
});

test('existing Human Design engine runs locally with deterministic results', async () => {
  const html = await read('apps/human-design/index.html');
  const engine = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
  const context = { window: {} };
  vm.runInNewContext(engine, context);
  const HD = context.window.HD;
  assert.equal(HD.julianDayUTC(2000, 1, 1, 12), 2451545);
  const result = HD.computeHD(HD.julianDayUTC(1990, 6, 15, 10));
  assert.equal(JSON.stringify(result), JSON.stringify(HD.computeHD(HD.julianDayUTC(1990, 6, 15, 10))));
  assert.ok(result.type);
  assert.ok(result.profile);
  assert.ok(Number.isFinite(result.jdDesign));
});

for (const app of ['paare', 'human-design']) {
  test(`${app}: standalone manifest, icons and complete offline package`, async () => {
    const dir = `dist/${app}`;
    const manifest = JSON.parse(await read(`${dir}/manifest.json`));
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.start_url, '/');
    for (const size of [180, 192, 512, 1024]) {
      const image = await sharp(`${dir}/icon-${size}.png`).metadata();
      assert.equal(image.width, size);
      assert.equal(image.height, size);
      assert.equal(image.hasAlpha, false);
    }
    const html = await read(`${dir}/index.html`);
    assert.match(html, /viewport-fit=cover/);
    assert.match(html, /apple-touch-icon/);
    assert.match(html, /mobile.js/);
    const source = await read(`${dir}/sw.js`);
    const assets = JSON.parse(source.match(/const ASSETS = (.*);/)[1]);
    for (const path of assets) await readFile(`${dir}/${path === '/' ? 'index.html' : path}`);
    assert.ok(assets.includes('/mobile.css'));
    assert.ok(assets.includes('/mobile.js'));
    const listeners = {};
    const requests = [];
    const context = {
      URL,
      self: { location: { origin: 'https://preview.example' }, addEventListener: (event, handler) => { listeners[event] = handler; } },
      caches: { match: async path => ({ cached: path }), open: async () => ({ addAll: async items => requests.push(...items) }) },
      fetch: async () => { throw new Error('offline'); }
    };
    vm.runInNewContext(source, context);
    let install;
    listeners.install({ waitUntil(p) { install = p; } });
    await install;
    assert.equal(requests.length, assets.length);
    let response;
    listeners.fetch({ request: { url: 'https://preview.example/', method: 'GET', mode: 'navigate' }, respondWith(p) { response = p; } });
    assert.equal((await response).cached, '/');
    for (const url of ['https://third-party.example/', 'https://preview.example/?birth=private', 'https://preview.example/api/private']) {
      listeners.fetch({ request: { url, method: 'GET' }, respondWith() { assert.fail('must not cache unrelated or private requests'); } });
    }
  });
}


test('pair app: iPhone startup images match their screen media and are cached', async () => {
  const dir = 'dist/paare';
  const html = await read(`${dir}/index.html`);
  const source = await read(`${dir}/sw.js`);
  const assets = JSON.parse(source.match(/const ASSETS = (.*);/)[1]);
  const links = [...html.matchAll(/<link rel="apple-touch-startup-image" href="([^"]+)" media="\(device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d+)\) and \(orientation: (portrait|landscape)\)">/g)];
  assert.equal(links.length, 26);
  for (const [, path, w, h, scale, orientation] of links) {
    const image = await sharp(`${dir}${path}`).metadata();
    assert.equal(image.width, Number(orientation === 'portrait' ? w : h) * scale);
    assert.equal(image.height, Number(orientation === 'portrait' ? h : w) * scale);
    assert.equal(image.hasAlpha, false);
    assert.ok(assets.includes(path));
  }
});
