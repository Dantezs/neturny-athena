import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = async (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

// These source-marker checks guard preservation only; they do not execute the page
// or prove that login, navigation, storage, or the Folio integration works.
test('static login preservation markers include same-origin authentication and retained controls', async () => {
  const html = await source('index.html');
  assert.match(html, /<form\b[^>]*\bid="login-form"/);
  assert.match(html, /id="email"[^>]*type="email"[^>]*required/);
  assert.match(html, /id="password"[^>]*type="password"[^>]*required/);
  assert.match(html, /id="toggle-password"/);
  assert.match(html, /id="forgot"/);
  assert.match(html, /id="remember"[^>]*disabled/);
  assert.match(html, /id="demo-info"[^>]*>[\s\S]*?Entre com sua conta/);
  assert.match(html, /fetch\(['"]\/api\/auth\/login['"]/);
  assert.match(html, /credentials:['"]same-origin['"]/);
  assert.match(html, /app\.html\?demo=1/);
  assert.doesNotMatch(html, /localStorage\.(?:setItem|getItem)\([^)]*(?:password|token)/i);
});

test('static app preservation markers retain navigation/library hooks and Folio plus legacy mount points', async () => {
  const html = await source('app.html');
  for (const page of ['dashboard', 'trilhas', 'biblioteca', 'revisoes', 'anotacoes', 'config']) {
    assert.match(html, new RegExp(`data-page="${page}"`));
  }
  assert.match(html, /data-open=/);
  assert.match(html, /\bfunction\s+navigate\s*\(/);
  assert.match(html, /\bfunction\s+renderLibrary\s*\(/);
  assert.match(html, /\bid=["']folio-shelf["']/);
  assert.match(html, /\bid=["']athena-bookshelf["']/);
  assert.match(html, /athenaFolio\??\.mount\(\)/);
});

test('static Folio bridge markers retain same-origin readiness, import, appearance, reading, and close hooks', async () => {
  const bridge = await source('folio-bridge.js');
  assert.match(bridge, /src="folio\/index\.html\?athena=1"/);
  assert.match(bridge, /contentWindow/);
  assert.match(bridge, /child\.folioReady/);
  assert.match(bridge, /folio-ready/);
  assert.match(bridge, /addFiles\(files\)/);
  assert.match(bridge, /syncAppearance\(frame\)/);
  assert.match(bridge, /setWall\(theme\)/);
  assert.match(bridge, /dataset\.mode\s*===\s*['"]reading['"]/);
  assert.match(bridge, /rb-close/);
  assert.match(bridge, /data-folio-close/);
});

test('static storage-name markers retain the expected legacy and Folio store identifiers', async () => {
  const [app, login, bridge, folioStore] = await Promise.all([
    source('app.html'), source('index.html'), source('folio-bridge.js'), source('folio/js/store.js'),
  ]);
  assert.match(app, /\bstorageKey\s*=\s*['"]athena-v3['"]/);
  assert.match(app, /localStorage\.getItem\(['"]athena-notes['"]\)/);
  assert.match(login, /\bkey\s*=\s*['"]athena-v3['"]/);
  assert.match(bridge, /indexedDB\.open\(\s*['"]athena-pdf-library['"]/);
  assert.match(folioStore, /\bDB_NAME\s*=\s*['"]folio-library['"]/);
  assert.match(folioStore, /indexedDB\.open\(\s*DB_NAME\b/);
});
