# Albion Market Tool: resumo do projeto

Documento de contexto para retomar este projeto em uma nova conversa. Cobre o que a ferramenta faz, como foi construída, decisões técnicas importantes e limitações conhecidas.

## O que é

Ferramenta web self-hosted (Docker) para o jogo Albion Online: encontra oportunidades de lucro no mercado, consulta preço de itens específicos, e serve como guia de crafting e de ilhas. Roda inteiramente em containers próprios do usuário, sem depender de site de terceiros.

Repositório: `https://github.com/AndrExAgris/Albion_market_tool`

## Arquitetura

```
Albion_market_tool/
├── docker-compose.yml       # 2 serviços: backend + web (nginx)
├── Makefile                 # up / down / restart / clean / update / logs / status
├── Dockerfile               # build do frontend (nginx): HTML, app.css e open-design/
├── nginx.conf               # serve o HTML e faz proxy de /api/ pro backend
├── web/
│   ├── index.html           # frontend, arquivo único (HTML+JS, sem framework)
│   ├── app.css               # classes próprias do projeto (prefixo amt-), só variáveis do Open Design
│   └── open-design/          # Open Design, copiado inteiro e sem edição
├── README.md
└── backend/
    ├── Dockerfile
    ├── package.json          # express + nats
    ├── server.js              # toda a API (REST + lógica de negócio)
    └── natsClient.js          # cliente do feed ao vivo (opcional)
```

**Por que backend?** A versão inicial era só o HTML rodando direto no navegador do usuário. Isso quebrava por dois motivos: (1) o endpoint de histórico de vendas da AODP não libera CORS pra chamada direta do navegador, e (2) todo request tinha que rebuscar do zero (catálogo de ~9500 itens, batches de preço) a cada busca, sem cache. O backend Node resolve os dois: chamadas servidor-a-servidor não têm problema de CORS, e ele mantém o catálogo em cache em disco.

## Fontes de dados

1. **Preços em tempo real (REST)**: `https://{region}.albion-online-data.com/api/v2/stats/prices/...`: a API pública da Albion Online Data Project (AODP). Batches de até 80 itens por chamada, com concorrência de 8 requisições simultâneas (`fetchPricesInBatches` em `server.js`).
2. **Feed ao vivo (NATS)**: `nats.albion-online-data.com` nas portas 4222 (Américas)/24222 (Ásia)/34222 (Europa), tópico `marketorders.deduped`, autenticação `public`/`thenewalbiondata`. Opcional (checkbox "Use live NATS feed"), desligado por padrão porque é mais lento.
3. **Catálogo de itens**: `raw.githubusercontent.com/ao-data/ao-bin-dumps/master/formatted/items.json`: busca uma versão fresca **toda vez que o container sobe** (não só uma vez por semana), com fallback pro cache em disco (`catalog_v2.json`, dentro do volume `catalog-cache`) se a busca falhar.
   - **Atenção**: existe um fork (`broderickhyman/ao-bin-dumps`) que foi usado antes e está desatualizado (~2200 itens a menos). O correto é sempre `ao-data/ao-bin-dumps`.
4. **Receitas de crafting**: extraídas manualmente (fora do container, num processo local) do `items.xml` **bruto** do mesmo repositório `ao-data/ao-bin-dumps`; o `formatted/items.json` NÃO tem `craftingrequirements`, só o XML bruto tem. Os dados já extraídos estão embutidos como uma constante (`CRAFT_GROUPS`) direto em `server.js`, então o backend não faz nenhuma chamada externa para servir receitas: é tudo estático e instantâneo.
5. **IDs de localização (cidades) do NATS**: vieram de `formatted/world.txt` do mesmo repositório. Cada cidade tem um ID de zona/cidade E um ID de prédio de mercado, que às vezes divergem de qual é usado no tráfego real do NATS. Por segurança, `natsClient.js` mapeia os dois IDs pra mesma cidade (sem risco de colisão, já que cada ID pertence a só uma cidade).
6. **Bônus de fazenda e custo de ilha**: dados de referência tirados do site da comunidade `albiononlinegrind.com` (não têm fonte oficial em arquivo de dados do jogo).

## As 4 vistas (mais Configurações)

### Market Explorer
- Painel de filtros à esquerda com: categoria (caixas múltiplas, sem filtro de tier: sempre busca T1-T8), encantado, qualidade, feed NATS opcional, cidade de compra, cidades de venda (caixas múltiplas incluindo **Black Market**), ordenação (segmentado lucro em prata ou %, reordena na hora sem buscar de novo).
- Busca `/api/opportunities`: mescla preço da API REST com o feed NATS quando marcado (prefere o NATS quando disponível, cai pro REST senão). Resultado ordenado por lucro, limitado a 60 linhas, com volume vendido + preço médio das últimas 24h anexado.
- **Black Market**: rastreado separadamente do mercado normal de Caerleon pela AODP (location `"Black Market"`). Só tem ordens de compra (NPC comprando loot), nunca venda. Por isso só aparece como opção de cidade de **venda**, nunca de compra, e o preço de compra dele é sempre escondido na UI mesmo que a API retorne algo (dado residual/sem sentido).

### Item Search
- Busca por nome (PT/EN), com ranqueamento por relevância: nome começa com a busca > nome contém a busca > só o ID interno contém a busca (isso corrigiu um bug em que buscar "bow" trazia materiais de artefato com "BOW" no ID em vez do arco de verdade).
- Preço em todas as cidades (incluindo Black Market) + horário da última atualização (a API devolve isso por linha, então cada preço mostra exatamente quão velho ele é).
- Histórico de vendas (24h / 7 dias / 30 dias) via endpoint `/history/` da AODP. Só funciona porque é o backend que chama, não o navegador (CORS bloqueia esse endpoint específico do lado do cliente).

