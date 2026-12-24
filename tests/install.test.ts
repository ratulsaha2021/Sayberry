import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { installWay } from '../src/web/install.ts';

const on = (ua: string, x = {}) => installWay({ ua, touch: true, installed: false, offer: false, ...x });
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';

test('each browser gets the way that works there', () => {
  assert.equal(on(ANDROID, { offer: true }), 'ask');
  assert.equal(on(ANDROID), 'android');
  assert.equal(on(IPHONE), 'iphone');
  assert.equal(on(MAC), 'iphone'); // an iPad
  assert.equal(on(MAC, { touch: false }), 'none');
  assert.equal(on(`${IPHONE} [LinkedInApp]/9.31`), 'inside');
  assert.equal(on(ANDROID.replace('K)', 'K; wv)')), 'inside');
  assert.equal(on(ANDROID, { offer: true, installed: true }), 'none');
});

test('the manifest names only pictures that exist', () => {
  const m = JSON.parse(readFileSync('public/manifest.json', 'utf8'));
  for (const x of [...m.icons, ...m.screenshots]) assert.ok(existsSync(`public${x.src}`), x.src);
  assert.ok(m.icons.some((x: { sizes: string }) => x.sizes === '512x512'));
});
