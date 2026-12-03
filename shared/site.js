/* =====================================================================
   Keystone Inspections: shared page script

   1. Adds the shared top menu and footer to every page.
   2. Fills in every word on the page from the config files in /content.
   3. Runs the small interactive bits: mobile menu, tabs, pop-up, demo form.

   HOW PAGES ASK FOR WORDS (no words are typed into the HTML itself):
     data-copy="home.hero.title"           puts that text inside the element
     data-copy-attr="placeholder:book.form.name.placeholder; href:site.nav.button.href"
                                           sets attributes (several, split by ;)
     <template data-copy-each="home.faq.items"> ... </template>
                                           repeats its contents once per list item.
                                           Inside it, a path starting with "." is
                                           read from the current item (".title"),
                                           and "." alone is the item itself.
     data-copy-if=".popular"               keeps the element only if that value is true
     data-copy-rating=".rating"            colours a badge by Pass / Monitor / Repair
     data-copy-rating-border=".rating"     colours a left border the same way

   A path that doesn't exist shows up in red on the page as "missing copy".
   Each page loads, in this order, before </body>:
     content/site.js, that page's content file(s), shared/site.js, shared/style-picker.js
   ===================================================================== */
(function () {
  var SITE = window.SITE || {};

  /* ---------- Shared top menu and footer ---------- */
  var HEADER =
    '<div class="bg-slate-900 text-slate-200 text-sm">' +
      '<div class="max-w-6xl mx-auto px-4 py-2 flex flex-wrap justify-between gap-2">' +
        '<span data-copy="site.prototypeBanner.text"></span>' +
        '<a href="book.html" class="underline hover:text-white" data-copy="site.prototypeBanner.link"></a>' +
      '</div>' +
    '</div>' +
    '<nav class="bg-white/80 backdrop-blur border-b border-slate-200 sticky top-0 z-40">' +
      '<div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">' +
        '<a href="index.html" class="font-bold text-lg tracking-tight"><span data-copy="site.brand.icon"></span> <span data-copy="site.brand.name"></span> <span class="text-sky-600" data-copy="site.brand.nameHighlight"></span></a>' +
        '<button type="button" data-menu-button class="md:hidden p-2 rounded-lg hover:bg-slate-100" data-copy-attr="aria-label:site.nav.openMenu">☰</button>' +
        '<div class="hidden md:flex items-center gap-8 text-sm font-medium">' +
          '<template data-copy-each="site.nav.links"><a class="hover:text-sky-600" data-nav-link data-copy=".label" data-copy-attr="href:.href"></a></template>' +
          '<a class="bg-sky-600 text-white px-4 py-2 rounded-full hover:bg-sky-700 transition" data-copy="site.nav.button.label" data-copy-attr="href:site.nav.button.href"></a>' +
        '</div>' +
      '</div>' +
      '<div id="mobileMenu" class="hidden md:hidden border-t border-slate-200 px-4 py-3 space-y-2 text-sm font-medium bg-white">' +
        '<template data-copy-each="site.nav.links"><a class="block" data-copy=".label" data-copy-attr="href:.href"></a></template>' +
        '<a class="block text-sky-700" data-copy="site.nav.button.label" data-copy-attr="href:site.nav.button.href"></a>' +
      '</div>' +
    '</nav>';

  var FOOTER =
    '<footer class="bg-slate-900 text-slate-400 text-sm">' +
      '<div class="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-3">' +
        '<div>' +
          '<p class="font-bold text-white text-base"><span data-copy="site.brand.icon"></span> <span data-copy="site.brand.name"></span> <span data-copy="site.brand.nameHighlight"></span></p>' +
          '<p class="mt-2" data-copy="site.footer.about"></p>' +
        '</div>' +
        '<div>' +
          '<p class="font-semibold text-white" data-copy="site.footer.linksTitle"></p>' +
          '<ul class="mt-2 space-y-1"><template data-copy-each="site.nav.links"><li><a class="hover:text-white" data-copy=".label" data-copy-attr="href:.href"></a></li></template></ul>' +
        '</div>' +
        '<div>' +
          '<p class="font-semibold text-white" data-copy="site.footer.contactTitle"></p>' +
          '<ul class="mt-2 space-y-1">' +
            '<li><a class="hover:text-white" data-copy="site.contact.phone" data-copy-attr="href:site.contact.phoneHref"></a></li>' +
            '<li><a class="hover:text-white" data-copy="site.contact.email" data-copy-attr="href:site.contact.emailHref"></a></li>' +
            '<li data-copy="site.contact.hours"></li>' +
            '<li data-copy="site.contact.area"></li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="border-t border-slate-800">' +
        '<div class="max-w-6xl mx-auto px-4 py-4 flex flex-wrap justify-between gap-2">' +
          '<span data-copy="site.footer.copyright"></span><span data-copy="site.footer.builtWith"></span>' +
        '</div>' +
      '</div>' +
    '</footer>';

  function swapIn(selector, html) {
    var slot = document.querySelector(selector);
    if (slot) slot.outerHTML = html;
  }
  swapIn('[data-site-header]', HEADER);
  swapIn('[data-site-footer]', FOOTER);

  /* ---------- Fill in the words ---------- */
  var RATING = {
    Pass:    { badge: 'bg-emerald-100 text-emerald-800', border: 'border-emerald-500' },
    Monitor: { badge: 'bg-amber-100 text-amber-800',     border: 'border-amber-500' },
    Repair:  { badge: 'bg-rose-100 text-rose-800',       border: 'border-rose-500' }
  };

  function lookup(path, item) {
    var base = SITE, rest = path.trim();
    if (rest.charAt(0) === '.') { base = item; rest = rest.slice(1); if (!rest) return item; }
    return rest.split('.').reduce(function (v, key) { return v == null ? undefined : v[key]; }, base);
  }

  function missing(el, path) {
    console.warn('[copy] No text found for "' + path + '". Add it to the matching file in /content.');
    el.textContent = '⚠ missing copy: ' + path;
    el.classList.add('text-rose-600', 'font-mono', 'text-xs');
  }

  function addRating(el, attr, kind, item) {
    var r = RATING[lookup(el.getAttribute(attr), item)];
    if (r) el.className += ' ' + r[kind];
  }

  function fill(root, item) {
    root.querySelectorAll('[data-copy-if]').forEach(function (el) {
      if (!lookup(el.getAttribute('data-copy-if'), item)) el.remove();
    });
    root.querySelectorAll('[data-copy]').forEach(function (el) {
      if (!root.contains(el)) return;   // removed by data-copy-if
      var path = el.getAttribute('data-copy'), v = lookup(path, item);
      if (v == null || typeof v === 'object') missing(el, path); else el.textContent = v;
    });
    root.querySelectorAll('[data-copy-attr]').forEach(function (el) {
      el.getAttribute('data-copy-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':'); if (i < 0) return;
        var name = pair.slice(0, i).trim(), path = pair.slice(i + 1).trim(), v = lookup(path, item);
        if (v == null) console.warn('[copy] No text found for "' + path + '" (' + name + ').'); else el.setAttribute(name, v);
      });
    });
    root.querySelectorAll('[data-copy-rating]').forEach(function (el) { addRating(el, 'data-copy-rating', 'badge', item); });
    root.querySelectorAll('[data-copy-rating-border]').forEach(function (el) { addRating(el, 'data-copy-rating-border', 'border', item); });

    // Lists last, so the copies they make are filled with their own item.
    root.querySelectorAll('template[data-copy-each]').forEach(function (tpl) {
      var path = tpl.getAttribute('data-copy-each'), list = lookup(path, item);
      if (!Array.isArray(list)) { console.warn('[copy] "' + path + '" should be a list [ ... ].'); return; }
      list.forEach(function (entry, n) {
        var copy = tpl.content.cloneNode(true);
        fill(copy, entry);
        tpl.parentNode.insertBefore(copy, tpl);
      });
    });
  }
  fill(document, null);

  /* ---------- Highlight the current page in the menu ---------- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav-link]').forEach(function (a) {
    if ((a.getAttribute('href') || '') === here) a.classList.add('text-sky-600');
  });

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

  /* ---------- Weekdays only: a date box with data-weekdays-only refuses Saturdays and Sundays.
     The message shown comes from its data-weekend-message (set from content/). ---------- */
  document.querySelectorAll('input[type="date"][data-weekdays-only]').forEach(function (input) {
    function check() {
      var day = input.value ? new Date(input.value + 'T00:00:00').getDay() : -1;
      var weekend = day === 0 || day === 6;
      input.setCustomValidity(weekend ? input.getAttribute('data-weekend-message') || ' ' : '');
      input.classList.toggle('border-rose-500', weekend);
      if (weekend) input.reportValidity();
    }
    input.addEventListener('change', check);
    input.addEventListener('input', check);
  });

  /* ---------- Demo form: shows the thank-you message, sends nothing ---------- */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('[data-form-success]');
      if (msg) msg.classList.remove('hidden');
    });
  });
})();
