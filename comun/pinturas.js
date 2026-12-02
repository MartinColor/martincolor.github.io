/* Productos Renner para /renner/ y /renner/impermeabilizantes/: tarjeta, mensaje de WhatsApp y ficha del producto.
   Los productos salen de /datos/renner.js. Los mensajes de WhatsApp son los mismos que usa la portada. */
window.MCP = (() => {
  const {esc, sinTildes, WA} = MC;
  const $ = id => document.getElementById(id);
  const slug = t => sinTildes(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const LISTA = (window.MC_RENNER || []).map(f => Object.assign({}, f, {id: slug(f.n), _t: sinTildes(f.n + ' ' + f.c + ' ' + (f.b || ''))}));
  const PROMO = window.MC_RENNER_PROMO || {};
  const sinEnvase = f => f.e === 'Consultá envases';
  const msg = f => { const env = sinEnvase(f) ? '' : ` (${f.e})`; return f.p ? `Hola Martín Color, quiero ${f.n}${env} a ${f.p}` : `Hola Martín Color, quería consultar el descuento de ${f.n}${env}`; };
  const wa = f => WA + encodeURIComponent(msg(f));
  const valor = f => f.p ? parseFloat((String(f.p).match(/\$\s*([\d.]+)/) || [])[1]?.replace(/\./g, '')) || undefined : undefined;
  const medir = (ev, f, extra) => MC.medir('pinturas-renner', ev, f ? Object.assign({content_name:f.n, content_ids:[f.id], content_type:'product'}, valor(f) ? {value:valor(f), currency:'UYU'} : {}) : null, extra);
  const icoWa = '<svg class="wa-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg>';

  const tarjeta = f => `<figure class="card"><button type="button" class="card-img foto" data-p="${f.id}" aria-label="Ver ${esc(f.n)}"><img src="/${esc(f.img)}" alt="${esc(f.n)}" loading="lazy" decoding="async" width="464" height="520">${f.ult ? '<span class="card-ult">¡Últimas unidades!</span>' : ''}</button><p class="card-b">${esc(f.c)}</p><figcaption class="card-n" style="-webkit-line-clamp:2;min-height:calc(1.35em * 2)">${esc(f.n)}</figcaption><p class="card-e">${sinEnvase(f) ? 'Consultá envases' : esc(f.e)}</p><p class="card-p">${f.p ? `<b>${esc(f.p)}</b>${f.p2 ? `<small>${esc(f.p2)}</small>` : ''}` : '<em>Hasta 40% off</em><small>Consultá el descuento</small>'}</p><a class="card-wa" data-p="${f.id}" href="${wa(f)}" target="_blank" rel="noopener">${icoWa}${f.p ? 'Pedilo' : 'Consultar'}</a>${f.mp ? `<a class="card-mp" data-mp="${f.id}" href="${esc(f.mp)}" target="_blank" rel="noopener">Mercado Pago · ${esc(f.mpp)}</a>` : ''}</figure>`;

  // Avisos al Pixel (si está instalado): consulta por WhatsApp y clic en Mercado Pago.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me"]');
    if (a) return medir('Contact', a.dataset.p ? LISTA.find(f => f.id === a.dataset.p) : null, {origen: a.dataset.wa || 'producto'});
    const m = e.target.closest('a[data-mp]');
    if (m) medir('InitiateCheckout', LISTA.find(f => f.id === m.dataset.mp), {origen: 'mercado-pago'});
  });

  // Ficha del producto con «otros productos» abajo. Link directo: ?p=<nombre-del-producto>
  function ficha() {
    const d = $('ficha'); if (!d) return;
    let conEntrada = false;
    const url = id => { const u = new URL(location.href); id ? u.searchParams.set('p', id) : u.searchParams.delete('p'); return u; };
    function llenar(f) {
      $('f-img').src = '/' + f.img; $('f-img').alt = f.n;
      $('f-cat').textContent = f.c; $('f-nombre').textContent = f.n;
      $('f-det').textContent = f.b || ''; $('f-det').hidden = !f.b;
      $('f-env').textContent = 'Presentaciones: ' + (sinEnvase(f) ? 'consultá' : f.e);
      $('f-precio').innerHTML = f.p ? `<b>${esc(f.p)}</b>${f.p2 ? `<small>${esc(f.p2)}</small>` : ''}` : '<em>Consultá el descuento · hasta 40% off</em>';
      $('f-wa').href = wa(f); $('f-wa').dataset.p = f.id; $('f-wa-t').textContent = f.p ? 'Pedilo por WhatsApp' : 'Consultar por WhatsApp';
      $('f-mp').innerHTML = [[f.mp, f.mpp], [f.mp2, f.mpp2]].filter(x => x[0]).map(x => `<a class="btn btn-mp" data-mp="${f.id}" href="${esc(x[0])}" target="_blank" rel="noopener" style="width:100%">Pagar con Mercado Pago · ${esc(x[1])}</a>`).join('');
      $('f-nota').textContent = (f.mp ? 'Con Mercado Pago, hasta 12 cuotas sin interés. ' : '') + (PROMO.nota || '');
      let otras = LISTA.filter(x => x !== f && x.c === f.c);
      if (otras.length < 3) otras = otras.concat(LISTA.filter(x => x !== f && x.c !== f.c)).slice(0, 12);
      $('f-otras-t').textContent = otras.every(x => x.c === f.c) ? 'Otros productos: ' + f.c.toLowerCase() : 'Otros productos Renner';
      MC.carrusel($('car-otras'), otras, tarjeta);
      d.querySelector('.ficha-in').scrollTop = 0;
      medir('ViewContent', f);
    }
    const mostrar = () => { if (!d.open) { d.showModal ? d.showModal() : d.setAttribute('open', ''); document.documentElement.style.overflow = 'hidden'; } };
    function abrir(f, desdeHistorial) {
      const ya = d.open; llenar(f); mostrar();
      if (desdeHistorial) conEntrada = true; else if (ya) history.replaceState({p:f.id}, '', url(f.id)); else { history.pushState({p:f.id}, '', url(f.id)); conEntrada = true; }
    }
    function cerrar(desdeHistorial) {
      if (d.open) { d.close ? d.close() : d.removeAttribute('open'); }
      document.documentElement.style.overflow = '';
      if (MC.carruseles['car-otras']) MC.carruseles['car-otras'].parar();
      if (!desdeHistorial) { if (conEntrada) history.back(); else history.replaceState(null, '', url('')); }
      conEntrada = false;
    }
    document.addEventListener('click', e => { const b = e.target.closest('.card-img[data-p]'); if (!b) return; const f = LISTA.find(x => x.id === b.dataset.p); if (f) abrir(f); });
    $('ficha-x').addEventListener('click', () => cerrar());
    d.addEventListener('click', e => { if (e.target === d) cerrar(); });
    d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('p'); const f = id && LISTA.find(x => x.id === id); if (f) abrir(f, true); else if (d.open) cerrar(true); });
    const ini = new URLSearchParams(location.search).get('p'), f0 = ini && LISTA.find(x => x.id === ini.toLowerCase());
    if (f0) { llenar(f0); mostrar(); }
  }

  return {LISTA, slug, msg, wa, tarjeta, ficha, medir};
})();
