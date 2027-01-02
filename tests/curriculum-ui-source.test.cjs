const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/constants/curriculum.json'), 'utf8'));
const html = fs.readFileSync(path.join(__dirname, '../app.html'), 'utf8');
const { validateCurriculum } = require('../dist/src/constants/curriculum.js');

test('UI consumes the canonical curriculum source and preserves trail and knowledge order', () => {
  assert.match(html, /import curriculum from '\.\/src\/constants\/curriculum\.json'/);
  assert.match(html, /const courses=curriculum\.trails\.map/);
  assert.match(html, /const resources=curriculum\.knowledge\.map/);
  assert.deepEqual(source.trails.map(({ id, order, areaId }) => [id, order, areaId]), [
    ['trail-programming-fundamentals', 1, 'programming-fundamentals'],
    ['trail-mathematics', 2, 'mathematics'],
    ['trail-computer-science', 3, 'computer-science'],
    ['trail-systems-software-engineering', 4, 'systems-software-engineering'],
    ['trail-artificial-intelligence', 5, 'artificial-intelligence'],
    ['trail-engineering-electronics', 6, 'engineering-electronics'],
    ['trail-english', 7, 'english'],
  ]);
  assert.deepEqual(source.trails.every(trail => trail.knowledgeIds.length === 0), true);
  assert.deepEqual(source.trails.every(trail => typeof trail.areaId === 'string'), true);
  assert.deepEqual(source.knowledge.map(item => item.id), [
    'knowledge-js-variables-types', 'knowledge-react-components', 'knowledge-ts-types',
    'knowledge-js-functions-scope', 'knowledge-react-state', 'knowledge-js-dom',
  ]);
  const knowledgeIds = source.knowledge.map(item => item.id);
  const sections = {
    knowledgePresentation: html.slice(html.indexOf('const knowledgePresentation='), html.indexOf('const resources=')),
    knowledgeMeta: html.slice(html.indexOf('const knowledgeMeta='), html.indexOf('const articleDetails=')),
    articleDetails: html.slice(html.indexOf('const articleDetails='), html.indexOf('function showResource')),
  };
  for (const [mapName, section] of Object.entries(sections)) {
    assert.ok(section.length > 0, `${mapName} map exists`);
    const mapIds = [...section.matchAll(/'([^']+)':\{/g)].map(([, id]) => id);
    assert.deepEqual([...mapIds].sort(), [...knowledgeIds].sort(), `${mapName} covers canonical knowledge IDs`);
  }
  validateCurriculum(source);
  assert.match(html, /libraryTracks=courses\.map/);
});

test('runtime validator rejects duplicate IDs, invalid ordering, and broken references', () => {
  const clone = () => structuredClone(source);
  const duplicate = clone();
  duplicate.knowledge.push({ ...duplicate.knowledge[0] });
  assert.throws(() => validateCurriculum(duplicate), /duplicate knowledge ID/);
  const badOrder = clone();
  badOrder.trails[1].order = 4;
  assert.throws(() => validateCurriculum(badOrder), /order/);
  const badReference = clone();
  badReference.trails[0].knowledgeIds.push('missing');
  assert.throws(() => validateCurriculum(badReference), /unknown knowledge/);
  const badUnitReference = clone();
  badUnitReference.areas[0].modules.push({ id: 'm', title: 'M', units: [{ id: 'u', title: 'U', knowledgeIds: ['missing'] }] });
  assert.throws(() => validateCurriculum(badUnitReference), /unknown knowledge/);
});
