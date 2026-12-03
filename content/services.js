// =====================================================================
// Words for the SERVICES page (services.html).
//
// How to edit: change only the text between the "quotes". Keep the quotes,
// the commas at the ends of lines and the { } [ ] brackets as they are.
// =====================================================================
window.SITE = window.SITE || {};

SITE.services = {
  meta: {
    title: "Services · PropCare Inspections",
    description: "Pre-purchase, pre-sale, new build and pest inspections."
  },

  header: {
    eyebrow: "Our services",
    title: "Inspections for every stage",
    intro: "From your first home to your fifth investment property, we check what matters and explain it clearly."
  },

  includesLabel: "What's included",
  fromLabel: "From",
  bookButton: "Book this inspection",

  items: [
    {
      icon: "🏡",
      title: "Pre-purchase building and pest",
      price: "$545",
      text: "Our most popular inspection. A full check of the structure, roof, sub-floor and wet areas, plus a timber pest inspection, before you exchange.",
      includes: ["Structural defects and safety hazards", "Termite activity and conducive conditions", "Moisture testing in wet areas", "Same-day photo report"]
    },
    {
      icon: "📋",
      title: "Pre-sale inspection",
      price: "$395",
      text: "Know what buyers will find before they find it. Fix the small things early and share the report to speed up the sale.",
      includes: ["Full building inspection", "Shareable report for buyers", "Priority repair list"]
    },
    {
      icon: "🏗️",
      title: "New build stage inspections",
      price: "$450",
      text: "An independent set of eyes at each key stage of construction, so defects are fixed before they're covered up.",
      includes: ["Slab, frame, lock-up and handover", "Checked against your plans", "Defect list ready to send to the builder"]
    },
    {
      icon: "🐜",
      title: "Timber pest inspection",
      price: "$250",
      text: "A thorough termite and timber pest check, including thermal imaging and moisture readings.",
      includes: ["Thermal imaging camera", "Moisture meter readings", "Treatment recommendations"]
    },
    {
      icon: "🏚️",
      title: "Dilapidation report",
      price: "$650",
      text: "A detailed record of a property's condition before nearby building or demolition work starts.",
      includes: ["Dated photos of every room", "Existing cracks and damage recorded", "Report accepted by councils and insurers"]
    },
    {
      icon: "🔑",
      title: "Rental condition report",
      price: "$295",
      text: "A clear, independent record of condition at the start or end of a lease, for landlords and property managers.",
      includes: ["Room-by-room photo record", "Smoke alarm and safety check", "Ready within 24 hours"]
    }
  ],

  addons: {
    title: "Add-ons",
    intro: "Add any of these when you book.",
    columns: { name: "Add-on", detail: "What it covers", price: "Price" },
    rows: [
      { name: "Pool safety check", detail: "Fence, gate and signage checked against current standards", price: "$150" },
      { name: "Drone roof inspection", detail: "For steep or high roofs we can't safely walk on", price: "$120" },
      { name: "Asbestos screening", detail: "Visual check for materials likely to contain asbestos", price: "$180" },
      { name: "Re-inspection", detail: "Check that agreed repairs have been done properly", price: "$195" }
    ]
  },

  cta: {
    title: "Not sure which one you need?",
    text: "Call us and we'll recommend the right inspection in two minutes.",
    button: "Book an inspection"
  }
};
