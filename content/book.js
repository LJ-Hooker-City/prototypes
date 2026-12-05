// =====================================================================
// Words for the BOOKING page (book.html).
//
// How to edit: change only the text between the "quotes". Keep the quotes,
// the commas at the ends of lines and the { } [ ] brackets as they are.
// =====================================================================
window.SITE = window.SITE || {};

SITE.book = {
  meta: {
    title: "Book a demonstration · PropCare Inspections",
    description: "Book a building and pest inspection online in two minutes."
  },

  header: {
    eyebrow: "Book online",
    title: "Book a demonstration",
    intro: "Tell us about the property and when suits you. We'll confirm your booking within one business hour."
  },

  form: {
    name: { label: "Full name", placeholder: "Alex Citizen" },
    email: { label: "Email", placeholder: "alex@example.com" },
    phone: { label: "Mobile", placeholder: "0400 000 000" },
    address: { label: "Property address", placeholder: "12 Example Street, Sampleton NSW" },
    format: {
      label: "How would you like your demonstration?",
      options: ["In person", "Zoom"]
    },
    package: {
      label: "Inspection type",
      options: ["Building + pest ($545)", "Building only ($395)", "Pre-sale ($395)", "New build stage ($450)", "Timber pest only ($250)"]
    },
    date: { label: "Preferred date" },
    time: {
      label: "Preferred time",
      options: ["Morning (7am to 11am)", "Midday (11am to 2pm)", "Afternoon (2pm to 6pm)"]
    },
    addonsLabel: "Add-ons",
    addons: ["Pool safety check", "Drone roof inspection", "Asbestos screening"],
    notes: { label: "Anything we should know?", placeholder: "Access details, agent's name, areas you're worried about..." },
    submit: "Book a demonstration",
    success: "Thanks! This is a prototype, so nothing was sent, but on the real site you'd get a confirmation email now."
  },

  sidebar: {
    nextTitle: "What happens next",
    next: [
      "We confirm your demonstration time with you",
      "In person: we meet you at the property. Zoom: we email you a link",
      "We walk you through how an inspection works and answer your questions"
    ],
    contactTitle: "Prefer to talk?",
    contactText: "Call us and we'll book your demonstration over the phone.",
    contactPhone: "0416 568 188",
    contactPhoneHref: "tel:+61416568188"
  }
};
