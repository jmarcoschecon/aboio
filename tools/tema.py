#!/usr/bin/env python3
"""Gera o modo escuro do Aboio a partir do CSS do próprio app e coloca o botão de trocar tema.

Rodar de novo é seguro: o bloco anterior (entre os marcadores) é trocado pelo novo.
Uso: python3 tools/tema.py   (altera index.html e vaqueiro/index.html)
"""
import re, colorsys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
P = 'html[data-tema=escuro]'
INI, FIM = '/*TEMA-ESCURO-INI*/', '/*TEMA-ESCURO-FIM*/'
JINI, JFIM = '/*TEMA-JS-INI*/', '/*TEMA-JS-FIM*/'
HINI, HFIM = '<!--TEMA-HEAD-INI-->', '<!--TEMA-HEAD-FIM-->'

# cores fixas do modo escuro (as que têm papel definido)
FIXO = {
    '#1f2937': '#e9e4da',  # azul-marinho como texto/traço principal -> marfim
    '#1f1b16': '#ebe6dc', '#3d362d': '#d9d3c8', '#374151': '#cfc9be', '#4a443a': '#c9c3b8', '#3d372d': '#c9c3b8',
    '#5e554a': '#a8a196', '#5f6878': '#a39e95', '#6b7280': '#9c968b', '#7b7266': '#958e83',
    '#8a909b': '#8f8a80', '#8d877d': '#8f8a80', '#9ca3af': '#8a857b', '#7a7264': '#8f8a80',
    '#fff': '#1b1f24', '#ffffff': '#1b1f24', '#fdfbf7': '#1b1f24', '#fffdf9': '#15181c',
    '#f7f4ee': '#131619', '#f9f7f2': '#1f242a', '#fbf8f2': '#1f242a', '#f1ece3': '#171a1e',
    '#c9bfae': '#6f685e', '#d8d1c4': '#4c4740', '#5b6676': '#93a0b2', '#2b3647': '#2b3340',
    '#9a5b1f': '#e3a868', '#7a4614': '#ebb57d', '#c8813a': '#d08f4c',
    '#a33a2c': '#ec8576', '#b23b2e': '#ec8576', '#8f2f22': '#f0a092', '#9b2c1f': '#f0a092', '#9a3b2e': '#ec8576',
    '#2f6b3a': '#7cc590', '#2f7a45': '#7cc590', '#3d6e3a': '#7cc590', '#4f7a3c': '#8fbf75',
}


def hx(c):
    c = c.lower()
    if len(c) == 4:
        c = '#' + ''.join(ch * 2 for ch in c[1:])
    return c


def rgb2hex(r, g, b):
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(v * 255))) for v in (r, g, b))


def dk(c):
    """Cor equivalente no modo escuro."""
    c = hx(c)
    if c in FIXO:
        return FIXO[c]
    r, g, b = (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if s < 0.22 or (l > 0.9 and s < 0.6):           # neutros
        if l >= 0.5:                                  # fundo claro -> fundo escuro
            l2, s2 = 0.10 + (1 - l) * 0.9, min(s, 0.12)
        else:                                         # texto escuro -> texto claro
            l2, s2 = 0.95 - l * 0.5, min(s, 0.15)
    else:                                             # cores com tom
        if l > 0.82:
            l2, s2 = 0.15 + (1 - l) * 0.5, s * 0.35   # fundo tingido -> tingido escuro
        elif l < 0.38:
            l2, s2 = 0.74, min(1, s * 0.9)            # texto colorido escuro -> claro
        else:
            l2, s2 = max(l, 0.56), s
    return rgb2hex(*colorsys.hls_to_rgb(h, l2, s2))


def dk_rgba(m, sombra=False):
    r, g, b, a = int(m.group(1)), int(m.group(2)), int(m.group(3)), float(m.group(4))
    if sombra:
        return 'rgba(0,0,0,%.2f)' % min(0.6, a * 2.5)
    lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
    if lum < 0.35:                                    # linhas e véus escuros -> claros
        return 'rgba(235,230,220,%s)' % m.group(4)
    if lum > 0.85:                                    # véus claros -> escuros
        return 'rgba(0,0,0,%.2f)' % min(0.5, a * 1.5)
    c = dk('#%02x%02x%02x' % (r, g, b))
    return 'rgba(%d,%d,%d,%s)' % (int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), m.group(4))


