// Formulario de presupuesto: selector de servicio y envío. Lo usan la portada y las páginas de servicio,
// en castellano, inglés, francés y valenciano (el idioma sale de <html lang>). El servicio se envía siempre en castellano.
const TXT = {
  es: { privacidad: 'Tienes que aceptar la política de privacidad.', campos: 'Rellena los campos marcados con *.', email: 'Revisa el email, parece que no está bien escrito.',
        sinConectar: 'El formulario todavía no está conectado (falta el correo de la empresa).', enviando: 'Enviando…', enviar: 'Enviar solicitud',
        gracias: '¡Gracias! Hemos recibido tu mensaje y te contestaremos pronto.', error: 'No se ha podido enviar. Inténtalo de nuevo o llámanos por teléfono.' },
  en: { privacidad: 'Please accept the privacy policy.', campos: 'Please fill in the fields marked with *.', email: 'Please check your email address; it doesn’t look right.',
        sinConectar: 'The form is not connected yet (the company email is missing).', enviando: 'Sending…', enviar: 'Send request',
        gracias: 'Thank you! We’ve received your message and will reply soon.', error: 'Your message couldn’t be sent. Please try again or give us a call.' },
  fr: { privacidad: 'Veuillez accepter la politique de confidentialité.', campos: 'Veuillez remplir les champs marqués d’un *.', email: 'Vérifiez votre adresse e-mail, elle semble incorrecte.',
        sinConectar: 'Le formulaire n’est pas encore connecté (il manque l’e-mail de l’entreprise).', enviando: 'Envoi…', enviar: 'Envoyer la demande',
        gracias: 'Merci ! Nous avons bien reçu votre message et vous répondrons rapidement.', error: 'L’envoi a échoué. Réessayez ou appelez-nous.' },
  'ca-valencia': { privacidad: 'Has d’acceptar la política de privacitat.', campos: 'Ompli els camps marcats amb *.', email: 'Revisa el correu electrònic, sembla que no està ben escrit.',
        sinConectar: 'El formulari encara no està connectat (falta el correu de l’empresa).', enviando: 'S’està enviant…', enviar: 'Enviar la sol·licitud',
        gracias: 'Gràcies! Hem rebut el teu missatge i et respondrem prompte.', error: 'No s’ha pogut enviar. Torna-ho a intentar o telefona’ns.' },
};
const T = TXT[document.documentElement.lang] || TXT.es;

// Selector de servicio con el estilo de la web (sustituye al desplegable gris del navegador)
document.querySelectorAll('.selector').forEach(sel => {
  const btn = sel.querySelector('.selector-btn'), lista = sel.querySelector('.selector-lista'),
        texto = sel.querySelector('#sel-texto'), campo = sel.querySelector('input'),
        opciones = [...lista.querySelectorAll('[role=option]')], vacio = texto.textContent;
  const abrir = si => { lista.hidden = !si; btn.setAttribute('aria-expanded', si); sel.classList.toggle('abierto', si);
    document.body.classList.toggle('sheet-abierto', si && matchMedia('(max-width:560px)').matches);
    if (si) { const o = opciones.find(o => o.getAttribute('aria-selected') === 'true');
      lista.scrollTop = o ? o.offsetTop - 40 : 0; (o || opciones[0]).focus({ preventScroll: true }); } };
  const elegir = o => { opciones.forEach(x => x.setAttribute('aria-selected', x === o)); campo.value = o.dataset.v;
    texto.textContent = o.textContent; sel.classList.add('elegido'); abrir(false); btn.focus(); };
  opciones.forEach(o => { o.tabIndex = -1; o.addEventListener('click', () => elegir(o)); });
  // En las páginas de servicio el formulario llega con su servicio ya elegido
  const previo = opciones.find(o => o.dataset.v === sel.closest('form').dataset.servicio);
  if (previo) { opciones.forEach(x => x.setAttribute('aria-selected', x === previo)); campo.value = previo.dataset.v;
    texto.textContent = previo.textContent; sel.classList.add('elegido'); }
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
  sel.closest('form').addEventListener('reset', () => { campo.value = ''; texto.textContent = vacio;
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
  if (falta){ aviso(falta.type === 'checkbox' ? T.privacidad : T.campos, 'err'); falta.focus(); return; }
  const email = form.email;
  if (email && email.value && !email.checkValidity()){ aviso(T.email, 'err'); email.focus(); return; }
  if (!FORM_ENDPOINT){ aviso(T.sinConectar, 'err'); return; }
  boton.disabled = true; boton.textContent = T.enviando; aviso('');
  try {
    const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    form.reset(); aviso(T.gracias, 'ok');
  } catch {
    aviso(T.error, 'err');
  } finally { boton.disabled = false; boton.textContent = T.enviar; }
});
