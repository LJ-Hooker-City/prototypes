/* =====================================================================
   PropCare Inspections: shared page script

   Runs the small interactive bits on every page: mobile menu, tabs,
   pop-up and the demo booking form.

   The words, the shared top menu and the footer are NOT added here any more:
   build.mjs puts them straight into each page's HTML from content/*.md and
   templates/partials/. Run `node build.mjs` after changing either.
   ===================================================================== */
(function () {
  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector('[data-menu-button]');
  if (menuBtn) menuBtn.addEventListener('click', function () { document.getElementById('mobileMenu').classList.toggle('hidden'); });

  /* ---------- Tabs: buttons with data-tab="x" show the panel with data-panel="x" ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (group) {
    var tabs = group.querySelectorAll('[data-tab]'), panels = group.querySelectorAll('[data-panel]');
    function show(id) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === id;
        t.classList.toggle('border-sky-600', on); t.classList.toggle('text-sky-700', on);
        t.classList.toggle('border-transparent', !on); t.classList.toggle('text-slate-500', !on);
        t.setAttribute('aria-selected', String(on));
      });
      panels.forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-panel') !== id); });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-tab')); }); });
    if (tabs.length) show(tabs[0].getAttribute('data-tab'));
  });

  /* ---------- Pop-up (modal): data-modal-open="modal" opens #modal ---------- */
  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    var modal = document.getElementById(btn.getAttribute('data-modal-open'));
    if (!modal) return;
    btn.addEventListener('click', function () { modal.classList.remove('hidden'); });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-modal-close]')) modal.classList.add('hidden'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') modal.classList.add('hidden'); });
  });

  /* ---------- Demo form: shows the thank-you message and tells Amplitude about the booking; sends no form data ---------- */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('[data-form-success]');
      if (msg) msg.classList.remove('hidden');
      // Amplitude: count a completed booking (the browser only sends the form once required fields are filled)
      if (window.amplitude && typeof window.amplitude.track === 'function') window.amplitude.track('Booking');
    });
  });
})();
