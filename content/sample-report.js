// =====================================================================
// Words for the SAMPLE REPORT page (sample-report.html).
//
// How to edit: change only the text between the "quotes". Keep the quotes,
// the commas at the ends of lines and the { } [ ] brackets as they are.
// Each finding's "rating" must be exactly one of: Pass, Monitor, Repair
// (that word picks its colour).
// =====================================================================
window.SITE = window.SITE || {};

SITE.report = {
  meta: {
    title: "Sample report · PropCare Inspections",
    description: "See what a PropCare Inspections building and pest inspection report looks like."
  },

  header: {
    eyebrow: "Sample report",
    title: "12 Example Street, Sampleton NSW",
    intro: "This is what you'll receive after your inspection. Click through the tabs to see each area of the home."
  },

  details: [
    { label: "Inspection type", value: "Pre-purchase building + pest" },
    { label: "Date", value: "14 November 2026" },
    { label: "Inspector", value: "Sam Taylor, Lic. 000000C" },
    { label: "Weather", value: "Fine and dry" }
  ],

  summary: {
    title: "Overall condition",
    verdict: "Good, with two items to repair",
    progressLabel: "Condition score",
    score: "78 / 100",
    counts: [
      { rating: "Pass", label: "Pass", value: "24" },
      { rating: "Monitor", label: "Monitor", value: "5" },
      { rating: "Repair", label: "Repair", value: "2" }
    ]
  },

  ratingsButton: "What do the ratings mean?",

  areas: [
    {
      id: "summary",
      tab: "Key findings",
      findings: [
        { rating: "Repair", title: "Ensuite shower recess leaking", text: "High moisture readings behind the ensuite wall. Water is getting through failed waterproofing. Get a licensed waterproofer to quote." },
        { rating: "Repair", title: "Loose balustrade on rear deck", text: "The top rail moves by hand. It's a fall risk and should be re-fixed before you move in." },
        { rating: "Monitor", title: "Cracking to rear patio slab", text: "Hairline cracks under 1mm. Common and not structural, but worth checking again in 12 months." }
      ]
    },
    {
      id: "structure",
      tab: "Structure",
      findings: [
        { rating: "Pass", title: "Footings and sub-floor", text: "No signs of movement, subsidence or damp in the sub-floor." },
        { rating: "Pass", title: "Internal walls", text: "Walls are straight and plumb, with no significant cracking." },
        { rating: "Monitor", title: "Cracking to rear patio slab", text: "Hairline cracks under 1mm. Re-check in 12 months." }
      ]
    },
    {
      id: "roof",
      tab: "Roof",
      findings: [
        { rating: "Pass", title: "Roof framing", text: "Timber framing is sound, well braced and dry." },
        { rating: "Monitor", title: "Two cracked ridge tiles", text: "Not leaking yet. Have a roofer re-point them at your next maintenance visit." }
      ]
    },
    {
      id: "wet-areas",
      tab: "Wet areas",
      findings: [
        { rating: "Repair", title: "Ensuite shower recess leaking", text: "Failed waterproofing. Moisture is reaching the bedroom wall next door." },
        { rating: "Pass", title: "Main bathroom and laundry", text: "Normal moisture readings, with good falls to the drains." }
      ]
    },
    {
      id: "pests",
      tab: "Timber pests",
      findings: [
        { rating: "Pass", title: "No active termites found", text: "No live termites or recent damage found in any accessible area." },
        { rating: "Monitor", title: "Garden bed against the wall", text: "Soil is built up against the rear wall, which makes termite entry easier. Lower it below the weep holes." }
      ]
    }
  ],

  modal: {
    title: "What the ratings mean",
    items: [
      { rating: "Pass", text: "In good condition for its age. Nothing to do." },
      { rating: "Monitor", text: "Minor or early-stage. Keep an eye on it and recheck at the time suggested." },
      { rating: "Repair", text: "Needs fixing. Get a quote from a licensed tradesperson before you settle." }
    ],
    close: "Got it"
  },

  cta: {
    title: "Want a report like this for your property?",
    text: "Book today and get yours within 24 hours of the inspection.",
    button: "Book an inspection"
  }
};
