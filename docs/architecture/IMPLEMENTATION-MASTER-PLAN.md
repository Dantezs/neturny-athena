

# Athena — Implementation Master Plan

**Status:** Active  
**Purpose:** Single source of truth for implementation decisions, architecture, priorities and project progress.

## 1. Mission

Evolve the existing Athena project into a complete, persistent and functional learning platform.

**Do not rebuild the project from scratch.** The current application is the foundation. Preserve its visual identity, existing interface, working features and integrations while progressively connecting everything to a coherent domain model and backend.

The objective is to finish the actual product, not create another prototype.

## 2. Existing Project — Preserve and Evolve

The project already contains substantial implementation.

| Component | Current status | Required direction |
|---|---|---|
| Login | Implemented | Preserve interface; integrate real authentication |
| Dashboard | Implemented, partially demonstrative | Connect to real user data |
| Trails | Implemented, demonstrative data | Connect to canonical curriculum |
| Library | Implemented | Integrate with real learning materials |
| Reviews | Implemented, demonstrative data | Connect to review system |
| Notes | Implemented, local persistence | Integrate with backend |
| Settings | Implemented | Persist user preferences |
| Folio | Existing application integrated | Preserve its functionality and identity |
| PDF reader | Existing implementation | Preserve compatibility and stored data |

Existing files and integrations must be inspected before modification.

### Non-negotiable preservation rules

- Preserve the existing interface and visual identity, including the login screen.
- Do not replace existing screens with generic templates.
- Do not recreate Folio, its 3D bookshelf or its PDF reader.
- Do not remove working functionality simply because it is not yet connected to the backend.
- Do not discard existing local data.
- Avoid unnecessary dependencies and architectural rewrites.
- New interface elements are allowed when required by actual product functionality, but must follow the existing design system.
- Any replacement or removal must have a documented technical justification and migration strategy.

## 3. Product Architecture

The platform must separate canonical knowledge from learning paths.

### 3.1 Canonical curriculum

Hierarchy:

`Area → Module → Unit → Knowledge`

Initial areas:

1. Programming Fundamentals
2. Mathematics
3. Computer Science
4. Systems and Software Engineering
5. Artificial Intelligence
6. Engineering and Electronics
7. English

The curriculum must support future expansion without requiring structural redesign.

### 3.2 Knowledge

Knowledge is the central learning entity.

- A knowledge item may belong to multiple units or contexts.
- Knowledge must never be duplicated merely because it appears in multiple learning paths.
- Progress belongs to the canonical knowledge item.
- All references to the same knowledge share the same progress and history.

### 3.3 Trails

Trails are independent, ordered learning paths.

- A trail references canonical knowledge IDs.
- Trails do not own or duplicate knowledge.
- A trail may combine knowledge from different areas.
- Multiple trails may reference the same knowledge.
- Completing knowledge in one trail must update its status everywhere.

### 3.4 Learning dimensions

Knowledge uses three dimensions:

- Comprehension
- Explanation
- Application

Only applicable dimensions should be considered.

Knowledge status is binary:

- `completed`
- `not_completed`

Completion is derived from the applicable dimensions. It must not be represented as an arbitrary percentage.

Module and trail progress may be calculated as percentages based on their associated knowledge.

Prerequisites are informational and non-blocking. Do not implement forced locks or a `locked` status.

## 4. Backend and Persistence

Implement a real backend instead of relying on demonstrative data or browser-only persistence.

Preferred baseline:

- Backend: Node.js + Fastify
- Language: TypeScript
- Database: PostgreSQL
- ORM: Prisma
- API: REST
- Authentication: secure session-based or token-based authentication, with appropriate password hashing and session management.

The architecture must provide:

- User accounts and authentication.
- User-specific data isolation.
- Curriculum and trail management.
- Knowledge progress and learning history.
- Material and activity records.
- Notes, favorites and reviews.
- XP ledger and achievements.
- User preferences.
- Database migrations and backups.

Use clear domain boundaries and validation contracts.

Never trust client-side data for authorization, XP calculations or completion decisions.

## 5. Authentication

The existing login screen is part of the product and must be preserved.

Implementation requirements:

1. Inspect the current login implementation and identify its existing behavior.
2. Preserve its layout, visual elements and interactions.
3. Connect it to the authentication backend.
<<<<<<< HEAD
4. Implement secure login flows; public registration is closed by decision.
   Initial user provisioning is admin-only and remains pending (no CLI yet).
