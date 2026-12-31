.PHONY: help up down restart clean update logs status testes

help:
	@echo "Albion Market Tool: comandos disponíveis"
	@echo "  make up       - sobe os containers e espera responderem (builda se necessário)"
	@echo "  make down     - para e remove os containers"
	@echo "  make restart  - reinicia (down + up)"
	@echo "  make clean    - para os containers e apaga volumes e imagens locais (some com o cache do catálogo)"
	@echo "  make update   - baixa a última versão do repositório (se for um clone git) e reconstrói"
	@echo "  make logs     - acompanha os logs dos containers em tempo real"
	@echo "  make status   - mostra se os containers estão rodando e se a ferramenta responde"
	@echo "  make testes   - roda os testes do backend num container com Node 24"

up:
	docker compose up -d --build --wait --wait-timeout 90 || { echo "A ferramenta não respondeu. Veja o motivo:"; docker compose logs --tail 20; exit 1; }
	@echo "No ar: http://localhost:8120"

down:
	docker compose down

restart: down up

clean:
	docker compose down -v --rmi local

update:
	@if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then git pull; else echo "Pasta sem git: pulando o git pull e só reconstruindo."; fi
	@$(MAKE) --no-print-directory up

logs:
	docker compose logs -f

status:
	@docker compose ps
	@wget -qO- -T 5 http://localhost:8120/api/health 2>/dev/null || curl -fsS -m 5 http://localhost:8120/api/health 2>/dev/null || echo "A ferramenta não está respondendo em http://localhost:8120 (rode make up)."
	@echo

testes:
	docker run --rm -v "$(CURDIR)/backend":/app:ro -w /app node:24-alpine sh -c 'cp -r /app /tmp/t && cd /tmp/t && { [ -d node_modules ] || npm ci --silent; } && node --test "test/*.test.js"'
