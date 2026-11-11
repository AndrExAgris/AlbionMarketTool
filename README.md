# Albion Market Tool

Interface web self-hosted para explorar os preços de mercado do Albion Online usando dados da [Albion Online Data Project (AODP)](https://www.albion-online-data.com/): oportunidades de lucro entre cidades, preço e volume de um item, receitas de craft e bônus de ilha.

## Como rodar

Precisa de Docker com o Compose (`docker compose`).

```bash
make up
```

A ferramenta fica em `http://localhost:8120`. Sem `make`, o equivalente é `docker compose up -d --build`.

## Makefile

| Comando | O que faz |
|---|---|
| `make up` | Sobe os containers (builda se precisar) |
| `make down` | Para os containers, sem apagar nada |
| `make restart` | `down` + `up` |
| `make clean` | Para os containers e apaga imagens locais e o volume do cache do catálogo |
| `make update` | `git pull` (se a pasta for um clone) e reconstrói os containers |
| `make logs` | Mostra os logs dos containers em tempo real |
| `make status` | Mostra se os containers estão rodando |

Rodar só `make` mostra essa lista.

## Estrutura

```
albion-market-tool/
├── docker-compose.yml      2 serviços: backend (Node) e web (nginx)
├── Makefile
├── Dockerfile              imagem do frontend (nginx)
├── nginx.conf              serve o HTML e faz proxy de /api/ para o backend
├── web/
│   ├── index.html          frontend, arquivo único (HTML+JS, sem framework)
│   ├── app.css              classes próprias do projeto (prefixo amt-)
│   └── brasa/               base visual Brasa, copiada sem edição
│       ├── tokens.css
│       ├── brasa.css
│       └── brasa.js
└── backend/
    ├── Dockerfile
    ├── package.json
    ├── server.js
    └── natsClient.js
```

## Visual

O frontend usa a Brasa, a base visual comum dos projetos web do André. A ordem de carga no `<head>` é `brasa/tokens.css`, `brasa/brasa.css`, `brasa/brasa.js` e depois `app.css`. Os três arquivos da Brasa não devem ser editados aqui: o que for próprio do projeto vai no `app.css`, só com as variáveis da Brasa (`--cor-*`, `--e-1` a `--e-8`, `--raio*`, `--fonte-*`).

Padrões do projeto, declarados no `<html>`: paleta Sóbria, densidade compacta, tema escuro, português. Servidor, idioma, tema, paleta, densidade e tamanho do texto mudam na tela **Configurações** e ficam salvos no navegador.

## Fonte dos dados

Os preços são fornecidos voluntariamente por jogadores através da [Albion Online Data Project](https://www.albion-online-data.com/) e podem estar desatualizados em itens ou cidades com pouco movimento. Os valores exibidos são brutos, sem a taxa de mercado do jogo. As receitas de craft e os bônus de cidade vêm dos arquivos de dados do jogo ([ao-data/ao-bin-dumps](https://github.com/ao-data/ao-bin-dumps)). Os custos de ilha são valores de referência da comunidade (albiononlinegrind.com).

## Licença

Distribuído sob a licença [GPL-3.0](LICENSE).
