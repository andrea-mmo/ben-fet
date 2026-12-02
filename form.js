// Formulario de presupuesto: selector de servicio y envío. Lo usan la portada y las páginas de servicio.

// Selector de servicio con el estilo de la web (sustituye al desplegable gris del navegador)
document.querySelectorAll('.selector').forEach(sel => {
  const btn = sel.querySelector('.selector-btn'), lista = sel.querySelector('.selector-lista'),
        texto = sel.querySelector('#sel-texto'), campo = sel.querySelector('input'),
        opciones = [...lista.querySelectorAll('[role=option]')];
  const abrir = si => { lista.hidden = !si; btn.setAttribute('aria-expanded', si); sel.classList.toggle('abierto', si);
    document.body.classList.toggle('sheet-abierto', si && matchMedia('(max-width:560px)').matches);
    if (si) { const o = opciones.find(o => o.getAttribute('aria-selected') === 'true');
      lista.scrollTop = o ? o.offsetTop - 40 : 0; (o || opciones[0]).focus({ preventScroll: true }); } };
  const elegir = o => { opciones.forEach(x => x.setAttribute('aria-selected', x === o)); campo.value = o.dataset.v;
    texto.textContent = o.dataset.v; sel.classList.add('elegido'); abrir(false); btn.focus(); };
  opciones.forEach(o => { o.tabIndex = -1; o.addEventListener('click', () => elegir(o)); });
  // En las páginas de servicio el formulario llega con su servicio ya elegido
  const previo = opciones.find(o => o.dataset.v === sel.closest('form').dataset.servicio);
  if (previo) { opciones.forEach(x => x.setAttribute('aria-selected', x === previo)); campo.value = previo.dataset.v;
    texto.textContent = previo.dataset.v; sel.classList.add('elegido'); }
  btn.addEventListener('click', () => abrir(lista.hidden));
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); abrir(true); } });
  lista.addEventListener('keydown', e => {
    const i = opciones.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); opciones[Math.min(i + 1, opciones.length - 1)].focus({ preventScroll: false }); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); opciones[Math.max(i - 1, 0)].focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i > -1) elegir(opciones[i]); }
    else if (e.key === 'Escape' || e.key === 'Tab') { abrir(false); if (e.key === 'Escape') btn.focus(); }
  });
  document.addEventListener('click', e => { if (!sel.contains(e.target)) abrir(false); });
  sel.querySelector('.sel-cerrar').addEventListener('click', e => { e.stopPropagation(); abrir(false); btn.focus(); });
  sel.closest('form').addEventListener('reset', () => { campo.value = ''; texto.textContent = 'Elegir…';
    sel.classList.remove('elegido'); opciones.forEach(x => x.setAttribute('aria-selected', 'false')); });
});

// Formulario: se conecta con Formspree (https://formspree.io). Cuando tengamos el correo
// de la empresa, se crea el formulario allí y se pega aquí su dirección (https://formspree.io/f/xxxxxxx).
const FORM_ENDPOINT = '';
const form = document.getElementById('form'), estado = document.getElementById('estado'), boton = form.querySelector('button');
function aviso(texto, tipo){ estado.textContent = texto; estado.className = tipo || ''; }
form.addEventListener('submit', async e => {
  e.preventDefault();
  const falta = [...form.querySelectorAll('[required]')].find(c => c.type === 'checkbox' ? !c.checked : !c.value.trim());
  if (falta){ aviso(falta.type === 'checkbox' ? 'Tienes que aceptar la política de privacidad.' : 'Rellena los campos marcados con *.', 'err'); falta.focus(); return; }
  const email = form.email;
  if (email && email.value && !email.checkValidity()){ aviso('Revisa el email, parece que no está bien escrito.', 'err'); email.focus(); return; }
  if (!FORM_ENDPOINT){ aviso('El formulario todavía no está conectado (falta el correo de la empresa).', 'err'); return; }
  boton.disabled = true; boton.textContent = 'Enviando…'; aviso('');
  try {
    const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    form.reset(); aviso('¡Gracias! Hemos recibido tu mensaje y te contestaremos pronto.', 'ok');
  } catch {
    aviso('No se ha podido enviar. Inténtalo de nuevo o llámanos por teléfono.', 'err');
  } finally { boton.disabled = false; boton.textContent = 'Enviar solicitud'; }
});
