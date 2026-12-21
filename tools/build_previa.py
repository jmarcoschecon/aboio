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
    i = html.find('function vgChFin(')
    j = html.find('\nfunction ', i + 10)
    html = html[:i] + html[i:j].replace('#4f7a3c', '#1f2937').replace('#c46a3a', '#c9bfae') + html[j:]
    # camada visual nova, depois do CSS original
    html = html.replace('</style>\n</head>', SKIN_CSS + '\n</style>\n</head>', 1)
    html = html.replace('</body>', '<script>' + SKIN_JS + '</script>\n</body>', 1)
    return html


def main():
    src = (ROOT / 'index.html').read_text(encoding='utf-8')
    vq = (ROOT / 'vaqueiro' / 'index.html').read_text(encoding='utf-8')
    out = ROOT / 'previa'
    (out / 'vaqueiro').mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(skin(src, False), encoding='utf-8')
    (out / 'vaqueiro' / 'index.html').write_text(skin(vq, True), encoding='utf-8')
    print('ok')


if __name__ == '__main__':
    main()
