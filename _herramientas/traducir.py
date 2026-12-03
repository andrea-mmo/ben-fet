"""Genera la web en inglés (/en/), francés (/fr/) y valenciano (/va/) a partir de las páginas en castellano.

Uso, desde la carpeta de la web:  python3 _herramientas/traducir.py

Las páginas en castellano son las de verdad: se editan ellas y luego se vuelve a ejecutar
este script. Si falta la traducción de algún texto, el script para y dice cuál; se añade
en textos.py y se vuelve a ejecutar. También pone en las páginas en castellano el selector
de idioma y los enlaces hreflang. Las páginas legales y la 404 se quedan solo en castellano.
(La carpeta empieza por _ para que GitHub Pages no la publique.)
"""
import json, posixpath, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from nucleo import TOKEN, ATRIB, atributos_texto, LETRAS
from textos import TEXTOS, ASUNTO, IDIOMA
from textos_va import VALENCIA

RAIZ = Path(__file__).resolve().parent.parent
DOMINIO = 'https://www.limpiezasbenfet.com/'
IDIOMAS = ('en', 'fr', 'va')
LOCALE = {'es': 'es_ES', 'en': 'en_GB', 'fr': 'fr_FR', 'va': 'ca_ES'}
# El valenciano va en /va/, pero para el navegador y Google es catalán (ca); lang="ca-valencia" lo distingue
LANG = {'es': 'es', 'en': 'en', 'fr': 'fr', 'va': 'ca-valencia'}
HREFLANG = {'es': 'es', 'en': 'en', 'fr': 'fr', 'va': 'ca'}
MAPA = {'en': 'en', 'fr': 'fr', 'va': 'ca'}
PAGINAS = {
    'index.html': {'en': 'en/index.html', 'fr': 'fr/index.html', 'va': 'va/index.html'},
    'servicios-de-limpieza/hogares/index.html': {'en': 'en/cleaning-services/homes/index.html', 'fr': 'fr/services-de-nettoyage/domicile/index.html', 'va': 'va/serveis-de-neteja/llars/index.html'},
    'servicios-de-limpieza/empresas/index.html': {'en': 'en/cleaning-services/businesses/index.html', 'fr': 'fr/services-de-nettoyage/entreprises/index.html', 'va': 'va/serveis-de-neteja/empreses/index.html'},
    'servicios-de-limpieza/pulido-de-suelos/index.html': {'en': 'en/cleaning-services/floor-polishing/index.html', 'fr': 'fr/services-de-nettoyage/polissage-des-sols/index.html', 'va': 'va/serveis-de-neteja/poliment-de-sols/index.html'},
}
SEL = re.compile(r'<!--idiomas-->.*?<!--/idiomas-->', re.S)
ALT = re.compile(r'<!--alternativas-->.*?<!--/alternativas-->\n?', re.S)
faltan = set()


def version(pagina, idioma):
    return pagina if idioma == 'es' else PAGINAS[pagina][idioma]


def url(ruta):
    """Dirección pública de una página (las index.html, en forma de carpeta)."""
    return DOMINIO + ruta[:-len('index.html')] if ruta.endswith('index.html') else DOMINIO + ruta


def relativa(destino, desde, carpeta):
    rel = posixpath.relpath(destino, posixpath.dirname(desde) or '.')
    if carpeta:
        rel = posixpath.dirname(rel)
        return './' if rel in ('', '.') else rel + '/'
    return rel


def traduce(texto, idioma):
    t = texto.strip()
    if not LETRAS.search(re.sub(r'&\w+;', '', t)):  # «.&nbsp;*» no es texto
        return texto
    if t not in TEXTOS:
        faltan.add(t)
        return texto
    par = TEXTOS[t]
    if par is None:
        nuevo = t
    elif idioma == 'va':
        if t not in VALENCIA:
            faltan.add('[va] ' + t)
            return texto
        nuevo = VALENCIA[t]
    else:
        nuevo = par[0 if idioma == 'en' else 1]
    if idioma == 'fr':  # espacio fino que no se corta antes de ? ! : ;
        nuevo = re.sub(r' ([?!:;])', ' \\1', nuevo)
    ini = texto[:len(texto) - len(texto.lstrip())]
    fin = texto[len(texto.rstrip()):]
    return ini + nuevo + fin


def enlace(valor, origen, destino, idioma):
    """Cambia una ruta de la página en castellano por la que toca desde la versión traducida."""
    absoluta = valor.startswith(DOMINIO)
    if absoluta:
        valor = valor[len(DOMINIO):] or './'
    elif re.match(r'^([a-z]+:|#|//)', valor) or not valor:
        return valor
    ruta, resto = re.match(r'([^#?]*)(.*)', valor).groups()
    sep = ''
    carpeta = ruta.endswith('/') or ruta in ('.', './')
    base = '' if absoluta else posixpath.dirname(origen)
    objetivo = posixpath.normpath(posixpath.join(base, ruta))
    if objetivo == '.':
        objetivo = ''
    clave = posixpath.join(objetivo, 'index.html') if carpeta else objetivo
    if clave in PAGINAS:
        clave = PAGINAS[clave][idioma]
    if absoluta:
        return url(clave) + sep + resto
    if carpeta and not clave.endswith('index.html'):
        clave = posixpath.join(clave, 'index.html')
    return relativa(clave, destino, carpeta) + sep + resto


