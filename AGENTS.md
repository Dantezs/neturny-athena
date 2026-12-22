# Neturny Athena - Documentação de Arquitetura e Diretrizes (AGENTS.md)

## Propósito e Visão
O **Neturny Athena** é uma plataforma de aprendizado em tecnologia voltada para organizar e acompanhar a formação de estudantes e desenvolvedores. 

O principal diferencial da plataforma é conectar conhecimentos por meio de pré-requisitos e trilhas recomendadas, sem impedir que o usuário explore assuntos livremente.

### Visão Futura:
- Dashboard interativo de progresso e atividades.
- Trilhas de aprendizado personalizadas.
- Biblioteca integrada de livros, cursos e documentações.
- Leitor de PDF com anotações.
- Resumos, exercícios e materiais complementares.
- IA tutora integrada ao ambiente de estudo.

---

## Decisões Arquiteturais e Diretrizes de Desenvolvimento

1. **Arquitetura Modular por Funcionalidades:**
   - O projeto é organizado de forma modular, mantendo separação clara entre as responsabilidades sem abstrações ou camadas desnecessárias.
   
2. **Estrutura de Pastas Oficial (`src/`):**
   - `app/`: Configuração raiz da aplicação (App.tsx, roteamento raiz, etc.).
   - `components/ui/`: Componentes de interface primitivos e reutilizáveis (botões, cards, etc.).
   - `features/`: Módulos funcionais e de domínio isolados (ex: `dashboard`, `trails`, `library`). Cada feature gerencia seus próprios componentes específicos, tipos e hooks.
   - `content/`: Arquivos estáticos de conteúdo educacional (livros, trilhas, módulos, exercícios).
   - `domain/`: Tipos centrais, entidades de domínio e regras de negócio puras (ex: verificação de pré-requisitos).
   - `lib/`: Utilitários globais essenciais (ex: função `cn` do Tailwind/clsx).

3. **Simplicidade e Separação de Preocupações:**
   - **Sem serviços de API ou gerenciamento de estado global complexo** nesta fase inicial.
   - **Sem persistência local (como Dexie.js ou IndexedDB)** por enquanto; a persistência será introduzida em etapas futuras.
   - **Conteúdo educacional estrito:** O conteúdo educacional (imutável/estático) mantido estritamente separado dos dados de progresso do usuário.

4. **Stack Tecnológica:**
   - React 19 + TypeScript + Vite.
   - Tailwind CSS (v4) com `@tailwindcss/vite`.
   - React Router para navegação baseada em rotas.
   - Lucide React para iconografia.

5. **Identidade Visual e Elementos Gráficos:**
   - Paleta: fundo `#070908`, superfícies `#0d1110`, bordas `#1a231f`, destaque verde limão `#b4f342`, texto `#f3f4f6`, secundário `#738079`.
   - Tipografia: `Space Grotesk` (texto e títulos) e `IBM Plex Mono` (rótulos técnicos/HUD).
   - Elementos gráficos (lua, órbitas, diagramas isométricos) implementados em SVG/CSS, sem Three.js/WebGL.
   - Layout responsivo desde o início.
   - Dados de demonstração são temporários e não representam dados reais.
