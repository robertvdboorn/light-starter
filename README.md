# Uniform Next.js Light Starter

A small website built with Next.js and [Uniform](https://uniform.app). It ships with components, content types, patterns and sample pages, so you can push it to an empty Uniform project and start editing in Canvas within a few minutes.

Stack: Next.js 16 (Pages Router), React 19, Tailwind CSS 4, shadcn/ui, Uniform Canvas SDK (`@uniformdev/canvas-next`).

## What you can try

Once the project is running and connected to Uniform:

- **Edit a page visually.** Open the Home composition in Canvas, click any text and type, add components with `+`, drag them in the structure panel.
- **Change the site-wide header or footer.** Edit the Header or Footer component pattern; every page that uses it updates. The header's Components link is a dropdown: a Navigation Link with links in its Submenu slot.
- **Manage a carousel** (`/carousel`). Each slide is a component. In Canvas, autoplay stops, only the slide you work on is shown, and the SLIDES bar, arrows and dots switch slides and select them.
- **Build an accordion two ways** (`/accordion`). One FAQ Section is built on the page from FAQ Items; the other is the FAQ Section pattern, which loops over FAQ entries, so editing an entry updates every page that shows it.
- **Work with images** (`/images`). Uniform Assets with focal points and on-the-fly resizing.
- **Personalize, test and hide by device** (`/personalization`). A Personalization with variants for `?audience=developer` and `?audience=marketer`, an A/B Test with two headlines, and visibility rules on the Device Type quirk.
- **Build pages from content.** The Articles page lists Article entries with a `$loop`; each article is rendered by a single dynamic composition at `/articles/:slug`.
- **Preview a single component.** Canvas opens patterns in the component playground, with breakpoint controls under the preview.

## Setup

You need Node.js 20.9 or later and a Uniform account.

### 1. Create a Uniform project

Create a new, empty project in the Uniform dashboard. Then create an API key in your team settings under **API Keys**, with the **Developer** role on that project.

### 2. Install and configure

```bash
git clone https://github.com/robertvdboorn/light-starter.git
cd light-starter
npm install
cp .env.example .env
```

In `.env`, set:

| Variable | Value |
| --- | --- |
| `UNIFORM_PROJECT_ID` | The project UUID from the dashboard URL |
| `UNIFORM_API_KEY` | The API key from step 1 |
| `UNIFORM_PREVIEW_SECRET` | Leave `light-starter` for local use (it matches the pushed preview URL) |
| `UNIFORM_CLI_BASE_URL`, `UNIFORM_CLI_BASE_EDGE_URL` | Leave as is for US projects. For EU projects (`eu.uniform.app`), use `https://eu.uniform.app` and `https://eu.uniform.global` |

### 3. Push the starter content to Uniform

```bash
npm run uniform:push      # components, patterns, content types, entries, pages, assets, project map, preview URL
npm run uniform:publish   # publishes the Uniform Context manifest (signals, test, Device Type quirk)
```

Push uses `createOrUpdate` mode (`uniform.config.ts`), so it never deletes anything in the project.

### 4. Run the site

```bash
npm run dev
```

Open [http://localhost:4271](http://localhost:4271). In Uniform, go to **Project Map → Home** to open the page in Canvas. Canvas loads it from `http://localhost:4271/api/preview?secret=light-starter`, which is the preview URL pushed in step 3.

## Commands

```bash
npm run dev               # Development server on http://localhost:4271 (port set in package.json)
npm run build             # Download the Context manifest, then build
npm run start             # Serve the production build
npm run lint              # ESLint

npm run uniform:push      # Push uniform-data/ to Uniform
npm run uniform:pull      # Pull Uniform into uniform-data/
npm run uniform:publish   # Publish the Context manifest after quirk or signal changes
npm run uniform:manifest  # Download the Context manifest to src/uniformContext/
```

## How it works

Every URL is handled by `src/pages/[[...slug]].tsx`. It asks Uniform's Route API which composition belongs to the path (via the project map) and renders it with `UniformComposition`. Draft content is shown in preview mode, published content otherwise. New pages need no new route files.

Each React component calls `registerUniformComponent` with the `type` of its Uniform component definition, and uses `UniformText`, `UniformRichText` and `UniformSlot` so its content can be edited inline in Canvas.

```
┌─────────────────┐
│     Header      │ ← Header pattern, navigationLinks slot
├─────────────────┤
│      Body       │ ← any body component
├─────────────────┤
│     Footer      │ ← Footer pattern, footerLinks slot + copyright text
└─────────────────┘
```

Pages are created from the **Standard Page** composition pattern, which locks the header and footer patterns and leaves the body open.

## Components

### Layout
| Component | Description |
|---|---|
| `Header` | Sticky header with mobile menu, `navigationLinks` slot. In Canvas, selecting a link on a narrow viewport opens the mobile menu |
| `NavigationLink` | Header link (project map node, URL, email or phone). With links in its Submenu slot it becomes a dropdown (desktop) or an expandable list (mobile menu); in Canvas it opens while it or one of its links is selected |
| `Footer` | `footerLinks` slot and copyright text |
| `FooterNavLink` | Footer text link |

### Content
| Component | Description |
|---|---|
| `Section` | Title, rich text and CTAs in six variants (hero, content, feature, testimonial, callout, minimal), with alignment and spacing |
| `Text` | Plain-text paragraph, left, center or right aligned |
| `RichText` | Rich text with custom heading, list, quote and image rendering |
| `CTA` | Link button, primary or secondary, in three sizes |
| `FAQSection` | Accordion, side by side or stacked; the item selected in Canvas opens automatically |
| `FAQItem` | Question and answer |

### Cards
| Component | Description |
|---|---|
| `CardGrid` | Responsive grid of 2, 3 or 4 columns, `cards` slot |
| `Card` | Title, text and a CTA slot |
| `ImageFeature` | Image, title and description card |

### Media
| Component | Description |
|---|---|
| `Image` | Image with title and caption, in 1:1, 4:3 or 16:9 |
| `ImageHero` | Full-width background image hero with title, text and CTAs; overlay, height and alignment |
| `Video` | Video player in a 16:9 frame, optional autoplay (muted) and loop |
| `Carousel` | Slides with arrows, dots and optional autoplay (paused on hover, off for reduced motion); height, alignment and overlay apply to every slide |
| `CarouselSlide` | Background image, title, text and up to two CTAs |

### Article
| Component | Description |
|---|---|
| `ArticleHeader` | Title, excerpt, category, date, reading time, author and featured image |
| `ArticleContent` | Article body |
| `ArticleTags` | Tag badges, hidden when there are none |
| `ArticleAuthor` | Avatar, bio and social links |

## Content model

| Content type | Fields |
|---|---|
| `Article` | title, excerpt, content, featuredImage, author, category, tags, publishedDate |
| `Author` | name, bio, avatar, twitter, linkedin, website |
| `FAQ` | question, answer |

Data types `uniformArticlesQuery`, `articleBySlug` and `uniformFaqQuery` fetch these entries for the Articles page, the Article page and the FAQ Section pattern.

Signals `developerAudience` and `marketerAudience` match the `audience` query string parameter, and test `headlineTest` runs on the Personalization page.

The `useSetViewportQuirk` hook sets the `deviceType` quirk (`m`, `t` or `d`) from the viewport width, which is what device visibility rules check.

## Project structure

```
src/
├── components/
│   ├── article/         # ArticleHeader, ArticleContent, ArticleTags, ArticleAuthor
│   ├── carousel/        # Carousel, CarouselSlide, Canvas slide switcher
│   ├── cards/           # Card, CardGrid
│   ├── content/         # Section, Text, RichText, CTA, FAQItem, FAQSection
│   ├── layout/          # Header, Footer, NavigationLink, FooterNavLink
│   ├── media/           # Image, ImageFeature, ImageHero, Video
│   ├── page/            # Page component and composition renderer
│   ├── playground/      # Breakpoint controls for the component playground
│   └── ui/              # shadcn/ui primitives
├── contexts/            # Mobile menu state
├── hooks/               # useSetViewportQuirk
├── lib/                 # Rich text renderers, cn()
├── pages/               # [[...slug]].tsx, api/preview.ts, uniform-playground/, 404
├── styles/              # globals.css (theme tokens)
├── uniformContext/      # Uniform Context setup and manifest
└── utilities/canvas/    # Canvas editor helpers: follow the selection, select from the preview
uniform-data/            # Uniform project content, synced with the CLI
```

## Add a component

1. Create the React component under `src/components/`, call `registerUniformComponent({ type: "myComponent", component: MyComponent })` and export it from `src/components/index.ts`.
2. Create the component definition with the same id in Uniform (or add `uniform-data/component/myComponent.yaml` and run `npm run uniform:push`).
3. Allow it in the `body` slot of the `page` component.

## Brand colors

Change these variables in `src/styles/globals.css`:

```css
--accent-hue: 0;           /* 0–360 */
--accent-saturation: 0%;
--accent-lightness: 10%;
```

`--ui-primary` sets the primary button color.

## Deploy

On Vercel (or any Node.js host), set `UNIFORM_API_KEY`, `UNIFORM_PROJECT_ID`, `UNIFORM_PREVIEW_SECRET` and, for EU projects, the two region URLs. Use your own preview secret for a deployed site.

Then in Uniform:

- add a preview URL for the deployed site under **Settings → Preview**: `https://<your-site>/api/preview?secret=<your-secret>`
- set the project map's base URL to the deployed site

## Resources

- [Uniform documentation](https://docs.uniform.app)
- [Next.js documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
