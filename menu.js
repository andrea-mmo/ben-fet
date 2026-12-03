// Menú del móvil: panel bajo la cabecera con fondo oscurecido
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
const fondo = document.createElement('div'); fondo.className = 'menu-fondo'; document.body.appendChild(fondo);
const ETIQUETAS = { es: ['Abrir menú', 'Cerrar menú'], en: ['Open menu', 'Close menu'], fr: ['Ouvrir le menu', 'Fermer le menu'], 'ca-valencia': ['Obrir el menú', 'Tancar el menú'] };
function ponerMenu(abrir){
  menu.classList.toggle('abierto', abrir); document.body.classList.toggle('menu-abierto', abrir);
  burger.setAttribute('aria-expanded', abrir); burger.setAttribute('aria-label', (ETIQUETAS[document.documentElement.lang] || ETIQUETAS.es)[abrir ? 1 : 0]);
}
const cerrarMenu = () => ponerMenu(false);
burger.addEventListener('click', () => ponerMenu(!menu.classList.contains('abierto')));
fondo.addEventListener('click', cerrarMenu);
menu.addEventListener('click', e => { if (e.target.closest('a')) cerrarMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu(); });
addEventListener('resize', () => { if (innerWidth > 1000) cerrarMenu(); });

// Cabecera fija: línea inferior al bajar
const cabFija = document.querySelector('.cabecera-fija');
if (cabFija) addEventListener('scroll', () => cabFija.classList.toggle('scroll', scrollY > 10), { passive: true });

// Selector de idioma de la cabecera: el botón abre y cierra la lista
const idiomas = document.querySelector('.idiomas');
if (idiomas) {
  const btn = idiomas.querySelector('.idiomas-btn');
  const ponerIdiomas = abrir => { idiomas.classList.toggle('abierto', abrir); btn.setAttribute('aria-expanded', abrir); };
  btn.addEventListener('click', () => { const abrir = !idiomas.classList.contains('abierto'); if (abrir) cerrarMenu(); ponerIdiomas(abrir); });
  document.addEventListener('click', e => { if (!idiomas.contains(e.target)) ponerIdiomas(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && idiomas.classList.contains('abierto')) { ponerIdiomas(false); btn.focus(); } });
}
