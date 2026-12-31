#!/usr/bin/env python3
"""Atualiza backend/craftGroups.json com as receitas atuais do jogo.

Uso, na raiz do projeto: python3 ferramentas/atualizar_receitas.py
Baixa os dados do ao-data/ao-bin-dumps (cerca de 20 MB), acerta as receitas dos
equipamentos que já estão no arquivo e acrescenta os que faltam nos mesmos grupos.
Os nomes e a ordem que já existem não mudam.
"""
import json
import re
import sys
import urllib.request
from collections import Counter
from pathlib import Path

BASE = 'https://raw.githubusercontent.com/ao-data/ao-bin-dumps/master/'
ARQUIVO = Path(__file__).resolve().parent.parent / 'backend' / 'craftGroups.json'
FORA = re.compile(r'^DEBUG_|_ROYAL$')  # Royal fica fora por decisão (ver PROJECT_CONTEXT.md)


def baixar(caminho):
    with urllib.request.urlopen(BASE + caminho, timeout=120) as r:
        return json.load(r)


def lista(x):
    return x if isinstance(x, list) else [x] if x else []


def main():
    nomes = {i['UniqueName']: i.get('LocalizedNames') or {} for i in baixar('formatted/items.json')}
    itens = {}
    for valor in baixar('items.json')['items'].values():
        for item in lista(valor):
            if isinstance(item, dict) and '@uniquename' in item:
                itens[item['@uniquename']] = item

    def nome(ident):
        n = nomes.get(ident, {})
        en = n.get('EN-US') or ident
        return {'en': en, 'pt': n.get('PT-BR') or en}

    def receitas(familia, tier):
        item = itens.get(f'T{tier}_{familia}')
        opcoes = [lista(c.get('craftresource')) for c in lista(item and item.get('craftingrequirements'))]
        return [[(r['@uniquename'], int(r['@count'])) for r in o] for o in opcoes if o]

    def sem_tier(recursos, tier):
        """[('T4_PLANKS', 8)] -> (('PLANKS', 8),); None se algum recurso não acompanha o tier."""
        prefixo = f'T{tier}_'
        if all(i.startswith(prefixo) for i, _ in recursos):
            return tuple((i[len(prefixo):], q) for i, q in recursos)
        return None

    def acertar(variante):
        """Refaz "tiers": só os tiers cuja receita foge do padrão em "res"."""
        padrao = sorted((r['code'], int(r['qty'])) for r in variante['res'])
        excecoes = {}
        for tier in range(variante['tierMin'], variante['tierMax'] + 1):
            opcoes = receitas(variante['family'], tier)
            if not opcoes:
                sys.exit(f"T{tier}_{variante['family']} não tem mais receita no jogo: confira à mão.")
            if not any(sem_tier(o, tier) and sorted(sem_tier(o, tier)) == padrao for o in opcoes):
                excecoes[str(tier)] = [{'id': i, **nome(i), 'qty': q} for i, q in opcoes[0]]
        variante.pop('tiers', None)
        if excecoes:
            variante['tiers'] = excecoes

    def nova(familia):
        tiers = [t for t in range(1, 9) if receitas(familia, t)]
        if not tiers or tiers != list(range(tiers[0], tiers[-1] + 1)):
            return None
        padroes = Counter(filter(None, (sem_tier(receitas(familia, t)[0], t) for t in tiers)))
        padrao = padroes.most_common(1)[0][0] if padroes else ()
        n = nome(f'T4_{familia}')
        return {
            'family': familia, 'en': re.sub(r"^Adept's ", '', n['en']), 'pt': re.sub(r'(?: do)? Adepto$', '', n['pt']),
            'tierMin': tiers[0], 'tierMax': tiers[-1],
            'res': [{'code': c, **nome(f'T4_{c}'), 'qty': q} for c, q in padrao],
        }

    por_categoria = {}
    for ident, item in itens.items():
        if ident.startswith('T4_') and item.get('@craftingcategory') and not FORA.search(ident[3:]):
            por_categoria.setdefault(item['@craftingcategory'], []).append(ident[3:])

    grupos = json.loads(ARQUIVO.read_text())
    presentes = {v['family'] for g in grupos for v in g['variants']}
    novas = []
    for grupo in grupos:
        for familia in por_categoria.get(grupo['group'], []):
            if familia not in presentes and (variante := nova(familia)):
                grupo['variants'].append(variante)
                novas.append(variante['pt'])
        for variante in grupo['variants']:
            acertar(variante)

    linha = lambda x: json.dumps(x, ensure_ascii=False)
    ARQUIVO.write_text('[\n' + ',\n'.join(
        linha({k: v for k, v in g.items() if k != 'variants'})[:-1] + ', "variants": [\n'
        + ',\n'.join('  ' + linha(v) for v in g['variants']) + '\n]}' for g in grupos) + '\n]\n')
    print(f'{len(novas)} equipamentos novos:', ', '.join(novas) or 'nenhum')
    print(sum(len(v.get('tiers', {})) for g in grupos for v in g['variants']), 'receitas que fogem do padrão do tier')


if __name__ == '__main__':
    main()
