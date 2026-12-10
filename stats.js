// Cookie-free visitor stats (no cookies, no personal data, so no consent banner).
// Off until one of these is filled in (see SITE.md):
//   GoatCounter: the site code from https://www.goatcounter.com (e.g. 'deepshiitake' for deepshiitake.goatcounter.com)
//   Cloudflare Web Analytics: the token from the Cloudflare dashboard (Analytics & Logs > Web Analytics)
(() => {
  const GOATCOUNTER = '';
  const CLOUDFLARE_TOKEN = '';

  // window.dsCount('play-demo') records a click as an event (GoatCounter only; does nothing otherwise).
  window.dsCount = () => {};

  if (GOATCOUNTER) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
    document.head.append(s);
    window.dsCount = (name) => {
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true });
    };
  } else if (CLOUDFLARE_TOKEN) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({ token: CLOUDFLARE_TOKEN });
    document.head.append(s);
  }
})();