=======
4. Implement secure login; public self-service registration is explicitly closed.
>>>>>>> auth-ui
5. Add session persistence and logout.
6. Protect authenticated routes and user-specific resources.
7. Handle invalid credentials, expired sessions and network errors.
8. Provide appropriate loading and feedback states without redesigning the screen.

Do not implement a second login interface or duplicate authentication logic.

## 6. Learning Engine

Implement the actual learning lifecycle:

- Knowledge dimensions and completion.
- Materials and learning evidence.
- Activities and exercises.
- Completion history.
- XP calculation and ledger.
- Module grades and achievements.

Existing domain rules from previous project work may be reused only after verifying their availability and compatibility.

Do not invent unresolved pedagogical rules. Record them as pending decisions.

## 7. Library and Folio

Folio is an existing application, not a feature to recreate.

Preserve:

- 3D bookshelf.
- PDF reader.
- File import.
- Existing Folio interface.
- Existing Athena/Folio communication bridge.
- Existing document storage.

The project currently has separate IndexedDB databases. Before modifying storage:

1. Inspect both implementations.
2. Document their schemas and responsibilities.
3. Identify shared and duplicated data.
4. Design a migration strategy if consolidation is justified.
5. Preserve user documents, bookmarks, reading positions and preferences.

Do not delete or overwrite existing storage without a verified migration and recovery strategy.

## 8. Dashboard and Productivity

Replace demonstrative values with data derived from the real system.

Dashboard should eventually display:

- Learning progress.
- Active trails.
- Recent activity.
- Knowledge completed.
- Review schedule.
- XP and grades.
- Study statistics.

Connect notes, favorites, reviews and preferences to persistent user data.

Implement spaced repetition only after defining and documenting its final rules.

## 9. Implementation Phases

Execute sequentially, but avoid unnecessary delays between phases.

### Phase 1 — Foundation

- Audit the complete current project.
- Identify actual implemented functionality.
- Document architecture and dependencies.
- Establish modular structure and TypeScript contracts.
- Configure build, lint, type checking and tests.
- Preserve the existing interface, login and Folio integration.

### Phase 2 — Domain and Curriculum

- Implement canonical curriculum entities.
- Implement areas, modules, units and knowledge.
- Implement independent trails and knowledge references.
- Implement shared knowledge progress.
- Validate relationships and domain invariants.

### Phase 3 — Backend and Authentication

- Configure PostgreSQL and Prisma.
- Implement migrations and API structure.
- Implement authentication and authorization.
- Connect the existing login screen.
- Implement user-specific persistence.

### Phase 4 — Learning Engine

- Implement dimensions and completion rules.
- Implement materials, evidence and activities.
- Implement completion history.
- Implement XP ledger and grades.
- Add domain tests.

### Phase 5 — Library and Folio

- Integrate learning materials with the existing library.
- Preserve Folio and its reader.
- Connect material metadata to the backend.
- Evaluate IndexedDB migration without data loss.

### Phase 6 — Productivity

- Connect reviews, notes and favorites.
- Implement spaced repetition.
- Add study history and project tracking.

### Phase 7 — Interface Integration

- Connect Dashboard, Trails, Library, Reviews, Notes and Settings to real data.
- Remove demonstrative data only after equivalent functionality works.
- Implement loading, empty, success and error states.
- Preserve the existing design.

### Phase 8 — Launch

- Security review.
- Integration and end-to-end tests.
- Performance optimization.
- Deployment configuration.
- Backups and recovery procedures.
- Documentation.

## 10. Agent Delegation

Use actual subagent execution through OpenCode `task` calls.

Do not merely announce that agents are working or describe hypothetical delegation.

Required responsibilities:

- **Explorer:** inspect existing code, integrations and implementation gaps.
- **Architect:** define contracts, boundaries, dependencies and technical decisions.
- **Implementer:** execute assigned implementation tasks.
- **Reviewer:** independently inspect changes and identify regressions.
- **Tester:** run tests, type checking, lint and integration validation.

Delegation rules:

1. Break work into bounded, independently verifiable tasks.
2. Delegate exploration and architectural review in parallel when possible.
3. Assign implementation only after relevant findings are available.
4. Avoid simultaneous modifications to the same files.
5. Require reviewers and testers to inspect actual changes.
6. Resolve critical findings before proceeding.
7. Report which agents actually executed tasks and their results.

The orchestrator must coordinate execution, not centralize all implementation.

## 11. Quality Requirements

Every phase must:

