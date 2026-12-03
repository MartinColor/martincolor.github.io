/* Portada del sitio (/index.html): banner que desliza, carruseles sin precio y aviso de «abierto ahora».
   No muestra precios: cada tarjeta lleva a la página donde está el precio. */
(() => {
  const {esc, reducir} = MC, $ = id => document.getElementById(id);
  const L = window.MC_HERRAMIENTAS || [], R = window.MC_RENNER || [], PROMO = window.MC_RENNER_PROMO || {};
  const slug = t => MC.sinTildes(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const recorte = f => `<img src="/${f.f}" alt="" loading="lazy" decoding="async" width="720" height="900">`;

  // ----- Textos que salen de las listas -----
  const frases = ['Pinturas Renner con hasta 40% off', 'Herramientas INGCO, Wadfow y Lüsqtoff', 'Impermeabilizantes para tu techo', 'Color a medida', 'Te asesoramos antes de venderte', 'Envíos a todo el país'];
  $('cinta').innerHTML = [0, 1, 2, 3].map(() => frases.map(t => `<span>${esc(t)}</span>`).join('')).join('');
  if (PROMO.descuentos) $('pct').innerHTML = PROMO.descuentos.map(d => `<div><b>${esc(d[0])}</b><span>${esc(d[1])}</span></div>`).join('');
  if (PROMO.vigencia) { $('vigencia').hidden = false; $('vigencia').lastElementChild.textContent = PROMO.vigencia; }
  if (L.length) {
    const max = Math.max(...L.map(f => f.o)), min = Math.min(...L.map(f => f.o)), orden = L.slice().sort((a, b) => b.o - a.o), fan = [];
    orden.forEach(f => { if (fan.length < 3 && !fan.some(x => x.k === f.k)) fan.push(f); });
    orden.forEach(f => { if (fan.length < 3 && !fan.includes(f)) fan.push(f); });
    $('bn-herr').innerHTML = `${L.filter(f => f.o).length} herramientas en oferta: <b>hasta ${max}% OFF</b>.`;
    $('bn-herr-v').innerHTML = [fan[1], fan[2], fan[0]].filter(Boolean).map(f => `<span class="card-img">${recorte(f)}</span>`).join('');
    $('rubro-herr').innerHTML = recorte(fan[0]); $('rubro-herr-t').textContent = (window.MC_NAVIDAD && MC_NAVIDAD.terminada) ? 'Consultá los precios' : `Hasta ${max}% OFF`;
    // Carrusel de herramientas (sin precio)
    let dest = L.filter(f => f.o >= 20); if (dest.length < 4) dest = orden.slice(0, 10);
    const tHerr = f => `<figure class="card"><a class="card-img" href="/herramientas/?p=${encodeURIComponent(f.c)}" aria-label="Ver ${esc(f.n)}">${recorte(f)}${f.o ? `<span class="card-off">${f.o}% OFF</span>` : ''}</a><p class="card-b">${esc(f.b)}</p><figcaption class="card-n">${esc(f.n)}</figcaption><a class="card-ver" href="/herramientas/?p=${encodeURIComponent(f.c)}">Ver precio →</a></figure>`;
    $('herr').hidden = false; MC.carrusel($('car-herr'), dest, tHerr);
  }
  if (R.length) {
    // Carrusel de pinturas (sin precio): un poco de cada tipo
    const cats = ['Látex y paredes', 'Frentes e impermeabilizantes', 'Maderas Majestic', 'Pisos y texturas', 'Esmaltes'], sel = [];
    for (let i = 0; i < 3; i++) cats.forEach(c => { const x = R.filter(f => f.c === c)[i]; if (x) sel.push(x); });
    const tPint = f => `<figure class="card"><a class="card-img foto" href="/renner/?p=${slug(f.n)}" aria-label="Ver ${esc(f.n)}"><img src="/${esc(f.img)}" alt="" loading="lazy" decoding="async" width="464" height="520"></a><p class="card-b">${esc(f.c)}</p><figcaption class="card-n" style="-webkit-line-clamp:2;min-height:calc(1.35em * 2)">${esc(f.n)}</figcaption><p class="card-of">Hasta 40% off</p><a class="card-ver" href="/renner/?p=${slug(f.n)}">Ver producto →</a></figure>`;
    if (sel.length) { $('pint').hidden = false; MC.carrusel($('car-pint'), sel, tPint); }
  }

  // ----- Banner que desliza (infinito) -----
  const pista = $('bn'), originales = [...pista.children], n = originales.length;
  if (n > 1) {
    // Se agrega una copia del último adelante y del primero atrás; al llegar a una copia, salta sin que se note.
    const c1 = originales[0].cloneNode(true), cN = originales[n - 1].cloneNode(true);
    [c1, cN].forEach(c => { c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.querySelectorAll('a,button').forEach(x => x.tabIndex = -1); c.querySelectorAll('h1').forEach(h => { const h2 = document.createElement('h2'); h2.className = 'bn-t'; h2.innerHTML = h.innerHTML; h.replaceWith(h2); }); });
    pista.append(c1); pista.prepend(cN);
    const ancho = () => pista.clientWidth;
    let actual = 0, quieto, timer, pausa = 0;
    const ir = (i, suave) => pista.scrollTo({left: (i + 1) * ancho(), behavior: suave && !reducir ? 'smooth' : 'auto'});
    const puntos = $('bn-puntos');
    puntos.innerHTML = originales.map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" aria-label="${esc(s.getAttribute('aria-label') || 'Banner ' + (i + 1))}" data-i="${i}"></button>`).join('');
    const marcar = () => [...puntos.children].forEach((b, i) => b.setAttribute('aria-selected', i === actual));
    // La sección que entra en pantalla lleva la clase «on»: con ella aparecen animados el texto y la imagen.
    if (!reducir && 'IntersectionObserver' in window) { pista.classList.add('anim'); const ioS = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle('on', en.isIntersecting)), {root: pista, threshold: .5}); [...pista.children].forEach(x => ioS.observe(x)); }
    const asentar = () => { let i = Math.round(pista.scrollLeft / ancho()) - 1; if (i < 0) { i = n - 1; ir(i); } else if (i >= n) { i = 0; ir(i); } actual = i; marcar(); };
    pista.scrollLeft = ancho();
    pista.addEventListener('scroll', () => { clearTimeout(quieto); quieto = setTimeout(asentar, 120); }, {passive:true});
    const pausar = () => { pausa = Date.now() + 9000; };
    ['pointerdown', 'touchstart', 'wheel', 'focusin', 'mouseenter'].forEach(ev => pista.addEventListener(ev, pausar, {passive:true}));
    const mover = d => { pausar(); pista.scrollTo({left: pista.scrollLeft + d * ancho(), behavior: reducir ? 'auto' : 'smooth'}); };
    $('bn-ant').addEventListener('click', () => mover(-1)); $('bn-sig').addEventListener('click', () => mover(1));
    puntos.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pausar(); ir(+b.dataset.i, true); } });
    let visible = true; if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold:.3}).observe(pista);
    if (!reducir) timer = setInterval(() => { if (visible && !document.hidden && Date.now() > pausa) pista.scrollTo({left: pista.scrollLeft + ancho(), behavior: 'smooth'}); }, 5500);
    addEventListener('resize', () => ir(actual));
  }

  // ----- Marcas en movimiento -----
  const marcas = ['Renner', 'Glidden', 'PPG', 'INGCO', 'Lüsqtoff', 'Wadfow'];
  if ($('marq')) $('marq').innerHTML = [0, 1, 2, 3].map(() => marcas.map((m, i) => `<span${i % 2 ? ' class="lleno"' : ''}>${m}</span>`).join('')).join('');

  // ----- Abierto ahora (mismo horario que la portada anterior) -----
  try {
    const d = new Date(new Date().toLocaleString('en-US', {timeZone:'America/Montevideo'})), w = d.getDay(), m = d.getHours() * 60 + d.getMinutes();
    let on = false; if (w >= 1 && w <= 5) on = (m >= 495 && m < 735) || (m >= 840 && m < 1080); if (w === 6) on = m >= 510 && m < 750;
    const e = $('ahora'); e.hidden = false; if (on) e.classList.add('on'); e.lastElementChild.textContent = on ? 'Abierto ahora' : 'Cerrado ahora';
  } catch (x) {}

  // ----- Avisos al Pixel (si está instalado): consulta por WhatsApp, con la categoría de la sección -----
  document.addEventListener('click', e => { const a = e.target.closest('a[href*="wa.me"]'); if (!a) return; const s = a.closest('[data-cat]'); MC.medir((s && s.dataset.cat) || 'general', 'Contact', null, {origen: 'portada'}); });

  MC.revelar();
  MC.menu();
})();
