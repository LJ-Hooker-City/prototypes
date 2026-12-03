// =====================================================================
// Words used on EVERY page: brand name, top menu, footer, contact details.
//
// How to edit: change only the text between the "quotes". Keep the quotes,
// the commas at the ends of lines and the { } [ ] brackets as they are.
// Each page shows these words wherever it has data-copy="site.something".
// =====================================================================
window.SITE = window.SITE || {};

SITE.site = {
  brand: {
    name: "Keystone",
    nameHighlight: "Inspections",
    icon: "🏠"
  },

  prototypeBanner: {
    text: "Prototype only. Keystone Inspections is a pretend business made for design testing.",
    link: "Book an inspection"
  },

  nav: {
    openMenu: "Open menu",
    links: [
      { label: "Home", href: "index.html" },
      { label: "Services", href: "services.html" },
      { label: "Sample report", href: "sample-report.html" },
      { label: "Pricing", href: "index.html#pricing" },
      { label: "Find us", href: "find-us.html" }
    ],
    button: { label: "Book an inspection", href: "book.html" }
  },

  contact: {
    phone: "1300 000 000",
    phoneHref: "tel:1300000000",
    email: "hello@keystone-inspections.example",
    emailHref: "mailto:hello@keystone-inspections.example",
    hours: "Monday to Saturday, 7am to 6pm",
    area: "Sydney metro and the Central Coast"
  },

  footer: {
    about: "Licensed, insured inspectors who explain what they find in plain English, with a full report the same day.",
    linksTitle: "Explore",
    contactTitle: "Talk to us",
    copyright: "© 2026 Keystone Inspections (a prototype). Not a real business.",
    builtWith: "Built with Tailwind CSS"
  }
};
