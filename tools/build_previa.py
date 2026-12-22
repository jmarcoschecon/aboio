#!/usr/bin/env python3
"""Gera a prévia do novo visual (previa/ e previa/vaqueiro/) a partir do app atual.
O app de produção (index.html, vaqueiro/) não é alterado."""
import re, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIN_CSS = (ROOT / 'tools' / 'skin.css').read_text(encoding='utf-8')
SKIN_JS = (ROOT / 'tools' / 'skin.js').read_text(encoding='utf-8')

EMOJI = re.compile(r'(?:[\U0001F300-\U0001FAFF]|[\u26A0\u2696\u2B06\u2B07\U0001F5A8])\ufe0f? ?')
FONTS = ('<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600'
         '&family=IBM+Plex+Mono:wght@400;500&family=Fraunces:opsz,wght@9..144,500&display=swap" rel="stylesheet">')


# cores dos gráficos: azul-marinho para o principal, pedra para o secundário, cobre para destaque
NAVY, STONE, SLATE, COPPER, RED, GREEN = '#1f2937', '#c9bfae', '#5b6676', '#9a5b1f', '#a33a2c', '#2f6b3a'
REMAP = {
    'vgChFin': {'#4f7a3c': NAVY, '#c46a3a': STONE},
    'fluxoSvg': {'#4f7a3c': NAVY, '#b23b2e': STONE},
    'vFluxo': {'#4f7a3c': NAVY, '#b23b2e': STONE, '#2a6f97': SLATE},
    'tarGraf': {'#2a6f97': SLATE, '#4f7a3c': GREEN, '#b23b2e': RED},
    'vgCiclo': {'#6f9150': SLATE, '#b07a45': COPPER, '#9a9ea6': '#8d877d', '#b5b8be': '#d8d1c4', '#eef0e6': '#f3efe7'},
    'vgChCusto': {'#2a78d6': NAVY, '#b07a45': STONE, '#c46a3a': COPPER},
    'vgChRebanho': {'#2a78d6': NAVY, '#d06a9a': '#c8813a', '#4f7a3c': SLATE},
    'vVisaoGeral': {'#4f7a3c': NAVY, '#b07a45': STONE},
    'paretoSvg': {'#1f6fae': '#c8813a'},
    'vEquipe': {'#4f7a3c': GREEN},
}


def recolor(html, fn, reps):
    i = html.find('function ' + fn + '(')
    if i < 0:
        return html
    j = html.find('\nfunction ', i + 10)
    part = html[i:j]
    for a, b in reps.items():
        part = part.replace(a, b)
    return html[:i] + part + html[j:]


def skin(html: str, vaqueiro: bool) -> str:
    up = '../../' if vaqueiro else '../'
    # caminhos: a prévia fica uma pasta (ou duas) abaixo da raiz
    html = html.replace('<script src="../config.js">', '<script src="config.js">') \
               .replace('<script src="../fb.js">', '<script src="fb.js">')
    html = html.replace('<script src="config.js">', f'<script src="{up}config.js">') \
               .replace('<script src="fb.js">', f'<script src="{up}fb.js">')
    html = re.sub(r'href="(\.\./)?icons/', f'href="{up}icons/', html)
    html = re.sub(r'<link rel="manifest"[^>]*>', '', html)
    html = html.replace("location.replace('vaqueiro/')", "location.replace('vaqueiro/')")
    # título da aba marca que é prévia
    html = re.sub(r'<title>(.*?)</title>', r'<title>\1 · prévia</title>', html, count=1)
    # fontes novas
    html = re.sub(r'<link href="https://fonts.googleapis.com/css2\?family=Cinzel[^>]*>', FONTS, html)
    # emojis de enfeite saem (✓ → ✕ ← ⇄ ficam: são sinais de texto)
    head, sep, body = html.partition('</head>')
    body = EMOJI.sub('', body)
    html = head + sep + body
    # gráfico financeiro: entradas em azul-marinho, saídas em pedra
    for fn, reps in REMAP.items():
        html = recolor(html, fn, reps)
    html = html.replace("const PCOR={A:'#c0453a',B:'#e0b23a',C:'#4f8a4c'};", "const PCOR={A:'#1f2937',B:'#8d877d',C:'#c9bfae'};")
    # app do vaqueiro: tarefa atrasada com marca lateral fina, sem fundo rosa
    html = html.replace(";border-left:6px solid #b23b2e!important;background:#fbe9e6!important", ";border-left:4px solid #a33a2c!important")
    html = html.replace('<div class="tar-bdg" style="margin-bottom:6px">ATRASADA há', '<div class="vq-late">Atrasada há')
    # camada visual nova, depois do CSS original
    html = html.replace('</style>\n</head>', SKIN_CSS + '\n</style>\n</head>', 1)
    html = html.replace('</body>', '<script>' + SKIN_JS + '</script>\n</body>', 1)
    return html


def main():
    if 'pv-mais' in (ROOT / 'index.html').read_text(encoding='utf-8'):
        sys.exit('O visual novo já está no app oficial (21/12/2026). Esta prévia não é mais necessária.')
    src = (ROOT / 'index.html').read_text(encoding='utf-8')
    vq = (ROOT / 'vaqueiro' / 'index.html').read_text(encoding='utf-8')
    out = ROOT / 'previa'
    (out / 'vaqueiro').mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(skin(src, False), encoding='utf-8')
    (out / 'vaqueiro' / 'index.html').write_text(skin(vq, True), encoding='utf-8')
    print('ok')


if __name__ == '__main__':
    main()
