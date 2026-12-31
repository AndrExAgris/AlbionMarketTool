# Albion Market Tool: resumo do projeto

Documento de contexto para retomar este projeto em uma nova conversa. Cobre o que a ferramenta faz, como foi construída, decisões técnicas importantes e limitações conhecidas.

## O que é

Ferramenta web self-hosted (Docker) para o jogo Albion Online: encontra oportunidades de lucro no mercado, consulta preço de itens específicos, e serve como guia de crafting e de ilhas. Roda inteiramente em containers próprios do usuário, sem depender de site de terceiros.

Repositório: `https://github.com/AndrExAgris/AlbionMarketTool`

## Arquitetura

```
AlbionMarketTool/
├── docker-compose.yml       # 2 serviços: backend + web (nginx)
├── Makefile                 # up / down / restart / clean / update / logs / status / testes
├── Dockerfile               # build do frontend (nginx): HTML, app.css e open-design/
├── nginx.conf               # serve o HTML e faz proxy de /api/ pro backend
├── web/
│   ├── index.html           # estrutura da página, sem framework
│   ├── app.js / textos.js   # comportamento / textos pt e en
│   ├── app.css               # classes próprias do projeto (prefixo amt-), só variáveis do Open Design
│   └── open-design/          # Open Design, copiado inteiro e sem edição
├── README.md
└── backend/
    ├── Dockerfile
    ├── package.json          # express + nats; a versão da ferramenta fica aqui
    ├── server.js              # rotas da API e catálogo
    ├── trade.js               # contas: taxas, lucro líquido, idade da rota, preço fora do normal
    ├── aodp.js                # cliente da AODP: lotes, limite de chamadas, cache
    ├── natsClient.js          # feed ao vivo (opcional)
    ├── search.js              # busca de item pelo nome
    ├── craftGroups.json       # receitas
    └── test/                  # make testes
```

**Por que backend?** A versão inicial era só o HTML rodando direto no navegador do usuário. Isso quebrava por dois motivos: (1) o endpoint de histórico de vendas da AODP não libera CORS pra chamada direta do navegador, e (2) todo request tinha que rebuscar do zero (catálogo de ~9500 itens, batches de preço) a cada busca, sem cache. O backend Node resolve os dois: chamadas servidor-a-servidor não têm problema de CORS, e ele mantém o catálogo em cache em disco.

## Fontes de dados

1. **Preços (REST)**: `https://{region}.albion-online-data.com/api/v2/stats/prices/...`, da Albion Online Data Project (AODP). A API aceita 180 chamadas por minuto e 300 a cada 5 minutos, com URL de até 4096 caracteres; o `aodp.js` junta itens até perto do limite da URL, conta as chamadas, espera quando precisa e deixa 25 livres para a página do item. Preços ficam 3 minutos em memória e o histórico, 15; se a API nega, valem respostas de até 30 minutos (a tela mostra a idade de cada preço) e o que faltar aparece como resultado incompleto.
   - As datas vêm em UTC **sem** indicar o fuso: sempre passar por `toUtc`.
   - No histórico, `end_date` é a meia-noite do começo do dia: para incluir hoje, pedir até amanhã.
2. **Feed ao vivo (NATS)**: `nats.albion-online-data.com` nas portas 4222 (Américas)/24222 (Ásia)/34222 (Europa), tópico `marketorders.deduped`, autenticação `public`/`thenewalbiondata`. Opcional, desligado por padrão. Para cada lado (compra e venda) vale a fonte que viu o preço por último.
3. **Catálogo de itens**: `raw.githubusercontent.com/ao-data/ao-bin-dumps/master/formatted/items.json`: busca uma versão fresca quando o container sobe e depois uma vez por dia, com fallback pro cache em disco (`catalog_v2.json`, dentro do volume `catalog-cache`) se a busca falhar.
   - **Atenção**: existe um fork (`broderickhyman/ao-bin-dumps`) que foi usado antes e está desatualizado (~2200 itens a menos). O correto é sempre `ao-data/ao-bin-dumps`.