- Preserve existing working functionality.
- Include appropriate automated tests.
- Maintain TypeScript correctness.
- Avoid duplicated business logic.
- Validate input and enforce authorization.
- Document important architectural decisions.
- Update this master plan with actual progress.

Never mark a task complete based only on code generation. Verify it through execution.

## 12. Execution Rules

- Inspect before modifying.
- Reuse before recreating.
- Preserve before replacing.
- Prefer incremental changes over rewrites.
- Do not introduce speculative abstractions.
- Do not silently change established domain rules.
- Record unresolved decisions.
- Never remove user data or perform destructive migrations without approval.
- Do not commit or push without explicit authorization.

## 13. Current Progress Tracking

### Phase 1 — Foundation
**Status:** `in_progress`
**Verificação desta entrega:**
- Corrigido `tsconfig.json`: inclui somente `src/**/*.ts`; não tenta compilar HTML/CSS nem código Folio.
- Scripts honestos: `build` compila TypeScript, `typecheck` valida sem emitir, `dev` serve os arquivos estáticos, testes usam o runner nativo do Node.
- ESLint limitado aos testes JS; não possui parser TS. Sem autofix de legado.
- `src/types/domain.ts` e `src/types/api.ts` definem contratos mínimos. Status é binário, sem `locked`; a regra pedagógica de conclusão continua explicitamente indefinida.
- `src/constants/curriculum.ts` declara as sete áreas, sem inventar módulos ou conhecimentos.
- Testes cobrem cardinalidade, nomes e IDs das áreas e ausência de detalhes inventados.
- `LAYOUT.md` descreve apenas o estado verificado.

**Arquivos alterados/criados:** `package.json`, `package-lock.json`, `tsconfig.json`,
`.eslintrc.cjs`, `LAYOUT.md`, este plano; novos `src/types/domain.ts`,
`src/types/api.ts`, `src/constants/curriculum.ts`, `tests/curriculum.test.cjs`.
TypeScript foi adicionado como devDependency para viabilizar compilação e typecheck reais.

**Validações executadas:** `npm run typecheck` passou; `npm run build` passou;
`npm test` passou (2/2); `npm run lint` passou. `PORT=8019 npm run dev` foi
iniciado e `curl` confirmou `/` e `/app.html` com sucesso. A primeira tentativa
na porta 8000 encontrou serviço preexistente (`EADDRINUSE`); revalidado em 8019.
O checkout agora tem `.git`, mas `git ls-files` está vazio e os arquivos estão
todos untracked; não há baseline rastreado para `git diff`. Após a substituição
do servidor estático pelo Fastify, o ciclo abaixo confirmou novamente as rotas.

**Pendências:** inventariar o restante da fundação, adicionar parser TS ao lint
se/ quando justificado, detalhar currículo com fonte validada, definir regra de
conclusão e trilhas; não há backend, autenticação ou integração de UI.

### Phase 2 — Domain and Curriculum
**Status:** `in_progress` — contratos iniciais e sete áreas criados; módulos,
unidades, conhecimentos, trilhas e validação de relações ainda pendentes.

### Phase 3 — Backend and Authentication
**Status:** `in_progress` — scaffold e fluxo auth básico implementados; não concluída.

**Implementado nesta entrega:**
- Fastify app factory, configuração validada, health, páginas/ativos same-origin
  (`/`, `/app.html`, `/folio/`, leitor e bridge) e shutdown gracioso.
- `User` e `Session` Prisma; email normalizado no app e constraint SQL; migration
  gerada/validada, nunca aplicada. Session guarda SHA-256 de token aleatório.
<<<<<<< HEAD
- Cadastro público fechado, provisionamento inicial admin-only pendente (sem
  CLI), login/logout/me, Argon2id,
=======
- Auto-cadastro público permanentemente fechado (rota removida e sem opção de
  configuração), login/logout/me no backend, Argon2id,
>>>>>>> auth-ui
  falha genérica, cookies HttpOnly/SameSite=Lax/Secure em produção, expiração
  configurável, rate limiting e verificação exata de Origin nas mutações.
- Repository contract + adapter Prisma e testes HTTP com repository fake,
  sem alegar teste de persistência PostgreSQL.
- O formulário de login em `index.html` chama a API e apresenta estados de
  carregamento/erro; `/app.html` exige sessão, com exceção explícita da demo
  `?demo=1`. Logout existe no backend, mas logout UI e autorização geral de
  todas as rotas/telas ainda não estão implementados. Stores locais não foram
  alterados.

