import type { CurriculumArea, Knowledge, Trail } from '../types/domain';
import source from './curriculum.json';

export function validateCurriculum(value: unknown): asserts value is {
  areas: CurriculumArea[];
  knowledge: Knowledge[];
  trails: Trail[];
} {
  const fail = (message: string): never => { throw new Error(`Invalid curriculum: ${message}`); };
  if (!value || typeof value !== 'object') fail('expected an object');
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.areas) || !Array.isArray(data.knowledge) || !Array.isArray(data.trails)) {
    fail('areas, knowledge, and trails must be arrays');
  }
  const areas = data.areas as unknown[];
  const knowledge = data.knowledge as unknown[];
  const trails = data.trails as unknown[];
  const uniqueIds = (items: unknown[], label: string): Set<string> => {
    const ids = new Set<string>();
    for (const item of items) {
      if (!item || typeof item !== 'object' || typeof (item as any).id !== 'string') fail(`${label} entries need string IDs`);
      const id = (item as { id: string }).id;
      if (ids.has(id)) fail(`duplicate ${label} ID "${id}"`);
      ids.add(id);
    }
    return ids;
  };
  const knowledgeIds = uniqueIds(knowledge, 'knowledge');
  uniqueIds(areas, 'area');
  areas.forEach((area: any) => {
    if (!Array.isArray(area.modules)) fail(`area "${area.id}" modules must be an array`);
    uniqueIds(area.modules, `module in area "${area.id}"`);
    area.modules.forEach((module: any) => {
      if (!Array.isArray(module.units)) fail(`module "${module.id}" units must be an array`);
      uniqueIds(module.units, `unit in module "${module.id}"`);
      module.units.forEach((unit: any) => {
        if (!Array.isArray(unit.knowledgeIds)) fail(`unit "${unit.id}" knowledgeIds must be an array`);
        unit.knowledgeIds.forEach((id: unknown) => {
          if (typeof id !== 'string' || !knowledgeIds.has(id)) fail(`unit "${unit.id}" references unknown knowledge "${String(id)}"`);
        });
      });
    });
  });
  uniqueIds(trails, 'trail');
  const areaIds = new Set(areas.map((area: any) => area.id));
  const orders = new Set<number>();
  trails.forEach((trail: any) => {
    if (!Number.isInteger(trail.order) || trail.order < 1 || orders.has(trail.order)) fail(`trail "${trail.id}" has invalid or duplicate order`);
    orders.add(trail.order);
    if (!Array.isArray(trail.knowledgeIds)) fail(`trail "${trail.id}" knowledgeIds must be an array`);
    trail.knowledgeIds.forEach((id: unknown) => {
      if (typeof id !== 'string' || !knowledgeIds.has(id)) fail(`trail "${trail.id}" references unknown knowledge "${String(id)}"`);
    });
    if (typeof trail.areaId !== 'string' || !areaIds.has(trail.areaId)) fail(`trail "${trail.id}" references unknown area "${String(trail.areaId)}"`);
  });
  if ([...orders].some((order, index) => !orders.has(index + 1)) || orders.size !== trails.length) {
    fail('trail order must be contiguous starting at 1');
  }
}

validateCurriculum(source);

/** Canonical top-level curriculum areas; detailed modules remain to be authored. */
export const curriculumAreas: readonly CurriculumArea[] = source.areas;

/** Existing article content only; curriculum placement and dimensions remain unresolved. */
export const demoKnowledge: readonly Knowledge[] = source.knowledge;

/** Demonstration trails reference canonical knowledge; order is explicit and stable. */
export const demoTrails: readonly Trail[] = source.trails;
