export type LearningDimension = 'comprehension' | 'explanation' | 'application';

export type KnowledgeStatus = 'completed' | 'not_completed';

export interface Knowledge {
  id: string;
  title: string;
  applicableDimensions: LearningDimension[];
  draft: true;
  curriculumMapping: 'pending';
}

export interface Unit {
  id: string;
  title: string;
  knowledgeIds: string[];
}

export interface Module {
  id: string;
  title: string;
  units: Unit[];
}

export interface CurriculumArea {
  id: string;
  title: string;
  modules: Module[];
}

/** A trail is an ordered set of references, never an owner of knowledge. */
export interface Trail {
  id: string;
  order: number;
  title: string;
  draft: true;
  knowledgeIds: string[];
  areaId: string;
}

export interface KnowledgeProgress {
  knowledgeId: string;
  dimensions: Partial<Record<LearningDimension, boolean>>;
}

// Completion's final pedagogical rule is intentionally pending (plan §6).
export interface DerivedKnowledgeStatus {
  status: KnowledgeStatus;
  ruleDefined: false;
}
