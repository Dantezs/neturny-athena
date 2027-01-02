# Backend local — fundação inicial

Este servidor Fastify é uma fundação de desenvolvimento, não um deployment
production-ready. O formulário de login em `index.html` autentica pelo backend,
e `/app.html` exige sessão (exceto a rota explícita de demonstração
`/app.html?demo=1`). Não há CORS aberto.

## Configuração

Variáveis obrigatórias/aceitas:

- `DATABASE_URL`: URL PostgreSQL Prisma, por exemplo a URL local descrita em
  `LOCAL-POSTGRES.md` (`postgresql://athena_dev:athena_dev_password@127.0.0.1:5432/athena_dev?schema=public`).
- `HOST` (padrão `127.0.0.1`), `PORT` (padrão `8000`), `NODE_ENV`
  (`development`, `test` ou `production`).
- `PUBLIC_ORIGIN` (padrão `http://127.0.0.1:<PORT>`); mutações autenticadas
  exigem Origin exatamente correspondente.
<<<<<<< HEAD
=======
- Cadastro público está decidido fechado: `/api/auth/register` não existe e
  nenhum valor de ambiente ou configuração do servidor pode habilitá-lo.
  Provisionamento de usuários é admin-only por `npm run admin:create-user`
  (executa build antes de rodar). Defina `DATABASE_URL` no ambiente; informe
  email como argumento opcional ou no prompt e digite a senha no prompt sem
  eco. Nunca passe senha por argumento ou variável de ambiente. Duplicatas
  falham sem alterar conta existente; o comando não lê `.env`.
>>>>>>> auth-ui
- `SESSION_TTL_SECONDS` é limitado a 300–2592000; padrão temporário: 86400
  (24 horas). “Manter conectado”/renovação e recuperação de senha não existem.

Inicialização: `npm run db:generate`, `npm run build`, exportar variáveis e
`npm run dev`. Health check: `/health`. As páginas existentes ficam em `/` e
`/app.html`; Folio permanece em `/folio/`.

## Banco e segurança

O schema e a migration inicial estão em `prisma/`. A migration foi gerada e
validada, mas não aplicada a nenhum banco. Não há migração automática nem
alteração nos stores locais. A camada Prisma é o adapter de produção; os testes
HTTP usam repository fake em memória, não simulam operação PostgreSQL.

Tokens de sessão aleatórios são enviados apenas em cookie HttpOnly, SameSite
Lax, Secure sob `NODE_ENV=production`; somente SHA-256 do token é persistido.
<<<<<<< HEAD
Senhas usam Argon2id. Cadastro público está permanentemente fechado no app; não
há endpoint nem configuração que o reabra. O provisionamento inicial de usuário
é admin-only e permanece pendente (ainda sem CLI). Falha de login é genérica,
e rotas de autenticação são limitadas por IP pelo plugin de rate
=======
Senhas usam Argon2id. Cadastro público está fechado, falha de login é
genérica, e rotas de autenticação são limitadas por IP pelo plugin de rate
>>>>>>> auth-ui
limit. Este baseline ainda requer revisão de segurança operacional, TLS,
segredos/backup e testes de integração com PostgreSQL antes de qualquer
exposição pública.

Login não importa nem apaga `localStorage`/IndexedDB. Sincronização de notas,
preferências, favoritos, documentos e PDFs continua opt-in e bloqueada por
decisões de produto/persistência pendentes.

## Notas e aparência (API server-side)

`/api/notes` oferece GET (lista), POST (cria), GET/PUT/DELETE
`/api/notes/:id`. `/api/preferences/appearance` oferece GET e PUT. Todas as
rotas exigem a sessão `athena_session`; mutações também exigem Origin exata.
O identificador do proprietário vem exclusivamente da sessão. Campos de
proprietário enviados pelo cliente são descartados pelo contrato de entrada e
nunca usados em consultas/escritas. Notas aceitam título de até 200 caracteres
e corpo de até 16.000; aparência aceita tema `light`/`dark` e as seis paletas
existentes (`salmao`, `azul`, `verde`, `violeta`, `ambar`, `prata`).

A migration `20270102000000_user_notes_preferences` foi criada, mas não
aplicada. Estes endpoints ainda não estão conectados à UI: `app.html` continua
usando localStorage para notas e tema/acento. Nenhum dado local (`athena-v3`,
`athena-notes`, preferências do leitor, PDFs, favoritos/bookmarks ou posições)
é importado, enviado ou removido. A eventual migração local deve ser opt-in e
tratada numa fase separada, com decisão explícita sobre conflitos. PDFs não são
armazenados nem enviados por esta API.
