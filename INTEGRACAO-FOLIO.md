# Integração Folio ↔ Athena

O protótipo agora usa o Folio original em um iframe da mesma origem. Foi escolhida essa fronteira porque o Folio é uma aplicação completa em JavaScript/Three.js, com canvas, controles, estado de leitura e IndexedDB próprios, e não um componente React isolado.

## Fluxo

1. O Athena cria `folio/index.html?athena=1` na área de materiais.
2. Após `folio-ready`, a ponte encaminha os arquivos escolhidos para `window.folio.addFiles()`.
3. A ponte observa `body.dataset.mode`; quando o Folio entra em modo `reading`, amplia o iframe como leitor sobre o Athena. O controle de volta aciona `#rb-close`.
4. Os PDFs novos ficam no IndexedDB `folio-library`; a estante anterior usa `athena-pdf-library`. A migração é acionada pelo usuário e não remove os originais.

## Antes de integrar ao projeto React/Vite

- Empacote a pasta estática do Folio no build e preserve caminhos relativos, import maps, fontes, worker de PDF e recursos. O iframe precisa compartilhar a origem para que a ponte atual funcione; se for separado em outro domínio, substitua o acesso direto por uma API `postMessage` com validação estrita de origem e mensagens.
- Envolva o iframe em um componente com ciclo de vida previsível, foco acessível, estado de inicialização/erro, limpeza de observadores e restauração de foco. Implemente testes com PDF real, WebGL, dispositivos móveis, permissões de armazenamento e arquivos grandes.
- O seletor `#rb-close`, `body.dataset.mode` e `window.folio` são detalhes internos, sem contrato público garantido. Idealmente, crie e mantenha um pequeno fork do Folio com uma API explícita e versões fixadas; registre o commit exato.
- A aplicação atual é local. Para compartilhar materiais entre usuários ou dispositivos, projete autenticação, armazenamento, permissões e vínculo por trilha no backend, sem expor PDFs privados.
- Considere a GPL-3.0 do Folio e as licenças dos recursos incluídos, inclusive para código JavaScript distribuído aos navegadores. Consulte `folio/LICENSE`, `folio/COPYRIGHT` e `ALTERACOES-FOLIO.md`.

Esta integração foi preparada com base no ZIP do branch `main` obtido em 1º de janeiro de 2027. O hash exato da revisão não veio no arquivo ZIP e não foi verificado.