4. **Receitas de crafting**: ficam em `backend/craftGroups.json`, então servir uma receita não faz nenhuma chamada externa. Depois de um patch do jogo, `python3 ferramentas/atualizar_receitas.py` baixa os dados do `ao-data/ao-bin-dumps`, corrige as que mudaram e acrescenta os equipamentos novos. `res` é a receita que se repete em todos os tiers; `tiers` guarda as exceções (tier 1 e ferramentas de Avalon).
5. **IDs de localização do NATS**: os mesmos da AODP (`lib/location.rb` em `ao-data/albiondata-server-rails`), com os mercados de portal. **3003 é o Black Market** e 3005 (ou 3013) é Caerleon; até a 1.0.0 o 3003 era lido como Caerleon.
6. **Bônus de fazenda e custo de ilha**: dados de referência tirados do site da comunidade `albiononlinegrind.com` (não têm fonte oficial em arquivo de dados do jogo).

## As 4 vistas (mais Configurações)

### Explorador
- `/api/opportunities` faz todas as contas e devolve as 100 melhores rotas de uma cidade ou de todas, por lucro, por % ou por lucro por dia (lucro por item × vendas por dia no destino, um teto). As outras colunas são ordenadas na página.
- **Lucro líquido** (`trade.js`): taxa de venda de 4% com premium ou 8% sem; 2,5% a mais em cada ordem criada (ordem de compra ou de venda); custo de transporte em % da compra, informado pelo jogador. Negociar "na hora" pega uma ordem que já existe e não paga os 2,5%. No Black Market a venda é sempre na hora.
- **Confiança**: idade máxima (vale o preço mais velho da rota), vendas por dia no destino (média de 7 dias) e preços fora do normal escondidos por padrão: venda acima do dobro da média, compra abaixo da metade, ou ordem de venda a mais de 5 vezes a compra quando nada foi vendido.
- As 600 melhores rotas recebem o histórico de vendas antes do corte final.
- Os filtros ficam no navegador (`amt:filtros`); mudar um filtro depois da primeira busca refaz a lista sozinha.
- **Black Market**: rastreado separadamente do mercado normal de Caerleon pela AODP (location `"Black Market"`). Só tem ordens de compra (NPC comprando loot), nunca venda. Por isso só aparece como opção de cidade de **venda**, nunca de compra, e o preço de compra dele é sempre escondido na UI mesmo que a API retorne algo (dado residual/sem sentido).

### Buscar item
- Busca (`search.js`) em português e inglês, sem acento, em qualquer ordem e com tier ("arco t6", "6.2 tábuas"). Nome que começa com a busca vem antes de nome que contém, e o ID interno fica por último.
- Endereço próprio por item (`#item/ID`), usado também pelos nomes do explorador e das receitas.
- Melhores rotas do item, com as taxas escolhidas no explorador; preço e idade em cada cidade; vendas de 24 h, 7 ou 30 dias com a linha do preço médio.

### Craft
- Seletor em 2 níveis: grupo (ex. "Bow") → variante real do jogo dentro do grupo (ex. Bow, Longbow, Mistpiercer/Avalon, Wailing Bow/Hell, Bow of Badon/Keeper, Whispering Bow/Undead) → tier → receita.
- Cobre armas, armaduras (incluindo variantes de facção Avalon/Hell/Keeper/Morgana/Undead/Fey), bolsas, capas, armadura de coleta, ferramentas de coleta, e móveis (cama/baú/mesa/kit de reparo).
- **Sem preço**: removido de propósito: quando dependia de preço da API, alguns itens ficavam sem dado e a experiência era inconsistente. Agora é 100% estático (nenhuma chamada externa), então sempre funciona e é instantâneo.
- Os nomes dos materiais vêm do catálogo, porque mudam em cada tier (Barra de Aço, Barra de Aço Titânio...).
- Tabela de bônus de cidade (+40% no refino, +15% no craft), conferida em 31/12/2026 com o `craftingmodifiers.json` do jogo. Os bônus de fazenda (`farmingmodifiers.json`) e as taxas de mercado (`gamedata.json`: 2,5% por ordem, 8% na venda) também batem; os custos de ilha não foram achados nesses arquivos.
- Excluído por decisão consciente: variantes "Royal" (upgrade de um item craftado + tokens, padrão de receita diferente demais para caber nessa estrutura).

