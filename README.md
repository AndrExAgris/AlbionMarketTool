# Albion Market Tool

Interface web self-hosted para explorar os preços de mercado do Albion Online usando dados da [Albion Online Data Project (AODP)](https://www.albion-online-data.com/): oportunidades de lucro entre cidades, preço e volume de um item, receitas de craft e bônus de ilha.

## Quem faz

- **Idealização e design: André** ([AndrExAgris](https://github.com/AndrExAgris)). Ele idealiza e desenha a ferramenta, decide o conteúdo, tem as ideias e testa.
- **Programação: [Claude Code](https://claude.com/claude-code)**, o assistente de programação da Anthropic, a partir das ideias, das decisões e dos testes do André.

## Como rodar

Precisa de Docker com o Compose (`docker compose`).

```bash
make up
```

A ferramenta fica em `http://localhost:8120`. Sem `make`, o equivalente é `docker compose up -d --build`.

## Makefile

| Comando | O que faz |
|---|---|
| `make up` | Sobe os containers e espera responderem (builda se precisar) |
| `make down` | Para os containers, sem apagar nada |
| `make restart` | `down` + `up` |
| `make clean` | Para os containers e apaga imagens locais e o volume do cache do catálogo |
| `make update` | `git pull` (se a pasta for um clone) e reconstrói os containers |
| `make logs` | Mostra os logs dos containers em tempo real |
| `make status` | Mostra se os containers estão rodando e se a ferramenta responde |
| `make testes` | Roda os testes do backend num container |

Rodar só `make` mostra essa lista.

## Estrutura

```
AlbionMarketTool/
├── docker-compose.yml      2 serviços: backend (Node) e web (nginx)
├── Makefile
├── Dockerfile              imagem do frontend (nginx)
├── nginx.conf              serve o HTML e faz proxy de /api/ para o backend
├── ferramentas/
│   └── atualizar_receitas.py   atualiza as receitas de craft depois de um patch do jogo
├── web/
│   ├── index.html          estrutura da página, sem framework
│   ├── app.js              comportamento
│   ├── textos.js           textos em português e inglês
│   ├── app.css             classes próprias do projeto (prefixo amt-)
│   └── open-design/        Open Design, copiado sem edição pelo instalar.py de lá
└── backend/
    ├── Dockerfile
    ├── package.json
    ├── server.js           rotas da API e catálogo de itens
    ├── trade.js            contas de taxas e lucro
    ├── aodp.js             cliente da AODP (limite de chamadas e cache)
    ├── search.js           busca de item pelo nome
    ├── craftGroups.json    receitas de craft
    ├── natsClient.js       feed ao vivo
    └── test/               testes
```

## Visual

O frontend usa o Open Design (versão em `OPEN-DESIGN-VERSAO`), o sistema de design comum dos projetos do André, do repositório [AndrExAgris/OpenDesign](https://github.com/AndrExAgris/OpenDesign). A ordem de carga no `<head>` é `open-design/tokens/tokens.css`, `open-design/componentes/open-design.css`, `open-design/componentes/open-design.js` e depois `app.css`. A pasta `open-design/` não deve ser editada aqui: o que for próprio do projeto vai no `app.css`, só com as variáveis do Open Design.

Padrões do projeto, declarados no `<html>`: cor de destaque laranja, densidade compacta, português. A engrenagem no canto superior direito abre as configurações: primeiro Aparência (cor de destaque, OLED, profundidade ao toque, animações, densidade), depois Jogo (servidor e idioma). Essas escolhas e os filtros do explorador ficam salvos no navegador.

## Fonte dos dados

Os preços são fornecidos voluntariamente por jogadores através da [Albion Online Data Project](https://www.albion-online-data.com/) e podem estar desatualizados em itens ou cidades com pouco movimento. O lucro já desconta a taxa de venda (4% com premium, 8% sem), os 2,5% de quem cria uma ordem e o custo de transporte que você informar. As receitas de craft e os bônus de cidade vêm dos arquivos de dados do jogo ([ao-data/ao-bin-dumps](https://github.com/ao-data/ao-bin-dumps)). Os custos de ilha são valores de referência da comunidade (albiononlinegrind.com).

## Licença

Distribuído sob a licença [GPL-3.0](LICENSE).
