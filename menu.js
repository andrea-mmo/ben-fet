// Menú del móvil
const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
function cerrarMenu(){ menu.classList.remove('abierto'); burger.setAttribute('aria-expanded','false'); burger.setAttribute('aria-label','Abrir menú'); }
burger.addEventListener('click', () => {
  const abrir = !menu.classList.contains('abierto');
  menu.classList.toggle('abierto', abrir);
  burger.setAttribute('aria-expanded', abrir); burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
});
menu.addEventListener('click', e => { if (e.target.closest('a')) cerrarMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu(); });

// Cabecera fija: línea inferior al bajar
const cabFija = document.querySelector('.cabecera-fija');
if (cabFija) addEventListener('scroll', () => cabFija.classList.toggle('scroll', scrollY > 10), { passive: true });
