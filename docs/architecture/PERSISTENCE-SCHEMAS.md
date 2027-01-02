# Inventário de persistência (Phase 1)

Escopo: inventário estático do código atual. Os nomes/campos abaixo são os efetivamente observados no código-fonte; não representam uma inspeção de dados de navegador. Armazenamento Web é associado à origem e ao perfil do navegador, não é sincronização de conta.

## Athena: `localStorage['athena-v3']`

**Responsável:** aplicação Athena em `app.html`; `index.html` também lê e atualiza `appearance` para o tema/tela de login. `app.html` lê JSON com fallback para `{}`, e normaliza arrays ausentes em `favorites`, `reviewDone` e `notes`.

**Campos confirmados em `app.html`:**

| Campo | Forma/uso observado |
|---|---|
| `favorites` | array de IDs de recursos da biblioteca (favoritar/desfavoritar e filtro “Salvos”) |
| `reviewDone` | array de IDs de revisão concluída |
| `notes` | array de `{ id, title, body, updated }`; anotação criada/alterada pelo usuário |
| `appearance` | objeto com `theme` (`light`/`dark`) e `accent` (paleta, fallback `salmao`) |
| `migrated` | sinalizador usado no tratamento de `athena-notes` |

O estado serializado preserva propriedades desconhecidas no nível superior ao carregar e salvar; isso não garante preservação de propriedades desconhecidas dentro de `appearance`. Os handlers de tema e acento substituem esse subobjeto por objetos construídos com `theme` e `accent`. `favorites`, `reviewDone` e preferências de aparência são escolhas do usuário; notas são conteúdo escrito pelo usuário. IDs/revisões referem-se ao conteúdo demonstrativo estático do app, não a um catálogo de conteúdo próprio persistido.

### Legado `athena-notes`

Em `app.html`, se `state.notes` estiver vazio, existir `localStorage['athena-notes']` e `state.migrated` for falso, o conteúdo textual legado é acrescentado como `{id:'legacy', title:'Minha anotação', body:<valor>, updated:Date.now()}` e `migrated` fica `true`. Essa leitura/marcação ocorre em memória; a gravação em `athena-v3` depende de uma chamada posterior a `save()` (não há remoção do item legado nesse trecho). Depois que `migrated` foi salvo como `true`, limpar/remover as notas novas não torna a importar a chave legada: a marca permanece e bloqueia essa importação. Logo, não assumir que a migração sempre foi persistida nem apagar a chave antiga.

`index.html` usa o mesmo `athena-v3` apenas para `appearance`; a gravação mescla o objeto existente, preservando os demais campos. Não há ali migração de `athena-notes`.

## Athena: preferências e PDFs do leitor

**`localStorage['athena-reader-options']` — responsável:** `leitor.js`. É JSON mesclado aos padrões `{paper:'original', speed:'natural'}`; `paper` admite `original`, `warm`, `night`; `speed` admite `natural`, `slow`, `fast`. Valores inválidos são corrigidos apenas na cópia em memória durante abertura; essa correção não regrava automaticamente a chave em localStorage. Preferências são controladas pelo usuário.

**IndexedDB `athena-pdf-library` — responsável:** `leitor.js`; banco aberto na versão 1 e um object store `books`, `keyPath: 'id'`. Registros gravados/atualizados no fluxo observado:

- ao adicionar PDF: `{id, title, file: Blob (application/pdf), added: timestamp, page: 1}`;
- a capa gerada pode acrescentar `cover` (data URL JPEG);
- durante leitura: `page` é atualizado e `bookmarks` é um array de números de página.

O PDF escolhido localmente, título derivado do nome do arquivo, posição e marcadores são dados adicionados pelo usuário/uso. A exclusão explícita remove o registro inteiro. A versão 1 não declara índices no código consultado. `onupgradeneeded` cria o store diretamente; sem tratamento explícito de `VersionError`, migrações posteriores/upgrades não estão documentados aqui.

## Athena → Folio

`folio-bridge.js` abre `athena-pdf-library` na versão 1 e lê `books` (`getAll`); transforma registros cujo `file` é `Blob` em `File`, usando título mais `.pdf`, e encaminha-os a `folio.addFiles`. A ação é apresentada como “Importar da estante anterior”. A ponte não apaga/edita registros Athena: é importação **aditiva e não destrutiva**. Athena e Folio podem, portanto, manter bytes de PDFs correspondentes em stores distintos; não está estabelecida deduplicação por hash do conteúdo nessa ponte, e a importação não é prova de identidade nem substituição do registro original. Verifique PDFs e metadados no destino.

