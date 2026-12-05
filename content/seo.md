# Search engines and social sharing (SEO)

<!--
  Everything search engines (Google, Bing) and social apps (Facebook, LinkedIn, Slack,
  iMessage...) read about the site lives here. None of it shows on the page itself:
  it goes into each page's <head>, plus sitemap.xml, robots.txt and Google's
  "structured data" that build.mjs writes for you.

  HOW TO EDIT: change the words after "name: " or after "- ". Leave the names
  (the part before the colon) and the # headings alone.
  Lines marked "optional" can be deleted, and some are shown commented out: to use
  one, move it out of its note.
  Then run:  node build.mjs   (it checks these and warns about titles or descriptions
  that are too long for Google to show in full)
-->

## site
<!-- url: the web address the site lives at, ending in "/". Used for links shared on social apps, the sitemap and Google. -->
url: https://lj-hooker-city.github.io/prototypes/
name: PropCare Inspections
<!-- language: the page language, e.g. en-AU. locale: the same for social apps, with an underscore. -->
language: en-AU
locale: en_AU
<!--
  robots: tells search engines whether to list the site.
  "noindex, nofollow" keeps this prototype (a pretend business) out of search results.
  Change it to "index, follow" when the site should appear in Google.
  A page can set its own robots line below to override this.
-->
robots: noindex, nofollow
<!-- themeColor: tints the browser bar on phones. -->
themeColor: #0284c7
<!--
  Optional: the picture shown when a page is shared (1200 x 630 pixels works best).
  Put the file in the project folder (e.g. shared/share.jpg) and give its path, or a full web address.
  image: shared/share.jpg
  imageAlt: A PropCare inspector checking a roof space
  twitterHandle: @propcare_example
-->

## business
<!--
  Structured data: details Google can show in search results and on maps.
  type: a schema.org business type, e.g. HomeAndConstructionBusiness or LocalBusiness.
  telephone and email are taken from content/site.md (contact) unless you add them here.
  openingHours uses the format Google expects: days (Mo Tu We Th Fr Sa Su) then 24-hour times.
-->
type: HomeAndConstructionBusiness
name: PropCare Inspections
description: Independent pre-purchase building and pest inspections across Sydney and the Central Coast, with plain-English reports the same day.
priceRange: $$
suburb: Sydney
state: NSW
country: AU
areaServed:
- Sydney
- Central Coast
openingHours:
- Mo-Sa 07:00-18:00
<!--
  Optional:
  logo: shared/logo.png
  postcode: 2000
  street: 1 Example Street
  sameAs:
  - https://www.facebook.com/example
-->

## pages
<!--
  One section per page, named after its file (index.html is "index").
  title: shown as the link in Google and on the browser tab. Aim for 60 characters or fewer.
  description: the grey text under the link in Google. Aim for 160 characters or fewer.
  Optional for each page: robots (overrides the site one), image and imageAlt (the share picture),
  socialTitle and socialDescription (if social apps should show different words).
-->

### index
title: PropCare Inspections · Building and pest inspections
description: Independent pre-purchase building and pest inspections with same-day reports.

### services
title: Services · PropCare Inspections
description: Pre-purchase, pre-sale, new build and pest inspections.

### sample-report
title: Sample report · PropCare Inspections
description: See what a PropCare Inspections building and pest inspection report looks like.

### book
title: Book a demonstration · PropCare Inspections
description: Book a building and pest inspection online in two minutes.
