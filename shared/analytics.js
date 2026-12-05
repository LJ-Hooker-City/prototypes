/* =====================================================================
   Amplitude analytics: starts Amplitude on every page

   Each template's <head> loads Amplitude's script, then this file:
     <script src="https://cdn.amplitude.com/script/e437686c765b8b87ddd245fa9e883081.js"></script>
     <script src="shared/analytics.js"></script>

   Project "default", US region. The key is Amplitude's public,
   ingestion-only project key, so it is fine in page source.

   Records visits (sessions), page views and clicks, session replay, and
   the "Booking" event that shared/site.js sends when the booking form is sent.

   ENVIRONMENT: every event gets an "environment" property, worked out from
   the web address, so local and testing traffic can be filtered out of the
   real numbers:
     local       this computer (localhost, 127.0.0.1, or a double-clicked file)
     testing     the GitHub Pages preview (*.github.io)
     production  anywhere else (the real site, once there is one)
   ===================================================================== */
(function () {
  var API_KEY = 'e437686c765b8b87ddd245fa9e883081';

  function environment() {
    var host = location.hostname;
    if (location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.localhost')) return 'local';
    if (host.endsWith('.github.io')) return 'testing';
    return 'production';
  }
  var ENV = environment();
  window.KEYSTONE_ENV = ENV;

  if (!window.amplitude) {
    console.error('[amplitude] the Amplitude script did not load: no events will be sent');
    return;
  }

  // Adds environment to every event (page views, clicks, sessions, Booking...).
  window.amplitude.add({
    name: 'keystone-environment',
    type: 'enrichment',
    setup: function () { return Promise.resolve(); },
    execute: function (event) {
      event.event_properties = Object.assign({}, event.event_properties, { environment: ENV });
      return Promise.resolve(event);
    }
  });

  if (window.sessionReplay) window.amplitude.add(window.sessionReplay.plugin({ sampleRate: 1, serverZone: 'US' }));

  window.amplitude.init(API_KEY, {
    serverZone: 'US', // Pass 'EU' only for EU-residency projects.
    autocapture: true
  });

  // Also store it on the visitor, so whole sessions can be filtered by environment.
  if (window.amplitude.Identify) window.amplitude.identify(new window.amplitude.Identify().set('environment', ENV));
})();
