const test = require('node:test');
const assert = require('node:assert/strict');
const { curriculumAreas } = require('../dist/src/constants/curriculum.js');

test('curriculum declares the seven canonical top-level areas', () => {
  assert.deepEqual(
    curriculumAreas.map(({ title }) => title),
    [
      'Programming Fundamentals',
      'Mathematics',
      'Computer Science',
      'Systems and Software Engineering',
      'Artificial Intelligence',
      'Engineering and Electronics',
      'English',
    ],
  );
});

test('area identifiers are stable unique slugs and details are not fabricated', () => {
  const ids = curriculumAreas.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => /^[a-z]+(?:-[a-z]+)*$/.test(id)));
  assert.ok(curriculumAreas.every(({ modules }) => modules.length === 0));
});
