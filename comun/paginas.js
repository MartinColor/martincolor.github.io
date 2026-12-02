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

  // Aparición suave al bajar (todo queda visible aunque no corra) y detalles de movimiento.
  function revelar() {
    const top = document.querySelector('.top');
    if (top) { const f = () => top.classList.toggle('baja', scrollY > 24); f(); addEventListener('scroll', f, {passive:true}); }
    if (reducir || !('IntersectionObserver' in window)) return;
    // Los elementos de una grilla entran uno detrás del otro.
    document.querySelectorAll('.rubros,.tipos,.sellos,.benef,.pasos,.ayuda,.mas-of,.pct,.datos').forEach(g => [...g.children].forEach((c, i) => { c.style.setProperty('--i', i); }));
    // Los porcentajes de la promo cuentan desde cero.
    const contar = el => { const m = el.textContent.match(/^(\d+)(.*)$/); if (!m || el.dataset.ok) return; el.dataset.ok = 1; const fin = +m[1], t0 = performance.now(); const paso = t => { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))) + m[2]; if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); };
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.remove('pre'); en.target.classList.add('visto'); en.target.querySelectorAll('.pct b').forEach(contar); if (en.target.matches('.pct')) en.target.querySelectorAll('b').forEach(contar); io.unobserve(en.target); } }), {rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.rv').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) el.classList.add('pre'); io.observe(el); });
    document.querySelectorAll('.pct:not(.rv)').forEach(el => io.observe(el));
    // Luz que acompaña al mouse en la portada de cada página (solo en computadora).
    const hero = document.querySelector('.hero');
    if (hero && matchMedia('(hover:hover) and (pointer:fine)').matches) hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); }, {passive:true});
  }

  // Menú del celular
  // Barra fija de abajo en el celular: las secciones principales y WhatsApp, siempre al alcance del pulgar.
  function barra() {
    if (document.querySelector('.barra')) return;
    const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const ruta = location.pathname.replace(/index\.html$/, '');
    const items = [['/', 'Inicio', 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10'], ['/renner/', 'Pinturas', 'M4 4h13v5H4zM17 6h3v6h-8v3M12 15v6'], ['/renner/impermeabilizantes/', 'Techos', 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z'], ['/herramientas/', 'Herramientas', 'M14 6a4 4 0 005 5l-9 9a2.1 2.1 0 01-3-3l9-9a4 4 0 00-2-2z']];
    const fab = document.querySelector('.wa-fab'), wa = fab ? fab.getAttribute('href') : WA + encodeURIComponent('Hola Martín Color, vengo de la página web');
    const nav = document.createElement('nav'); nav.className = 'barra'; nav.setAttribute('aria-label', 'Secciones principales');
    nav.innerHTML = items.map(([h, t, d]) => `<a href="${h}"${ruta === h ? ' aria-current="page"' : ''}>${ic(d)}<span>${t}</span></a>`).join('') + `<a class="wa" data-wa="general" data-cat="general" href="${esc(wa)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg><span>WhatsApp</span></a>`;
    document.body.appendChild(nav); document.body.classList.add('con-barra');
  }

  function menu() {
    barra();
    const nav = document.getElementById('nav'), mb = document.getElementById('menu-btn'); if (!nav || !mb) return;
    const poner = abierto => { nav.classList.toggle('open', abierto); mb.setAttribute('aria-expanded', abierto); mb.setAttribute('aria-label', abierto ? 'Cerrar el menú' : 'Abrir el menú'); };
    mb.addEventListener('click', () => poner(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) poner(false); });
    document.addEventListener('click', e => { if (!e.target.closest('.top')) poner(false); });
  }

  return {esc, sinTildes, reducir, WA, medir, carruseles, carrusel, revelar, menu};
})();
