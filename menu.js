// Menú del móvil: panel bajo la cabecera con fondo oscurecido
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
const fondo = document.createElement('div'); fondo.className = 'menu-fondo'; document.body.appendChild(fondo);
function ponerMenu(abrir){
  menu.classList.toggle('abierto', abrir); document.body.classList.toggle('menu-abierto', abrir);
  burger.setAttribute('aria-expanded', abrir); burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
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