### Islands
- Bônus de fazenda/criação de animais por cidade (+10%, mecânica "Wild Blood update"), com qual cultura/erva/animal cada cidade favorece.
- Tabela de custo de compra/evolução de ilha (primeira ilha pessoal com desconto, ilhas seguintes, ilha de guilda): valores de referência da comunidade, podem ficar desatualizados com rebalanceamentos do jogo.

## Interface geral
- Navegação no topo (`TopoSite` do Open Design) com 4 abas: Explorador, Buscar item, Craft e Ilhas. Cada vista tem um endereço próprio (`#explorador`, `#item`, `#craft`, `#ilhas`). As configurações abrem pela engrenagem no canto superior direito.
- Idioma: Português (padrão) / English, escolhido nas configurações (grupo Jogo); afeta nomes de item, categorias e todos os textos da UI. Números formatados conforme o idioma.
- Servidor: Americas / Europe / Asia, escolhido nas configurações e mostrado numa etiqueta (cor secundária) no topo; troca a região tanto do REST quanto do NATS (o backend mantém conexão simultânea com as 3 regiões do NATS).
- Idioma e servidor ficam salvos no navegador (`localStorage`, chave `amt:preferencias`; os filtros, em `amt:filtros`); cor de destaque, OLED, toque, densidade e movimento ficam com o Open Design (`open-design`). A tela de Aparência é a padrão do Open Design e segue o idioma (`montarAparencia(true)` ao trocar).
- Cada preço mostra a idade ("há 25 min"), com cor; a hora exata, em UTC-3, aparece ao passar o mouse.
- Ícones de item vêm de `render.albiononline.com` (serviço público oficial de renderização de ícones do jogo).

## Decisões técnicas / bugs corrigidos que vale lembrar

- **Livro do NATS**: indexado por item, cidade e qualidade. O feed não avisa quando uma ordem é comprada, então só contam as ordens vistas até 5 minutos antes da mais nova (a AODP faz igual); nada fica na memória por mais de 6 horas.
- **Catálogo em disco**: gravado em arquivo à parte e renomeado, para nunca ficar pela metade. Se a busca falha na subida, vale o do disco, com nova tentativa a cada minuto se não houver nenhum.
- **nginx**: consulta o DNS do Docker de novo a cada 10 s, porque o backend muda de IP quando é recriado.

## O que NÃO foi implementado (mas foi considerado)

- **Arthur's Rest / Merlyn's Rest / Morgana's Rest** (cidades iniciais menores): têm mercado de jogador de verdade, mas não achei confirmação de que a AODP rastreia elas como localização separada (não têm entrada de "Market" dedicada no `world.txt` como as 7 cidades principais têm). Não implementado por falta de certeza, não por impossibilidade; pode valer testar.
- **Mercados privados** (ilha de guild, hideouts de Roads of Avalon): não são compartilhados publicamente pela AODP por natureza, não tem como rastrear.
- **Receitas "Royal"**: ver seção Craft acima.

## Design

O visual segue o **Open Design**, o sistema de design comum dos projetos do André, do repositório [AndrExAgris/OpenDesign](https://github.com/AndrExAgris/OpenDesign) (só tema escuro, laranja como cor de destaque, Inter na interface, ícones Tabler em SVG embutidos).

- `web/open-design/` é cópia inteira e sem edição do sistema (o `OPEN-DESIGN.md` lá dentro diz a versão); para atualizar, siga a seção do `CLAUDE.md`.
- `web/app.css` só tem classes próprias com prefixo `amt-` e só usa variáveis do Open Design.
- Perfil: ferramenta de dados, `data-densidade="compacta"`.
- Peças usadas: TopoSite (barra, abas e engrenagem), Tabela, Campo, Busca, Escolha (interruptor, caixas, segmentado), Painel (seletor de craft), Migalhas, Etiqueta, Aviso (erros dizem como resolver), EstadoVazio (vazio e esqueletos) e MenuConfiguracoes.
- Tema só muda nas configurações (sem botão de sol e lua).
