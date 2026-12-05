# Sample report page (sample-report.html)

<!--
  HOW TO EDIT: change the words after "name: " or after "- ". Leave the names
  (the part before the colon) and the # headings alone.
  - "name: text"           one piece of text
  - "name:" then "- ..."   a list of short texts (add, remove or reorder lines)
  - "### - Something"      one item in a repeated list (a card, a question...).
                           Copy a whole item (heading and the lines under it) to add one.
  Then run:  node build.mjs   (it puts these words into the pages and checks them)
  Each finding's "rating" must be exactly Pass, Monitor or Repair (it picks the colour).
-->
ratingsButton: What do the ratings mean?

## meta
title: Sample report · PropCare Inspections
description: See what a PropCare Inspections building and pest inspection report looks like.

## header
eyebrow: Sample report
title: 12 Example Street, Sampleton NSW
intro: This is what you'll receive after your inspection. Click through the tabs to see each area of the home.

## details

### - Inspection type
label: Inspection type
value: Pre-purchase building + pest

### - Date
label: Date
value: 14 November 2026

### - Inspector
label: Inspector
value: Sam Taylor, Lic. 000000C

### - Weather
label: Weather
value: Fine and dry

## summary
title: Overall condition
verdict: Good, with two items to repair
progressLabel: Condition score
score: 78 / 100

### counts

#### - Pass
rating: Pass
label: Pass
value: 24

#### - Monitor
rating: Monitor
label: Monitor
value: 5

#### - Repair
rating: Repair
label: Repair
value: 2

## areas

### - Key findings
id: summary
tab: Key findings

#### findings

##### - Ensuite shower recess leaking
rating: Repair
title: Ensuite shower recess leaking
text: High moisture readings behind the ensuite wall. Water is getting through failed waterproofing. Get a licensed waterproofer to quote.

##### - Loose balustrade on rear deck
rating: Repair
title: Loose balustrade on rear deck
text: The top rail moves by hand. It's a fall risk and should be re-fixed before you move in.

##### - Cracking to rear patio slab
rating: Monitor
title: Cracking to rear patio slab
text: Hairline cracks under 1mm. Common and not structural, but worth checking again in 12 months.

### - Structure
id: structure
tab: Structure

#### findings

##### - Footings and sub-floor
rating: Pass
title: Footings and sub-floor
text: No signs of movement, subsidence or damp in the sub-floor.

##### - Internal walls
rating: Pass
title: Internal walls
text: Walls are straight and plumb, with no significant cracking.

##### - Cracking to rear patio slab
rating: Monitor
title: Cracking to rear patio slab
text: Hairline cracks under 1mm. Re-check in 12 months.

### - Roof
id: roof
tab: Roof

#### findings

##### - Roof framing
rating: Pass
title: Roof framing
text: Timber framing is sound, well braced and dry.

##### - Two cracked ridge tiles
rating: Monitor
title: Two cracked ridge tiles
text: Not leaking yet. Have a roofer re-point them at your next maintenance visit.

### - Wet areas
id: wet-areas
tab: Wet areas

#### findings

##### - Ensuite shower recess leaking
rating: Repair
title: Ensuite shower recess leaking
text: Failed waterproofing. Moisture is reaching the bedroom wall next door.

##### - Main bathroom and laundry
rating: Pass
title: Main bathroom and laundry
text: Normal moisture readings, with good falls to the drains.

### - Timber pests
id: pests
tab: Timber pests

#### findings

##### - No active termites found
rating: Pass
title: No active termites found
text: No live termites or recent damage found in any accessible area.

##### - Garden bed against the wall
rating: Monitor
title: Garden bed against the wall
text: Soil is built up against the rear wall, which makes termite entry easier. Lower it below the weep holes.

## modal
title: What the ratings mean
close: Got it

### items

#### - Pass
rating: Pass
text: In good condition for its age. Nothing to do.

#### - Monitor
rating: Monitor
text: Minor or early-stage. Keep an eye on it and recheck at the time suggested.

#### - Repair
rating: Repair
text: Needs fixing. Get a quote from a licensed tradesperson before you settle.

## cta
title: Want a report like this for your property?
text: Book today and get yours within 24 hours of the inspection.
button: Book an inspection
