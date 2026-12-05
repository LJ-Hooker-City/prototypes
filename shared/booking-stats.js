/* =====================================================================
   📊 Booking stats (prototype tool, not part of the real site)

   Measures the site's main success number: BOOKINGS PER 100 VISITS.

     - A "visit" is one browsing session (opening the site in a tab and
       clicking around counts once, however many pages are viewed).
     - A "booking" is a completed booking form (the form with data-demo-form).
     - Bookings per 100 visits = bookings ÷ visits × 100.

   Adds a round 📊 button to the bottom-right of every page. It opens a
   panel showing visits, bookings and bookings per 100 visits, with a
   "Reset" button. The numbers are kept in THIS BROWSER ONLY, so they
   are for trying the idea out, not real visitor figures.

   Real figures come from Amplitude (set up in each template's <head>):
   shared/site.js sends a "Booking" event when the booking form is sent, and
   Amplitude counts sessions itself, so the number to watch there is
   Booking events per 100 sessions.

   Each page loads it with ONE line just before </body>:
     <script src="shared/booking-stats.js"></script>
   To remove it from a page, delete that one <script> line.
   ===================================================================== */
(function () {
  var KEY = 'keystone-booking-stats';
  var SESSION_KEY = 'keystone-visit-counted';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { visits: 0, bookings: 0 }; }
    catch (e) { return { visits: 0, bookings: 0 }; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  var stats = load();

  /* ---------- Count a visit once per browsing session ---------- */
  var newVisit = true;
  try {
    newVisit = !sessionStorage.getItem(SESSION_KEY);
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch (e) {}
  if (newVisit) { stats.visits += 1; save(stats); }

  /* ---------- Count a booking when the booking form is sent ----------
     The browser only fires "submit" once every required field is filled. */
  document.addEventListener('submit', function (e) {
    if (!e.target.matches || !e.target.matches('form[data-demo-form]')) return;
    stats = load();
    stats.bookings += 1;
    save(stats);
    render();
  });

  function rate(s) {
    return s.visits ? (s.bookings / s.visits * 100).toFixed(1) : '0.0';
  }

  /* ---------- 📊 button and panel ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#bs-fab { position: fixed; right: 1rem; bottom: 1rem; z-index: 2147483000; width: 3.25rem; height: 3.25rem; border-radius: 50%; border: 1px solid #ccc; background: #fff; font-size: 1.5rem; line-height: 1; cursor: pointer; box-shadow: 0 3px 12px rgba(0,0,0,.25); display: grid; place-items: center; padding: 0; }',
    '#bs-panel { position: fixed; right: 1rem; bottom: 5rem; z-index: 2147483000; width: min(300px, calc(100vw - 2rem)); background: #fff; color: #222; border: 1px solid #ddd; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.2); padding: 1rem; font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }',
    '#bs-panel[hidden] { display: none; }',
    '#bs-panel h2 { margin: 0 0 .75rem; font-size: 15px; font-weight: 700; }',
    '#bs-panel .bs-big { font-size: 2.25rem; font-weight: 800; line-height: 1; }',
    '#bs-panel .bs-label { color: #666; font-size: 12px; margin-top: .25rem; }',
    '#bs-panel .bs-row { display: flex; gap: 1.5rem; margin-top: 1rem; padding-top: .75rem; border-top: 1px solid #eee; }',
    '#bs-panel .bs-row strong { display: block; font-size: 1.25rem; }',
    '#bs-panel .bs-note { margin: .75rem 0 0; color: #777; font-size: 12px; }',
    '#bs-panel button { margin-top: .75rem; border: 1px solid #ccc; background: #f7f7f7; border-radius: 8px; padding: .35rem .8rem; cursor: pointer; font: inherit; }'
  ].join('\n');
  document.head.appendChild(css);

  var fab = document.createElement('button');
  fab.id = 'bs-fab';
  fab.type = 'button';
  fab.title = 'Booking stats';
  fab.setAttribute('aria-label', 'Booking stats');
  fab.textContent = '📊';

  var panel = document.createElement('div');
  panel.id = 'bs-panel';
  panel.hidden = true;
  panel.innerHTML =
    '<h2>📊 Booking stats</h2>' +
    '<div class="bs-big" data-bs="rate"></div>' +
    '<div class="bs-label">bookings per 100 visits</div>' +
    '<div class="bs-row">' +
      '<div><strong data-bs="visits"></strong><span class="bs-label">visits</span></div>' +
      '<div><strong data-bs="bookings"></strong><span class="bs-label">bookings</span></div>' +
    '</div>' +
    '<p class="bs-note">Counted in this browser only (prototype). A visit is one browsing session; a booking is a sent booking form.</p>' +
    '<button type="button" data-bs="reset">Reset</button>';

  function render() {
    var s = load();
    panel.querySelector('[data-bs="rate"]').textContent = rate(s);
    panel.querySelector('[data-bs="visits"]').textContent = s.visits;
    panel.querySelector('[data-bs="bookings"]').textContent = s.bookings;
  }

  fab.addEventListener('click', function () { panel.hidden = !panel.hidden; render(); });
  panel.querySelector('[data-bs="reset"]').addEventListener('click', function () {
    save({ visits: 0, bookings: 0 });
    render();
  });

  document.body.appendChild(panel);
  document.body.appendChild(fab);
  render();
})();
