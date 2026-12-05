# Keystone Inspections (prototype)

A prototype website for a pretend property inspection business, built with **Tailwind CSS**. Use it to try out designs and wording by asking an AI agent for changes.

Live preview: **https://lj-hooker-city.github.io/prototypes/**

## First-time setup

New to this? Follow the step-by-step **[setup guide for Windows](docs/setup.md)**. Prefer not to install anything? You can **[ask for changes through Linear](docs/ai-chat-instructions.md)** instead.

## Looking around

1. Double-click **`index.html`** to open it in your web browser. You need to be online.
2. Use the top menu to visit **Services**, the **Sample report** and the **Booking** page.
3. Click the round **🎨** button at the bottom-left to change the fonts, colours and borders. Your choices apply to every page and are saved in your browser. **Reset all** puts everything back, and **Copy my choices** gives you a message to paste to your AI agent so it builds that look into the site.

## Changing the words

Every word on the site lives in the **`content`** folder, one Markdown (`.md`) file per page:

| File | Page |
|---|---|
| `content/site.md` | Every page: brand name, top menu, footer, phone and email |
| `content/home.md` | Home page |
| `content/services.md` | Services page |
| `content/sample-report.md` | Sample report page |
| `content/book.md` | Booking page |
| `content/seo.md` | How the site appears in Google and when shared on social apps: each page's title and description, the site address, business details, and whether search engines may list it |

Just ask your AI agent in plain English, for example *"change the hero heading to 'Buy with confidence'"* or *"add a FAQ about how much it costs"*. It knows to edit these files.

Brave enough to edit one yourself? Open the file in a text editor and change the words after `title: ` (or after `- `), keeping the names before the colon and the `#` headings as they are. Save, then run this in the project folder to put the new words into the pages:

```
node build.mjs
```

Refresh the page to see it. If the build reports a problem, it says which file and line to look at (or ask your AI to fix it).

The pages themselves (`index.html` and friends) are built from the layouts in **`templates`**, so don't edit them directly: your change would be replaced on the next build.

## Tips for talking to your AI

- Name the section: *"the pricing cards"*, *"the FAQ"*, *"the How it works steps"*, *"the ratings pop-up on the sample report"*.
- Be specific about feelings: *"more trustworthy"*, *"less cluttered"*, *"friendlier"*.
- Want to compare? Ask for an alternative version as a separate page: *"make a dark version of the home page as a separate page so I can compare"*.
