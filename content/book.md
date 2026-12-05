# Booking page (book.html)

<!--
  HOW TO EDIT: change the words after "name: " or after "- ". Leave the names
  (the part before the colon) and the # headings alone.
  - "name: text"           one piece of text
  - "name:" then "- ..."   a list of short texts (add, remove or reorder lines)
  - "### - Something"      one item in a repeated list (a card, a question...).
                           Copy a whole item (heading and the lines under it) to add one.
  Then run:  node build.mjs   (it puts these words into the pages and checks them)
-->

## meta
title: Book a demonstration · PropCare Inspections
description: Book a demonstration in person or on Zoom in under a minute.

## header
title: Book a demonstration
intro: Leave your details and we'll be in touch within one business hour to confirm a time.

## form
submit: Book a demonstration
success: Thanks! This is a prototype, so nothing was sent, but on the real site you'd get a confirmation email now.

### name
label: Full name
placeholder: Alex Citizen

### email
label: Email
placeholder: alex@example.com

### phone
label: Mobile (optional)
placeholder: 0400 000 000

### format
label: In person or on Zoom?
options:
- In person
- Zoom

### date
label: Preferred date (optional)

## talk
text: Prefer to talk? Call us on
phone: 0416 568 188
phoneHref: tel:+61416568188
