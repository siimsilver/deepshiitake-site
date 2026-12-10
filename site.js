// Deep Shiitake website: starts the demo on Play, handles the store buttons and the launch email box.
(() => {
  // ---- Fill these in when they exist ----
  // Store pages (also in src/demo.ts for the buy screen inside the demo).
  const STORE_LINKS = { steam: '', ios: '' };
  // MailerLite form "action" URL, like https://assets.mailerlite.com/jsonp/123456/forms/987654321/subscribe
  const NEWSLETTER_ACTION = '';
  const CONTACT = 'info@deepshiitake.com';

  const $ = (id) => document.getElementById(id);

  // Prices: euros in Europe, dollars elsewhere.
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* dollars */ }
  const price = zone.startsWith('Europe/') ? '4,99 €' : '$4.99';
  document.querySelectorAll('.price').forEach((el) => { el.textContent = price; });

  // ---- store buttons
  const STORE_NAME = { steam: 'Steam', ios: 'the App Store' };
  for (const store of ['steam', 'ios']) {
    const a = $(store === 'steam' ? 'buy-steam' : 'buy-ios');
    if (a && STORE_LINKS[store]) {
      a.href = STORE_LINKS[store];
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }
  /** Store page not live yet: point to the launch email box instead. */
  function notSoldYet(store) {
    $('notify-text').textContent = `Deep Shiitake is coming to ${STORE_NAME[store]} soon. Leave your email and you'll hear the day it opens.`;
    $('notify').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => $('email').focus({ preventScroll: true }), 500);
  }
  const count = (name) => window.dsCount && window.dsCount(name);
  function buy(store) {
    count(`buy-${store}`);
    if (STORE_LINKS[store]) window.open(STORE_LINKS[store], '_blank', 'noopener');
    else notSoldYet(store);
  }
  document.querySelectorAll('.store').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (STORE_LINKS[a.dataset.store]) return; // a normal link
      e.preventDefault();
      count(`buy-${a.dataset.store}`);
      notSoldYet(a.dataset.store);
    });
  });
  // The demo's own buy screen asks the page.
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin || !e.data || e.data.type !== 'deepshiitake:buy') return;
    if (e.data.store === 'steam' || e.data.store === 'ios') buy(e.data.store);
  });

  // ---- the demo: loads only when asked
  const PHONE = '(max-width: 700px), (max-height: 520px) and (orientation: landscape)';
  const frame = $('frame');
  const fs = $('fullscreen');
  // (The coming-soon page has no demo.)
  if (frame) $('start').addEventListener('click', () => {
    count('play-demo');
    const f = document.createElement('iframe');
    f.src = 'play/';
    f.title = 'Deep Shiitake demo';
    f.allow = 'fullscreen; gamepad; autoplay';
    // The game is landscape: a phone held upright gets asked to turn sideways (CSS shows this).
    const turn = document.createElement('div');
    turn.className = 'turn';
    turn.innerHTML = '<span class="turn-phone" aria-hidden="true"></span><span>Turn your phone sideways to play</span>';
    frame.replaceChildren(f, turn);
    frame.classList.add('playing');
    f.focus();
    if (window.matchMedia(PHONE).matches) frame.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (document.fullscreenEnabled) fs.hidden = false;
  });
  // Turning a phone sideways mid-page: bring the game back to the top of the screen.
  window.matchMedia('(max-height: 520px) and (orientation: landscape)').addEventListener('change', (e) => {
    if (e.matches && frame && frame.classList.contains('playing')) setTimeout(() => frame.scrollIntoView({ block: 'start' }), 300);
  });
  if (fs) fs.addEventListener('click', () => {
    if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
  });

  // ---- launch email
  const form = $('notify-form');
  const msg = $('form-msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('email').value.trim();
    msg.classList.remove('error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = 'That email looks off. Check it and try again.';
      msg.classList.add('error');
      return;
    }
    count('email-signup');
    if (!NEWSLETTER_ACTION) {
      // No list service connected yet: let the visitor email us instead.
      window.location.href = `mailto:${CONTACT}?subject=${encodeURIComponent('Tell me when Deep Shiitake launches')}`;
      msg.textContent = 'Your mail app should open. Send that email and you are on the list.';
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const body = new FormData();
      body.append('fields[email]', email);
      body.append('ml-submit', '1');
      body.append('anticsrf', 'true');
      await fetch(NEWSLETTER_ACTION, { method: 'POST', body, mode: 'no-cors' });
      msg.textContent = 'Done. Check your inbox to confirm, then we will email you on launch day.';
      form.reset();
    } catch (err) {
      msg.textContent = `Could not reach the sign-up service. Try again, or email ${CONTACT}.`;
      msg.classList.add('error');
    } finally {
      button.disabled = false;
    }
  });
})();
