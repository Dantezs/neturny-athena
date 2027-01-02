const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');

test('dashboard HTML keeps demo values labelled and provides summary states', () => {
  assert.match(app, /data-demo-value="studyMinutes"/);
  assert.match(app, /data-demo-value="completedKnowledge"/);
  assert.match(app, /data-demo-value="xpTotal"/);
  assert.match(app, /demonstração/);
  assert.match(app, /Carregando resumo real/);
  assert.match(app, /Não foi possível carregar ou interpretar o resumo/);
  assert.match(app, /data-metric-unavailable/);
  assert.match(app, /valores demonstrativos continuam identificados/);
  assert.match(app, /getDashboardSummary\(\)/);
  assert.match(app, /if\(!window\.__athenaFolioMounted\)/);
  assert.match(app, /replaceWith\(folioShelf\)/);
  assert.doesNotMatch(app, /Resumo real carregado\./);
  assert.match(app, /Fonte ainda não implementada/);
  assert.match(app, /Regra pendente/);
  assert.match(app, /Sem dados/);
  assert.match(app, /getDashboardSummary\(\)/);
  assert.doesNotMatch(app, /localStorage\.(?:setItem|getItem)\([^)]*token/i);
});

test('typed same-origin dashboard client requests JSON with same-origin credentials', async () => {
  const { getDashboardSummary } = require('../dist/src/client/dashboard.js');
  let request;
  const summary = { generatedAt: '2027-01-01T00:00:00.000Z', metrics: { studyMinutes: { status: 'unavailable', reason: 'no_data' } } };
  const result = await getDashboardSummary(async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ data: summary }) };
  });
  assert.equal(request.url, '/api/dashboard/summary');
  assert.equal(request.options.method, 'GET');
  assert.equal(request.options.credentials, 'same-origin');
  assert.equal(request.options.headers.Accept, 'application/json');
  assert.deepEqual(result, summary);
});

test('typed dashboard client rejects unsuccessful responses', async () => {
  const { getDashboardSummary } = require('../dist/src/client/dashboard.js');
  await assert.rejects(
    getDashboardSummary(async () => ({ ok: false, status: 503 })),
    /503/,
  );
});