### Craft
- Seletor em 2 níveis: grupo (ex. "Bow") → variante real do jogo dentro do grupo (ex. Bow, Longbow, Mistpiercer/Avalon, Wailing Bow/Hell, Bow of Badon/Keeper, Whispering Bow/Undead) → tier → receita.
- Cobre armas, armaduras (incluindo variantes de facção Avalon/Hell/Keeper/Morgana/Undead/Fey), bolsas, capas, armadura de coleta, ferramentas de coleta, e móveis (cama/baú/mesa/kit de reparo).
- **Sem preço**: removido de propósito: quando dependia de preço da API, alguns itens ficavam sem dado e a experiência era inconsistente. Agora é 100% estático (nenhuma chamada externa), então sempre funciona e é instantâneo.
- Nomes de material corrigidos por tier: os 5 materiais base (barra de metal, tábuas, tecido, couro, bloco de pedra) têm nome **diferente** (não só um prefixo de honorífico) em cada tier, e isso está mapeado em `MATERIAL_NAMES` no backend.
- Tabela de bônus de cidade por equipamento (+15%, categorias mapeadas pelo atributo `craftingcategory` do XML do jogo).
- Excluído por decisão consciente: variantes "Royal" (upgrade de um item craftado + tokens, padrão de receita diferente demais para caber nessa estrutura).

### Islands
- Bônus de fazenda/criação de animais por cidade (+10%, mecânica "Wild Blood update"), com qual cultura/erva/animal cada cidade favorece.
- Tabela de custo de compra/evolução de ilha (primeira ilha pessoal com desconto, ilhas seguintes, ilha de guilda): valores de referência da comunidade, podem ficar desatualizados com rebalanceamentos do jogo.

## Interface geral
- Navegação no topo (`TopoSite` do Open Design) com 4 abas: Explorador, Buscar item, Craft e Ilhas. Cada vista tem um endereço próprio (`#explorador`, `#item`, `#craft`, `#ilhas`). As configurações abrem pela engrenagem no canto superior direito.
- Idioma: Português (padrão) / English, escolhido nas configurações (grupo Jogo); afeta nomes de item, categorias e todos os textos da UI. Números formatados conforme o idioma.
- Servidor: Americas / Europe / Asia, escolhido nas configurações e mostrado numa etiqueta (cor secundária) no topo; troca a região tanto do REST quanto do NATS (o backend mantém conexão simultânea com as 3 regiões do NATS).
- Idioma e servidor ficam salvos no navegador (`localStorage`, chave `amt:preferencias`); cor de destaque, OLED, toque, densidade e movimento ficam com o Open Design (`open-design`). A tela de Aparência é a padrão do Open Design e segue o idioma (`montarAparencia(true)` ao trocar).
- Datas sempre em formato 24h, fuso UTC-3, independente do idioma escolhido.
- Ícones de item vêm de `render.albiononline.com` (serviço público oficial de renderização de ícones do jogo).

## Decisões técnicas / bugs corrigidos que vale lembrar

- **Performance do NATS**: o livro de ordens era varrido inteiro a cada consulta de preço (O(n) por busca). Corrigido com um índice secundário por `item+cidade+qualidade`, tornando cada busca O(1) independente do tamanho do livro.
- **Retenção do NATS**: limitada a 6h (`MAX_RETENTION_MS`), mesmo que o campo `Expires` da ordem diga mais, para manter a memória sob controle.
- **NATS é opcional, não padrão**: mesmo mesclado corretamente, consultar o feed ao vivo deixa a busca perceptivelmente mais lenta. Fica como checkbox desmarcado por padrão.
- **Cache de catálogo tem `if_version` implícito por timestamp de arquivo**: se a busca fresca falhar no startup, cai pro arquivo em disco; nunca fica sem catálogo nenhum a menos que seja a primeíssima vez rodando sem internet.

## O que NÃO foi implementado (mas foi considerado)

- **Arthur's Rest / Merlyn's Rest / Morgana's Rest** (cidades iniciais menores): têm mercado de jogador de verdade, mas não achei confirmação de que a AODP rastreia elas como localização separada (não têm entrada de "Market" dedicada no `world.txt` como as 7 cidades principais têm). Não implementado por falta de certeza, não por impossibilidade; pode valer testar.
- **Mercados privados** (ilha de guild, hideouts de Roads of Avalon): não são compartilhados publicamente pela AODP por natureza, não tem como rastrear.
- **Receitas "Royal"**: ver seção Craft acima.

## Design

O visual segue o **Open Design 2.0**, o sistema de design comum dos projetos do André, do repositório [AndrExAgris/OpenDesign](https://github.com/AndrExAgris/OpenDesign) (só tema escuro, laranja como cor de destaque, Inter na interface, ícones Tabler em SVG embutidos).

- `web/open-design/` é cópia inteira e sem edição do sistema (o `OPEN-DESIGN.md` lá dentro diz a versão); para atualizar, rode `scripts/atualizar-open-design.sh` na raiz do repositório.
- `web/app.css` só tem classes próprias com prefixo `amt-` e só usa variáveis do Open Design.
- Perfil: ferramenta de dados, `data-densidade="compacta"`.
- Peças usadas: TopoSite (barra, abas e engrenagem), Tabela, Campo, Busca, Escolha (interruptor, caixas, segmentado), Painel (seletor de craft), Migalhas, Etiqueta, Aviso (erros dizem como resolver), EstadoVazio (vazio e esqueletos) e MenuConfiguracoes.
- Tema só muda nas configurações (sem botão de sol e lua).
