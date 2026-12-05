// =====================================================================
// Words for the HOME page (index.html).
//
// How to edit: change only the text between the "quotes". Keep the quotes,
// the commas at the ends of lines and the { } [ ] brackets as they are.
// To add another item to a list (a service, a price, a question), copy one
// whole { ... } block, paste it after a comma, and change its words.
// =====================================================================
window.SITE = window.SITE || {};

SITE.home = {
  meta: {
    title: "PropCare Inspections · Building and pest inspections",
    description: "Independent pre-purchase building and pest inspections with same-day reports."
  },

  hero: {
    eyebrow: "Same-day reports",
    title: "Know exactly what you're buying",
    titleHighlight: "before you sign",
    intro: "Independent building and pest inspections from licensed inspectors. We check the whole property, explain it on the spot and send a clear, photo-filled report the same day.",
    primaryButton: "Book a demonstration",
    buttonNote: "Choose a demonstration in person or on Zoom.",
    secondaryButton: "See a sample report",
    checklistTitle: "Every inspection includes",
    checklist: [
      "Roof space, sub-floor and every room",
      "Termite and timber pest check",
      "Photos of every issue we find",
      "A call to walk you through the report"
    ]
  },

  stats: [
    { value: "2,400+", label: "Homes inspected" },
    { value: "24h", label: "Report turnaround" },
    { value: "4.9★", label: "Average review" },
    { value: "$20m", label: "Insurance cover" }
  ],

  services: {
    title: "What we inspect",
    intro: "Whether you're buying, selling or building, we'll tell you what's sound, what needs watching and what needs fixing.",
    linkLabel: "Learn more →",
    items: [
      { icon: "🏡", title: "Pre-purchase inspection", text: "A full building and pest check before you exchange contracts, so you can negotiate or walk away with confidence." },
      { icon: "📋", title: "Pre-sale inspection", text: "Find and fix problems before buyers do, and give them a report they can trust from day one." },
      { icon: "🏗️", title: "New build stages", text: "Independent checks at slab, frame, lock-up and handover, so defects are fixed while the builder is still on site." }
    ]
  },

  steps: {
    title: "How it works",
    items: [
      { title: "Book online", text: "Pick a package and a time that suits you. We'll confirm with the agent." },
      { title: "We inspect", text: "Two to three hours on site. You're welcome to come along and ask questions." },
      { title: "Get your report", text: "A clear report with photos lands in your inbox the same day." },
      { title: "Talk it through", text: "Your inspector calls to explain the findings and answer anything." }
    ]
  },

  pricing: {
    title: "Simple, upfront pricing",
    intro: "Prices include GST. No surprise fees on the day.",
    popularLabel: "Most popular",
    button: "Book this package",
    packages: [
      {
        name: "Building only",
        price: "$395",
        note: "Up to 4 bedrooms",
        features: ["Full structural inspection", "Roof space and sub-floor", "Same-day photo report"]
      },
      {
        name: "Building + pest",
        popular: true,
        price: "$545",
        note: "Up to 4 bedrooms",
        features: ["Everything in Building only", "Termite and timber pest check", "Thermal imaging camera", "Follow-up call with your inspector"]
      },
      {
        name: "New build stage",
        price: "$450",
        note: "Per stage",
        features: ["Slab, frame, lock-up or handover", "Checked against the plans", "Defect list for your builder"]
      }
    ]
  },

  reportTeaser: {
    title: "Reports you can actually read",
    text: "Every finding is rated Pass, Monitor or Repair, with a photo and a plain-English note. No jargon, no 80-page PDFs.",
    button: "Open the sample report",
    ratings: [
      { label: "Pass", text: "Roof framing sound, no movement" },
      { label: "Monitor", text: "Minor cracking to rear patio slab" },
      { label: "Repair", text: "Leaking shower recess in ensuite" }
    ]
  },

  testimonials: {
    title: "What our clients say",
    items: [
      { quote: "They found a leaking shower the agent never mentioned. We negotiated $8,000 off the price.", name: "Priya S.", role: "First home buyer", initials: "PS" },
      { quote: "Clear, fast and they actually picked up the phone. I send all my buyers to PropCare Inspections now.", name: "Daniel M.", role: "Buyer's agent", initials: "DM" }
    ]
  },

  faq: {
    title: "Common questions",
    items: [
      { question: "How long does an inspection take?", answer: "Most homes take two to three hours. Larger or older properties can take longer." },
      { question: "Do I need to be there?", answer: "It's not required, but you're welcome. Many clients come for the last 30 minutes for a walk-through." },
      { question: "When will I get my report?", answer: "The same day for most inspections, usually by 7pm." },
      { question: "Are you independent from the agent?", answer: "Yes. We work for you, not the seller or the agent, and we never accept referral fees." }
    ]
  },

  cta: {
    title: "Ready to book?",
    text: "Most inspections can be done within 48 hours.",
    button: "Book a demonstration"
  }
};
