const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { demoKnowledge, demoTrails } = require('../dist/src/constants/curriculum.js');

test('demo knowledge and trail IDs are unique; trails reference canonical knowledge', () => {
  const knowledgeIds = demoKnowledge.map(item => item.id);
  const trailIds = demoTrails.map(item => item.id);
  assert.equal(new Set(knowledgeIds).size, knowledgeIds.length);
  assert.equal(new Set(trailIds).size, trailIds.length);
  for (const trail of demoTrails) {
    assert.equal(trail.draft, true);
    assert.deepEqual([...trail.knowledgeIds].sort(), [...new Set(trail.knowledgeIds)].sort());
    for (const id of trail.knowledgeIds) assert.ok(knowledgeIds.includes(id), `${trail.id} references ${id}`);
  }
});

test('shared knowledge is referenced rather than copied into trails; dimensions and mapping remain unresolved', () => {
  assert.ok(demoTrails.every(trail => !Object.hasOwn(trail, 'knowledge')));
  assert.ok(demoKnowledge.every(item => item.curriculumMapping === 'pending' && item.applicableDimensions.length === 0));
  const source = fs.readFileSync('app.html', 'utf8');
  assert.match(source, /draft até aprovação curricular/);
  assert.match(source, /DEMONSTRAÇÃO \/ PROGRESSO ILUSTRATIVO/);
});