**Slice server-side seguinte — notas e aparência (sem integração de UI):**
- Adicionados modelos Prisma `AthenaNote` e `UserPreferences` e migration
  versionada `20270102000000_user_notes_preferences`; migration não aplicada.
- Repository Prisma + contrato/service e rotas Fastify autenticadas:
  notas CRUD e leitura/gravação de tema/acento. Owner sempre vem da sessão,
  notas e preferências são isoladas por usuário, com validação de esquema e
  limites de payload.
- Testes Fastify inject com repository fake cobrem sessão ausente, isolamento,
  CRUD, tentativa de owner fornecido pelo cliente, validação e preferências.
- A UI segue usando localStorage e não chama estes endpoints. Não há importação
  automática, migração de dados locais nem envio/armazenamento de PDFs; eventual
  migração local é opt-in numa fase separada. Nenhuma regra de reviews/XP criada.
- A validação PostgreSQL continua pendente; migration não foi aplicada e Docker
  não foi iniciado.

**Arquivos:** novos `server/{app,env,main,auth-repository,prisma-auth-repository}.ts`,
`prisma/schema.prisma`, `prisma/migrations/20270101000000_initial_auth/migration.sql`,
`prisma/migrations/migration_lock.toml`, `tests/backend.test.cjs`,
`.gitignore`, `docs/development/BACKEND.md`; `package.json`/lock, tsconfig,
LAYOUT e este plano atualizados. Documentos existentes e de outras entregas:
`docs/development/LOCAL-POSTGRES.md` (Compose local; URL coincide com a
expectativa do servidor), `docs/architecture/PERSISTENCE-SCHEMAS.md` (lido,
stores preservados) e `docs/architecture/PENDING-DECISIONS.md` (lido; nenhuma
decisão pendente foi assumida).

**Validações:** `npm run db:generate`, `npm run typecheck`, `npm run build`,
`npm test` (13/13: domínio 2/2, backend 7/7, preservação 4/4), `npm run lint`,
`DATABASE_URL=<URL local documentada> npx prisma validate`; Fastify real foi
iniciado e `curl` confirmou `/health`, `/`, `/app.html` e `/folio/index.html`.
O teste de preservação usa marcadores estáticos de fonte, não é behavioral/E2E.
PostgreSQL não foi iniciado e migration não foi aplicada; consultas/transactions
do adapter Prisma aguardam integração com serviço local.

**Limitações/pendências:** cadastro público está decidido fechado. Provisionamento
de usuário é admin-only; provisionamento inicial ainda depende de ferramenta/CLI
se não houver mecanismo operacional existente (não implementado nesta entrega).
Auditoria `npm audit --omit=dev` encontrou 6
vulnerabilidades transitivas (4 high, 2 moderate; correção sugerida implica
upgrade major do Prisma/plugin e não foi aplicada). Não houve validação em
<<<<<<< HEAD
PostgreSQL real. Cadastro público está decidido fechado e não existe rota no
app; provisionamento inicial é admin-only e ainda não tem CLI. Recovery e
política de renovação seguem decisões pendentes.
`app.html` continua acessível sem sessão e o formulário login é demo.
=======
PostgreSQL real. Cadastro público permanece fechado; provisionamento inicial
de usuário é pendente/admin-only (CLI não aprovada nem implementada). Recovery
e política de renovação seguem pendentes. `app.html?demo=1` permanece aberto
por decisão explícita; o logout UI e proteção geral da aplicação também seguem
pendentes.
>>>>>>> auth-ui
Sincronização/importação de stores é opt-in futuro; não tocar em localStorage/
IndexedDB, migração de conta, XP, repetição espaçada ou upload de PDF nesta fase.

### Phase 4 — Learning Engine
**Status:** `pending`

### Phase 5 — Library and Folio
**Status:** `pending`

### Phase 6 — Productivity
**Status:** `pending`

### Phase 7 — Interface Integration
**Status:** `pending`

### Phase 8 — Launch
**Status:** `pending`

## 14. Immediate Directive

Start with Phase 1, using the current project as the source of truth.

Perform a complete audit of the actual codebase, including the newly implemented login screen.

Then:

1. Have Explorer inspect the existing implementation.
2. Have Architect evaluate the architecture and migration strategy.
3. Compare both findings and establish the implementation sequence.
4. Identify existing features that can already be connected instead of rebuilt.
5. Begin implementation of the highest-priority foundation tasks.
6. Update this document as work progresses.

**The goal is a finished Athena, not another prototype, another rewrite or an endless sequence of audits.**

