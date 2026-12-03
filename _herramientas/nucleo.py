"""Lectura de las páginas en castellano: trozos de texto y atributos que se traducen."""
import re

TOKEN = re.compile(r'(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', re.S)
ATRIB = re.compile(r'(\s)([\w:-]+)="([^"]*)"')
# Atributos con texto que lee la gente (o los lectores de pantalla)
ATRIB_TEXTO = {'aria-label', 'title', 'alt', 'placeholder', 'data-mas', 'data-menos'}
LETRAS = re.compile(r'[A-Za-zÁÉÍÓÚáéíóúñÑ]')


def atributos_texto(tag):
    """Nombres de los atributos de esta etiqueta que llevan texto para traducir."""
    d = dict((m.group(2), m.group(3)) for m in ATRIB.finditer(tag))
    nombres = set(ATRIB_TEXTO)
    if tag.startswith('<meta') and (d.get('name') == 'description' or d.get('property') in ('og:title', 'og:description')):
        nombres.add('content')
    if tag.startswith('<input') and d.get('name') == '_subject':
        nombres.add('value')
    return nombres


def textos(html):
    """Todos los textos traducibles de una página, en orden y sin repetir."""
    vistos = []
    def ver(t):
        t = t.strip()
        if LETRAS.search(re.sub(r'&\w+;', '', t)) and t not in vistos:
            vistos.append(t)
    for tok in TOKEN.split(html):
        if not tok or tok.startswith(('<!--', '<script', '<style', '<!')):
            continue
        if tok.startswith('<'):
            nombres = atributos_texto(tok)
            for m in ATRIB.finditer(tok):
                if m.group(2) in nombres:
                    ver(m.group(3))
        else:
            ver(tok)
    return vistos