RGBA = re.compile(r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)')
HEX = re.compile(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b')


def map_valor(prop, val):
    sombra = prop.strip() in ('box-shadow', 'text-shadow', 'filter')
    val = RGBA.sub(lambda m: dk_rgba(m, sombra), val)
    if sombra and 'inset' not in val:
        val = HEX.sub(lambda m: '#000', val)
    else:
        val = HEX.sub(lambda m: dk(m.group(0)), val)
    return val


def tem_cor(v):
    return bool(HEX.search(v) or RGBA.search(v))


def prefixa(sel):
    out = []
    for s in sel.split(','):
        s = s.strip()
        if not s:
            continue
        if s in (':root', 'html'):
            out.append(P)
        elif s == 'body':
            out.append(P + ' body')
        elif s.startswith('html'):
            out.append(P + s[4:])
        else:
            out.append(P + ' ' + s)
    return ','.join(out)


def blocos(css):
    """Divide CSS em (cabeçalho, corpo) no nível de cima."""
    i, n, res = 0, len(css), []
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        head = css[i:j].strip()
        d, k = 1, j + 1
        while k < n and d:
            if css[k] == '{':
                d += 1
            elif css[k] == '}':
                d -= 1
            k += 1
        res.append((head, css[j + 1:k - 1]))
        i = k
    return res


def converte(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out = []
    for head, body in blocos(css):
        if head.startswith('@media') or head.startswith('@supports'):
            inner = converte(body)
            if inner:
                out.append(head + '{' + inner + '}')
            continue
        if head.startswith('@'):
            continue
        decls = []
        for d in body.split(';'):
            if ':' not in d:
                continue
            p, v = d.split(':', 1)
            if p.strip().startswith('--') or tem_cor(v):
                decls.append(p.strip() + ':' + map_valor(p, v).strip())
        if decls:
            out.append(prefixa(head) + '{' + ';'.join(decls) + '}')
    return '\n'.join(out)


def regras_inline(js):
    """Cores escritas direto no HTML que o JS monta (gráficos, etiquetas)."""
    out, vis = [], set()

    def add(r):
        if r not in vis:
            vis.add(r)
            out.append(r)
    for c in set(re.findall(r'fill="(#[0-9a-fA-F]{3,6})"', js)):
        add('%s [fill="%s"]{fill:%s}' % (P, c, dk(c)))
    for c in set(re.findall(r'stroke="(#[0-9a-fA-F]{3,6})"', js)):
        add('%s [stroke="%s"]{stroke:%s}' % (P, c, dk(c)))
    for c in set(re.findall(r'background:(#[0-9a-fA-F]{3,6})\b', js)):
        add('%s [style*="background:%s"]{background-color:%s!important}' % (P, c, dk(c)))
    for c in set(re.findall(r'(?:^|[;"\' ])color:(#[0-9a-fA-F]{3,6})\b', js)):
        add('%s [style^="color:%s"],%s [style*=";color:%s"],%s [style*=" color:%s"]{color:%s!important}' % (P, c, P, c, P, c, dk(c)))
    for c in set(re.findall(r'border(?:-left|-top|-color)?:[^;"\']*?(#[0-9a-fA-F]{3,6})\b', js)):
        add('%s [style*="%s"]{border-color:%s}' % (P, c, dk(c)))
    return '\n'.join(sorted(out))


EXTRA = '''
/* papéis que não seguem a inversão automática */
html[data-tema=escuro]{color-scheme:dark}
html[data-tema=escuro] .top{background:#0e1114;border-bottom:1px solid rgba(235,230,220,.06)}
html[data-tema=escuro] .top h1{color:#ebe6dc}
html[data-tema=escuro] nav.bottom{background:#0e1114;border-top:1px solid rgba(235,230,220,.06)}
html[data-tema=escuro] nav.side{background:#16191d!important;border-right-color:rgba(235,230,220,.06)!important}
html[data-tema=escuro] .btn.pri{background:#d08f4c;border-color:#d08f4c;color:#1a1205}
html[data-tema=escuro] .btn.pri:hover{background:#e3a868}
html[data-tema=escuro] #toast,html[data-tema=escuro] .ctip{background:#ebe6dc;color:#131619}
html[data-tema=escuro] .vq-sn.on{background:#d08f4c;color:#1a1205}
html[data-tema=escuro] .pill{background:rgba(235,230,220,.06);border-color:rgba(235,230,220,.12);color:#cfc9bf}
html[data-tema=escuro] .pill.warn{background:#d08f4c;color:#1a1205}
html[data-tema=escuro] .pl-farm,html[data-tema=escuro] nav.side a.pl-vq{background:#1f242a}
html[data-tema=escuro] nav.side a.pl-it.on{background:#3a2c1f;color:#ebb57d}
html[data-tema=escuro] .ov{background:rgba(0,0,0,.6)}
html[data-tema=escuro] input,html[data-tema=escuro] select,html[data-tema=escuro] textarea{color:#ebe6dc}
html[data-tema=escuro] input::placeholder,html[data-tema=escuro] textarea::placeholder{color:#7d776d}
html[data-tema=escuro] .fld input,html[data-tema=escuro] .fld select,html[data-tema=escuro] .fld textarea,html[data-tema=escuro] .fbar input,html[data-tema=escuro] .fbar select,html[data-tema=escuro] .psel{background:#15181c;border-color:rgba(235,230,220,.14)}
html[data-tema=escuro] img.touro{filter:none}
html[data-tema=escuro] main input[type=checkbox]{accent-color:#d08f4c}
html[data-tema=escuro] a{color:#e3a868}
html[data-tema=escuro] .vg-big>div[data-act]:hover,html[data-tema=escuro] .row:hover{background:#22272e}
html[data-tema=escuro] .vg-al.bad,html[data-tema=escuro] .vg-al.warn{background:#251c1a;border-color:#45302a!important}
html[data-tema=escuro] .vg-chip{background:rgba(0,0,0,.2)}
/* app do vaqueiro não usa as abas do painel */
body.vq #pvSub{display:none!important}
/* botão de tema */
#temaBt{width:36px;height:36px;flex:none;display:flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#cfc9bf;cursor:pointer;padding:0}
#temaBt:hover{background:rgba(255,255,255,.06);color:#fff}
#temaBt svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.6;fill:none}
#temaBt:focus-visible{outline:2px solid #c8813a;outline-offset:2px}
'''

HEAD = HINI + '''<script>try{var t=localStorage.getItem('aboio_tema');if(t!=='claro'&&t!=='escuro')t=matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro';document.documentElement.setAttribute('data-tema',t);var mt=document.querySelector('meta[name=theme-color]');if(mt)mt.setAttribute('content',t==='escuro'?'#0e1114':'#1f2937')}catch(e){}</script>''' + HFIM

JS = JINI + r'''
(function(){
 var LUA='<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',SOL='<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>';
 function atual(){return document.documentElement.getAttribute('data-tema')==='escuro'?'escuro':'claro'}
 function aplica(t,salva){document.documentElement.setAttribute('data-tema',t);if(salva){try{localStorage.setItem('aboio_tema',t)}catch(e){}}
  var mt=document.querySelector('meta[name=theme-color]');if(mt)mt.setAttribute('content',t==='escuro'?'#0e1114':'#1f2937');botao()}
 function botao(){var top=document.querySelector('.top');if(!top)return;var b=document.getElementById('temaBt');
  if(!b){b=document.createElement('button');b.type='button';b.id='temaBt';b.addEventListener('click',function(){aplica(atual()==='escuro'?'claro':'escuro',true)});
   var st=document.getElementById('status');if(st&&st.parentNode===top)top.insertBefore(b,st);else top.appendChild(b)}
  var esc=atual()==='escuro';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(esc?SOL:LUA)+'</svg>';
  b.setAttribute('aria-label',esc?'Mudar para o modo claro':'Mudar para o modo escuro');b.title=b.getAttribute('aria-label')}
 try{var mq=matchMedia('(prefers-color-scheme: dark)');var f=function(e){var s=null;try{s=localStorage.getItem('aboio_tema')}catch(x){}if(s!=='claro'&&s!=='escuro')aplica(e.matches?'escuro':'claro',false)};
  mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f)}catch(e){}
 botao();setInterval(function(){if(!document.getElementById('temaBt'))botao()},2000);
})();
''' + JFIM


def aplica(path):
    html = path.read_text(encoding='utf-8')
    html = re.sub(re.escape(INI) + '.*?' + re.escape(FIM), '', html, flags=re.S)
    html = re.sub(r'<script>' + re.escape(JINI) + '.*?' + re.escape(JFIM) + '</script>\n?', '', html, flags=re.S)
    html = re.sub(re.escape(HINI) + '.*?' + re.escape(HFIM), '', html, flags=re.S)
    i, j = html.find('<style>'), html.find('</style>')
    css = html[i + 7:j]
    js = html[j:]
    escuro = converte(css) + '\n' + regras_inline(js) + '\n' + EXTRA
    html = html[:j] + INI + '\n' + escuro + '\n' + FIM + '\n' + html[j:]
    html = html.replace('<style>', HEAD + '\n<style>', 1)
    html = html.replace('</body>', '<script>' + JS + '</script>\n</body>', 1)
    path.write_text(html, encoding='utf-8')
    return len(escuro)


if __name__ == '__main__':
    for f in ('index.html', 'vaqueiro/index.html'):
        print(f, aplica(ROOT / f))
