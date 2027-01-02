# Alterações ao Folio

Origem: https://github.com/proclus381/folio, branch `main`, arquivo ZIP obtido em 1º de janeiro de 2027. O arquivo baixado não inclui metadados Git; o hash exato da revisão do ZIP não foi verificado.

Copyright do Folio: © 2026 proclus381. Código original disponibilizado sob GNU GPL versão 3. Textos completos e avisos dos componentes estão em `folio/LICENSE`, `folio/COPYRIGHT` e diretórios de cada dependência/recurso.

Alterações nesta cópia, em 1º de janeiro de 2027:

- `folio/index.html`: carrega a folha `../folio-athena.css`, marca o corpo com `data-athena` quando a aplicação é aberta com `?athena=1` e traduz rótulos estáticos de alguns controles. Menus e mensagens dinâmicos continuam em inglês.
- `folio/js/main.js`: usa tema escuro como padrão no modo incorporado; emite o evento `folio-ready` após a inicialização; não registra ou remove service workers quando o parâmetro `athena` está presente.
- `folio/js/palette.js`: no modo Athena, substitui as opções originais por versões clara e escura Athena e lê as cores de superfície e texto da interface pai da mesma origem. No uso independente, mantém as cores originais.
- `folio-athena.css` e `folio-bridge.js`: arquivos adicionais do adaptador Athena, fora da pasta do projeto original. Sincronizam tema e cores, ajustam os controles, menus e estados ativos para leitura, enquadram a estante e traduzem rótulos estáticos.

Os demais arquivos incluídos na pasta `folio/` foram copiados do ZIP obtido do projeto. A distribuição desta cópia modificada deve preservar a GPL e os avisos aplicáveis, com o código-fonte correspondente conforme as condições da licença.