## Folio: IndexedDB da biblioteca

**Responsável:** `folio/js/store.js`. `folio-library`, versão declarada 1. Stores e campos confirmados pelo comentário de esquema e chamadas de escrita:

| Store (keyPath) | Conteúdo observado |
|---|---|
| `books` (`id`) | metadados de livro; documentados: `id,title,author,pages,aspect,size,fileName,addedAt,openedAt,spread,from,cut,bookmarks,look,outline,shelf,shelfName,order`; também `gone` é consultado para itens removidos e `fingerprint`, `wrap`, `source`, `lent` aparecem em fluxos de backup/armazenamento. Campos opcionais variam por fluxo. |
| `files` (`id`) | `{id, blob, src?, srcName?, map?}`: PDF/blob e, para livro criado no Folio, fonte e mapa de linhas; também IDs prefixados de arquivos de dicionário são usados. |
| `covers` (`id`) | `{id, blob}` para capas, IDs `<bookId>|own` para capa escolhida; `{id,note}` para notas pequenas associadas a uma prateleira (`|<name>`). |
| `marks` (`key`) | `{key:"<id>|<page>", bookId, page, strokes[]}`; índice não único `bookId`. |

O inventário de campos segue `store.js`; não afirma que cada campo seja obrigatório. PDFs, livros gerados/importados, capas, anotações/desenhos e arranjo de prateleira são conteúdo criado/adicionado pelo usuário. O código também guarda metadados de livros remotos/embrulhados, sem necessariamente guardar o PDF.

Upgrade observado: abertura na versão 1 cria stores inexistentes e índice `marks.bookId`; em `VersionError`, tenta abrir sem versão para tolerar banco mais novo. Esse caminho abre a versão existente sem executar `onupgradeneeded`; não demonstra compatibilidade semântica com esquemas futuros, apenas evita rejeitar a abertura por versão maior. Não há migração de dados explícita nesse arquivo. Confirmação de chaves, índices e comportamento de upgrades em outras versões exige examinar versões históricas/estado real; este documento não infere além do fonte presente.

## Folio: prateleiras e localStorage

`folio/js/arrange.js` mantém `folio.shelves` como JSON de lista de prateleiras (nomes/ordem e estruturas de organização) e `folio.shelves.at` como timestamp. Itens `books` carregam `shelf`/`shelfName` e opcionalmente `order`, conforme `store.js`. Há também notas pequenas por nome de prateleira no store `covers`, não em `localStorage`. `saveShelves` escreve a cópia local e inicia também `putNote('shelves', ...)` de forma assíncrona, sem aguardar sua conclusão (erros são ignorados); o próprio comentário alerta que uma prateleira salva pouco antes de fechar pode não chegar ao IndexedDB. Assim, a cópia adicional pode ser perdida se o contexto fechar antes da conclusão, embora a gravação localStorage também seja tentada.

Outras famílias `folio.*` confirmadas por busca no código:

- `folio.<key>` genérico, lido/escrito pelas funções de preferência em `folio/js/main.js` (inclui tema e demais preferências roteadas por esse mecanismo);
- `folio.light.v1` (`lighting.js`); `folio.paper.v1`, `folio.wearLiving`, `folio.throughStrong` (`paper.js`); `folio.ink.v1` (`ink.js`);
- `folio.type.v1` (`textbook.js`); `folio.dicts` (`lexicon.js`);
- `folio.byitself` (`putaway.js`); `folio.case` (`bookcase.js`); `folio.binding` (`binding.js`); `folio.candle.min` (`ui-room.js`);
- `folio.tries` (`main.js`) is **sessionStorage**, not localStorage; `folio.shelves` e `folio.shelves.at` (`arrange.js`) are localStorage.

São configurações, escolhas, estado de interface/uso e organização do usuário. O prefixo genérico pode cobrir chaves que não estão enumeradas; o inventário não é uma allowlist. `backup.js` exporta chaves `folio.*` de localStorage, exceto as que casam com `^folio\\.(hint\\.|test)`; não exporta a chave sessionStorage `folio.tries`.

