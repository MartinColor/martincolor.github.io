/* Funciones compartidas por las páginas de Martín Color hechas para los anuncios
   (/herramientas/, /renner/ y /renner/impermeabilizantes/): carrusel infinito, menú del celular,
   aparición suave al bajar y aviso de consultas al Pixel de Meta (si está instalado). */
window.MC = (() => {
  const esc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const sinTildes = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/59891333337?text=';

  // Medición: si la web tiene el Pixel de Meta instalado, avisa cada consulta y cada producto visto. Si no, no hace nada.
  const medir = (categoria, ev, datos, extra) => { try { if (window.fbq) fbq('track', ev, Object.assign({content_category: categoria}, datos || {}, extra || {})); } catch (e) {} };

  // Carrusel infinito: repite las tarjetas tres veces y, cuando el dedo llega a una punta, vuelve al medio sin que se note.
  const carruseles = {};
  function carrusel(el, items, tarjeta) {
    const prev = carruseles[el.id]; if (prev) prev.parar();
    const infinito = items.length >= 3;
    el.innerHTML = (infinito ? [0, 1, 2] : [0]).map(() => items.map(tarjeta).join('')).join('');
    if (infinito) [...el.children].forEach((c, i) => { if (i < items.length || i >= items.length * 2) { c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a,button').forEach(x => x.tabIndex = -1); } });
    let ancho = 0, quieto, timer, pausa = 0, visible = false;
    const medirAncho = () => { const a = el.children[0], b = el.children[items.length]; ancho = infinito && a && b ? b.offsetLeft - a.offsetLeft : 0; };
    const centrar = () => { if (!ancho) return; if (el.scrollLeft < ancho * .5) el.scrollLeft += ancho; else if (el.scrollLeft > ancho * 1.5) el.scrollLeft -= ancho; };
    const alScroll = () => { if (!ancho) return; const max = el.scrollWidth - el.clientWidth; if (el.scrollLeft < 40 || el.scrollLeft > max - 40) centrar(); clearTimeout(quieto); quieto = setTimeout(centrar, 140); };
    const paso = dir => { const c = el.children[0]; if (!c) return; const d = c.getBoundingClientRect().width + 14; el.scrollBy({left: dir * d, behavior: reducir ? 'auto' : 'smooth'}); };
    const pausar = () => { pausa = Date.now() + 6000; };
    const margen = () => parseFloat(getComputedStyle(el).paddingLeft) || 0;
    requestAnimationFrame(() => { medirAncho(); if (ancho) el.scrollLeft = el.children[items.length].offsetLeft - margen(); });
    el.addEventListener('scroll', alScroll, {passive:true});
    ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach(ev => el.addEventListener(ev, pausar, {passive:true}));
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold:.4}) : null;
    if (io) io.observe(el);
    if (infinito && !reducir) timer = setInterval(() => { if (visible && Date.now() > pausa && !document.hidden) paso(1); }, 3200);
    const alGirar = () => { medirAncho(); centrar(); };
    addEventListener('resize', alGirar);
    carruseles[el.id] = {paso: d => { pausar(); paso(d); }, parar: () => { clearInterval(timer); clearTimeout(quieto); el.removeEventListener('scroll', alScroll); removeEventListener('resize', alGirar); if (io) io.disconnect(); }};
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-car]'); if (b && carruseles[b.dataset.car]) carruseles[b.dataset.car].paso(+b.dataset.dir); });

  // Aparición suave al bajar: todo queda visible aunque no corra.
  function revelar() {
    if (reducir || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.remove('pre'); io.unobserve(en.target); } }), {rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.rv').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); } });
  }

  // Menú del celular
  function menu() {
    const nav = document.getElementById('nav'), mb = document.getElementById('menu-btn'); if (!nav || !mb) return;
    const poner = abierto => { nav.classList.toggle('open', abierto); mb.setAttribute('aria-expanded', abierto); mb.setAttribute('aria-label', abierto ? 'Cerrar el menú' : 'Abrir el menú'); };
    mb.addEventListener('click', () => poner(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) poner(false); });
    document.addEventListener('click', e => { if (!e.target.closest('.top')) poner(false); });
  }

  return {esc, sinTildes, reducir, WA, medir, carruseles, carrusel, revelar, menu};
})();
