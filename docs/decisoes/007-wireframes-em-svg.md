# 007 - Wireframes em SVG versionado, em vez de Figma

**Status:** aceito
**Data:** 18/12/2026

## Contexto

O plano (issues #21 a #23) era desenhar os wireframes no Figma e colocar o link no README. O wireframe só tem valor se quem avalia conseguir abrir, e um link do Figma depende de a permissão de compartilhamento estar certa, de o arquivo continuar existindo e, às vezes, de login.

## Decisão

Os wireframes foram feitos em **SVG**, em baixa fidelidade (cinza e caixas simples), e versionados em `docs/wireframes/`:

- `simulador.svg`: identificação (com erro de validação), chat, conversa vazia e falha no envio
- `crm.svg`: layout de três áreas, nos estados sem contatos, sem seleção e com contato selecionado

O README mostra as duas imagens direto.

## Alternativas consideradas

- **Figma com link público:** é a ferramenta padrão de design e permite comentários, mas depende de conta e de permissão, e fica fora do histórico do repositório.
- **Excalidraw ou imagens PNG:** o PNG não mostra diferença legível no diff, e o Excalidraw também precisaria de exportação para aparecer no GitHub.

## Consequências

- Os wireframes abrem no GitHub, sem login, e mudam junto com o código, no mesmo histórico.
- Editar um SVG à mão é menos prático que arrastar caixas no Figma. Para um protótipo de alta fidelidade, o Figma voltaria a ser a melhor escolha.