def etiqueta(tag, origen, destino, idioma):
    nombres = atributos_texto(tag)
    d = dict((m.group(2), m.group(3)) for m in ATRIB.finditer(tag))
    def cambia(m):
        nombre, valor = m.group(2), m.group(3)
        if nombre in nombres:
            if nombre == 'value' and d.get('name') == '_subject':
                valor = valor + ASUNTO[idioma]
            else:
                valor = traduce(valor, idioma)
        elif nombre == 'src' and 'maps.google.com' in valor:
            valor = valor.replace('hl=es', 'hl=' + MAPA[idioma])
        elif nombre in ('href', 'src') or (nombre == 'content' and d.get('property') == 'og:url'):
            valor = enlace(valor, origen, destino, idioma)
        elif nombre == 'content' and d.get('property') == 'og:locale':
            valor = LOCALE[idioma]
        elif tag.startswith('<html') and nombre == 'lang':
            valor = LANG[idioma]
        return f'{m.group(1)}{nombre}="{valor}"'
    return ATRIB.sub(cambia, tag)


NOMBRES = {'es': 'Español', 'en': 'English', 'fr': 'Français', 'va': 'Valencià'}
FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'


def selector(pagina, idioma_actual):
    """Selector de idioma: en el ordenador, un botón con el idioma actual que despliega la lista;
    en el móvil, la lista se ve siempre dentro del menú, solo con los códigos."""
    destino = version(pagina, idioma_actual)
    enlaces = ''.join(
        f'<a href="{relativa(version(pagina, i), destino, True)}" hreflang="{HREFLANG[i]}" lang="{LANG[i]}"'
        + (' aria-current="page"' if i == idioma_actual else '') + f'><span>{NOMBRES[i]}</span><b>{i.upper()}</b></a>'
        for i in ('es',) + IDIOMAS)
    etiqueta = IDIOMA[idioma_actual]
    return ('<!--idiomas--><div class="idiomas">'
            f'<button type="button" class="idiomas-btn" aria-expanded="false" aria-controls="idiomas-lista" '
            f'aria-label="{etiqueta}: {NOMBRES[idioma_actual]}">{idioma_actual.upper()}{FLECHA}</button>'
            f'<div class="idiomas-lista" id="idiomas-lista" role="group" aria-label="{etiqueta}">{enlaces}</div>'
            '</div><!--/idiomas-->')


def alternativas(pagina):
    lineas = [f'<link rel="alternate" hreflang="{HREFLANG[i]}" href="{url(version(pagina, i))}">' for i in ('es',) + IDIOMAS]
    lineas.append(f'<link rel="alternate" hreflang="x-default" href="{url(pagina)}">')
    return '<!--alternativas-->\n' + '\n'.join(lineas) + '\n<!--/alternativas-->\n'


def prepara_castellano(pagina):
    """Pone (o actualiza) el selector de idioma y los hreflang en la página en castellano."""
    p = RAIZ / pagina
    html = p.read_text()
    if SEL.search(html):
        html = SEL.sub(lambda m: selector(pagina, 'es'), html)
    else:
        html = html.replace('<div class="menu-cta">', selector(pagina, 'es') + '<div class="menu-cta">', 1)
    if ALT.search(html):
        html = ALT.sub(lambda m: alternativas(pagina), html)
    else:
        html = re.sub(r'(<link rel="canonical"[^>]*>\n)', lambda m: m.group(1) + alternativas(pagina), html, count=1)
    assert SEL.search(html) and ALT.search(html), pagina
    p.write_text(html)
    return html


def genera(pagina, html, idioma):
    destino = version(pagina, idioma)
    html = SEL.sub('<!--idiomas--><!--/idiomas-->', html)
    trozos = []
    for tok in TOKEN.split(html):
        if not tok or tok.startswith(('<!--', '<!')):
            trozos.append(tok)
        elif tok.startswith('<script'):
            apertura, cuerpo = tok.split('>', 1)
            apertura = etiqueta(apertura + '>', pagina, destino, idioma)
            if 'application/ld+json' in apertura:
                datos = json.loads(cuerpo[:-len('</script>')])
                datos['description'] = traduce(datos['description'], idioma)
                cuerpo = '\n' + json.dumps(datos, ensure_ascii=False, indent=1) + '\n</script>'
            trozos.append(apertura + cuerpo)
        elif tok.startswith('<style'):
            trozos.append(tok)
        elif tok.startswith('<'):
            trozos.append(etiqueta(tok, pagina, destino, idioma))
        else:
            trozos.append(traduce(tok, idioma))
    salida = ''.join(trozos)
    salida = SEL.sub(lambda m: selector(pagina, idioma), salida)
    salida = ALT.sub(lambda m: alternativas(pagina), salida)
    return destino, salida


def main():
    resultados = []
    for pagina in PAGINAS:
        html = prepara_castellano(pagina)
        for idioma in IDIOMAS:
            resultados.append(genera(pagina, html, idioma))
    if faltan:
        print('Faltan traducciones en _herramientas/textos.py:')
        for t in sorted(faltan):
            print('  ' + json.dumps(t, ensure_ascii=False))
        sys.exit(1)
    for destino, salida in resultados:
        p = RAIZ / destino
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(salida)
        print('escrita', destino)


if __name__ == '__main__':
    main()
