# Albion Market Tool

Preços e oportunidades de mercado do Albion Online, em dois containers (nginx e Node), na porta 8120. O contexto e as decisões estão em `PROJECT_CONTEXT.md`: leia antes de mexer e atualize quando uma decisão mudar.

## Antes de qualquer tarefa: versão do Open Design

O projeto usa o Open Design ([AndrExAgris/OpenDesign](https://github.com/AndrExAgris/OpenDesign), clone em `../OpenDesign`) na versão gravada em `OPEN-DESIGN-VERSAO`, na raiz (hoje `2.2.0`). Regra permanente, no início de **qualquer** tarefa neste projeto, antes do que foi pedido:

1. Atualize o clone (`git -C ../OpenDesign pull --ff-only`, se houver rede) e compare `OPEN-DESIGN-VERSAO` com `../OpenDesign/VERSION` (versionamento semântico).
2. Se a do projeto for mais antiga, leia o `../OpenDesign/CHANGELOG.md` de todas as versões depois dela e atualize:
   - reinstale a cópia, na raiz do OpenDesign: `python3 ferramentas/instalar.py web ../AlbionMarketTool/web/open-design`
   - faça o que a seção "Nos projetos" de cada versão pede, da mais antiga para a mais nova;
   - confira: `make testes` e a página aberta no navegador;
   - grave a versão nova em `OPEN-DESIGN-VERSAO`.
3. Só depois siga com a tarefa pedida, e conte na resposta que o Open Design foi atualizado (de qual para qual versão).

Não edite `web/open-design/`: mudança no design system é feita no repositório OpenDesign.

## Convenções

- Página (`web/`): português, sem framework, classes próprias com prefixo `amt-` e só variáveis do Open Design. Todo texto novo entra em `web/textos.js` nos dois idiomas.
- Backend (`backend/`): código e comentários em inglês.
- A versão (`maior.menor.correção`) fica em `backend/package.json` e aparece no rodapé da página. Melhoria sobe o número do meio; correção, o último.
- O nome `albion-market-tool` (container, projeto e volume do Docker) não muda: o volume guarda os dados salvos.
