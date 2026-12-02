/* Pixel de Meta de Martín Color.
   Para cambiar de Pixel: cambiar el número entre comillas de la línea de abajo. Con las comillas vacías no carga nada ni mide nada. Sirve para toda la web: portada, /herramientas/, /renner/ e impermeabilizantes. */
window.MC_PIXEL_ID = '29379456588383920'; // conjunto de datos «martincolor.github.io» (Meta, cuenta Pinturería Martin Color)

(() => {
  const ID = String(window.MC_PIXEL_ID || '').trim();
  if (!/^\d{8,20}$/.test(ID)) return;
  // Código base de Meta
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', ID);
  fbq('track', 'PageView');

  // Las páginas nuevas avisan sus propios eventos (con producto y precio). En el catálogo completo (/catalogo/) se avisa desde acá:
  // cada botón de WhatsApp = Contact, cada botón de Mercado Pago = InitiateCheckout, con la categoría según la sección.
  if (window.MC) return;
  const CATEGORIA = {blackfriday:'herramientas', cyber:'herramientas', tolsen:'herramientas', videos:'herramientas',
    inicio:'pinturas-renner', renner:'pinturas-renner', productos:'pinturas-renner', qualyvinil:'pinturas-renner', fichas:'pinturas-renner',
    automotriz:'automotriz', industrial:'industrial', obras:'asesoramiento', asesoramiento:'asesoramiento'};
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="wa.me"], a[href*="mpago.la"], a[href*="mercadopago"]'); if (!a) return;
    const sec = a.closest('section[id], header[id]'), cat = (sec && CATEGORIA[sec.id]) || (a.closest('#zoom') ? 'herramientas' : 'general');
    try { fbq('track', /wa\.me/.test(a.href) ? 'Contact' : 'InitiateCheckout', {content_category: cat, origen: 'catalogo' + (sec ? '-' + sec.id : '')}); } catch (x) {}
  });
})();