## Folio: caches de texto/páginas

- **`folio-text`**, `folio/js/textstore.js`: abertura solicitada como versão 1; stores `text` (`keyPath:'id'`) e `thumbs` (`keyPath:'key'`). Texto: `{id,v,pages}`, com `v` comparado a constante de formato 2 em memória. Miniaturas: `{key:"<bookId>|<n>", blob}`. O comentário trata ambos como reconstruíveis e tolera falhas de leitura/escrita. Há discrepância entre constante `VERSION=2` e versão passada a `indexedDB.open(NAME, 1)`; isso não comprova upgrade do banco.
- **`folio-pages`**, `folio/js/pagestore.js`: versão 1; store `pages` (`keyPath:'key'`) e índice `at` sobre `at`. Registro gravado: `{key:"<book>|<page>|<height>|<press-or->", at, size, blob}`. O cache é regenerável; limite/evicção é implementado no módulo.

Não são conteúdo primário, mas sua remoção pode causar reprocessamento/recriação e custo/tempo. Versões históricas e migrações além do código presente não estão confirmadas.

## Exportação, riscos e decisões pendentes

**Fato verificado — Folio:** tem exportação ZIP em `folio/js/backup.js`: `library.json` inclui os metadados recebidos, marcas, prateleiras e configurações; PDFs, capas e fontes são incluídos quando disponíveis. A rotina itera `metas` fornecidos pelo chamador (`main.js` passa `this.metas`) e não filtra `gone` no próprio `backup.js`; livros omitidos da lista de entrada, inclusive os soft-deleted caso não façam parte dela, ficam fora. `gone` é um marcador de remoção consultado em fluxos da biblioteca, portanto não se deve assumir que backup inclua livros removidos. Livros sem PDF local podem aparecer sem bytes no backup.

**Fato verificado — Athena:** não há caminho de backup/exportação equivalente identificado para os dados `athena-*`; a ponte de importação apenas copia PDFs para Folio. PDFs e dados do leitor estão no armazenamento local do navegador. **Risco inferido, alto/crítico:** limpeza do armazenamento do site, perda do perfil ou indisponibilidade do dispositivo pode eliminar esses blobs e dados locais sem recuperação confirmada. Mantenha os PDFs originais fora do navegador, em armazenamento externo seguro; isso é uma precaução, não uma afirmação de que existe backup Athena.

**Risco geral inferido:** dados locais podem ficar inacessíveis/perdidos após limpeza de dados do site, remoção do perfil, falha/limite de quota, dispositivo indisponível ou operações de exclusão; não há sincronização remota verificada. Para Folio, a exportação existente inclui o conteúdo elegível descrito acima, mas não implica cobertura de itens fora de `metas` nem garante integridade/restauração. A validação de cobertura efetiva e recuperação permanece pendente.

Consolidação/eliminação de stores, sincronização com servidor, retenção, cobertura de backup e privacidade são decisões pendentes. Este inventário não recomenda migração nem alteração de armazenamento; qualquer ação futura exige validação e aprovação explícita. Não apagar ou consolidar automaticamente qualquer store.

## Referências de fonte

- `app.html:89,92,94,166` — estado/migração, aparência e handlers de tema/acento (substituem `appearance`).
- `index.html:23` — IIFE inline: leitura de `appearance` e toggle que mescla propriedades existentes desse subobjeto antes de salvar `athena-v3`.
- `leitor.js:3-8,14-15,18-20,24-25` — opções, DB, registros, validação em memória, posição e marcadores.
- `folio-bridge.js:11-12` — abertura/leitura do store Athena e importação aditiva via `folio.addFiles`.
- `folio/js/store.js:1-10,15-41,73-89,100-156,173-209` — esquema e operações Folio.
- `folio/js/arrange.js:150-175` — shelves localStorage/timestamp, espelho assíncrono IndexedDB e leitura mais recente.
- `folio/js/textstore.js:1-18,28-64`; `folio/js/pagestore.js:1-23,25-69` — caches.
- `folio/js/main.js:48-58,1174`; `folio/js/backup.js:12-14,16-56,72-135` — preferências, chamada de export com `this.metas` e export/restore.
- `folio/js/{lighting,paper,ink,textbook,lexicon,putaway,bookcase,binding,ui-room}.js` — chaves Folio enumeradas acima.
