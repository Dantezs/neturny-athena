# Athena + Folio — estante 3D

Este protótipo integra o aplicativo original [Folio](https://github.com/proclus381/folio) à biblioteca do Athena. A estante usa a cena WebGL do Folio, e ao abrir um livro o leitor original ocupa a tela sobre o Athena. É preciso usar um navegador com WebGL habilitado.

## Como executar

1. Extraia o ZIP mantendo os arquivos e pastas juntos.
2. Abra um terminal na pasta que contém `index.html` e execute:

   ```bash
   python3 -m http.server 8000
   ```

3. Acesse `http://localhost:8000`. A tela de login é demonstrativa: ela não autentica usuários nem envia os dados. Clique em **Explorar a demonstração** para entrar; depois abra **Biblioteca** e espere a estante 3D inicializar.
4. Clique em **Adicionar PDF**, escolha um PDF e selecione o livro na estante. A importação pode demorar de acordo com o arquivo e o dispositivo. Você também pode usar os controles originais do Folio dentro da estante. Use **Voltar ao Athena** para fechar o leitor.

A interface principal do Athena usa Tailwind, ícones e fontes carregados da internet. O Folio, Three.js e PDF.js vêm incluídos no pacote. Os controles principais foram traduzidos, mas parte dos menus e mensagens originais do Folio permanece em inglês.

## PDFs adicionados à versão anterior

A nova estante usa o banco local do Folio, separado do banco do protótipo anterior. Na mesma origem do navegador (por exemplo, `http://localhost:8000`), selecione **Importar PDFs anteriores** para encaminhar os PDFs antigos para o Folio. A importação não apaga os originais; o Folio pode identificar duplicatas. A posição de leitura, capas geradas e marcadores do leitor antigo não são migrados. A área **Estante anterior do Athena** permanece acessível.

Tanto os arquivos do Folio quanto os antigos são guardados no navegador. Limpar os dados do site, trocar de navegador ou mudar origem/porta pode deixar os arquivos indisponíveis. A disponibilidade do armazenamento varia conforme o dispositivo.

## Integração técnica

- `folio/` contém os arquivos originais do Folio, incluídos com os avisos e licenças de terceiros. Os arquivos `index.html`, `js/main.js` e `js/palette.js` foram alterados para adicionar o tema Athena, sincronizar o fundo, traduzir rótulos, sinalizar inicialização e impedir o service worker do Folio quando incorporado. As alterações estão identificadas em `ALTERACOES-FOLIO.md`.
- `folio-bridge.js` monta o aplicativo em um iframe da mesma origem, expande a cena ao entrar no modo de leitura e encaminha arquivos escolhidos pelo usuário para o método `addFiles` do Folio.
- `folio-athena.css` aplica detalhes visuais Athena aos controles do Folio; o tema claro/escuro e os tons principais acompanham as configurações do Athena. Na opção de ambiente do leitor, claro e escuro usam paletas Athena; os conteúdos originais dos PDFs não são recoloridos automaticamente. A cena, física/animação do livro, capas e ferramentas de leitura são do Folio. O leitor CSS independente anterior permanece como estante legada.
- A integração depende de `window.folio`, `window.folioReady`, `body.dataset.mode` e do controle `#rb-close`; esses detalhes precisam ser revistos ao atualizar o Folio.

## Licença e distribuição

O Folio, Copyright © 2026 proclus381, é disponibilizado sob GNU GPL versão 3. Seu texto e `COPYRIGHT` estão na pasta `folio/`; as licenças dos componentes e recursos incluídos permanecem em seus respectivos diretórios. O uso do aplicativo/código do Folio neste pacote é uma integração modificada; veja também `ALTERACOES-FOLIO.md` e `AVISOS-TERCEIROS.md`.

Disponibilizar a interface web pode enviar JavaScript aos navegadores. Antes de publicar ou integrar o conjunto ao projeto definitivo, avalie a GPL e as licenças de terceiros para a distribuição e arquitetura concretas, incluindo avisos e código-fonte correspondente quando exigidos.
