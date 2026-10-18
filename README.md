# 3x Agentic website

A 1:1 copy of the AI automation kit demo (rre-project.site/neuroai), built as a full Next.js app.
Same pages, layout, images, video, colours, fonts and text as the demo; only the logo and the site title say 3x Agentic.

- Next.js 15.5 (App Router) + React 19.1 + TypeScript, server rendered, deploy target Vercel
- Tailwind CSS (prefix `tw-`, base reset off, so it never changes the kit's look)
- Fonts self-hosted with `next/font/local` (Tomorrow, IBM Plex Mono; body text uses Helvetica / system sans, like the kit)
- Animations: the kit's own CSS (fadeIn 1.25 s, 200–700 ms delays) + one small script with an IntersectionObserver (`components/kit/KitBehaviors.tsx`). No animation libraries, no jQuery.
- Blog: Markdown files, rendered on request (dynamic)
- Forms: contact, consultation and newsletter send email through Resend

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the Resend keys (see below)
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

Node 18.18 or newer.

## Pages

| Route | Kit page |
|---|---|
| `/` | Home |
| `/about` | About |
| `/services`, `/service-details` | Services, Service Details |
| `/industries` | Industries |
| `/case-studies`, `/case-details` | Case Studies, Case Details |
| `/pricing` | Pricing |
| `/team`, `/testimonials`, `/faqs` | Team, Testimonials, FAQs |
| `/career`, `/career-details` | Career, Career Details |
| `/consultation`, `/contact` | Consultation (form), Contact (form) |
| `/blog`, `/blog/[slug]` | Blog list, Blog post |
| `/404-page`, `/coming-soon` | 404, Coming Soon |

Any unknown address shows the 404 page. The kit's old post addresses (`/2026/03/15/<slug>`) redirect to `/blog/<slug>`.

## Where to edit

- Text and images of a page: `app/<route>/page.tsx` (plain JSX; search for the text you see on the page).
  Home is `app/page.tsx`.
- Header menu and logo: `components/kit/Header.tsx`. Footer: `components/kit/Footer.tsx`.
- Images: `public/img/`. Logo files: `public/img/logo1s.webp` (dark text, header) and `public/img/logo2s.webp` (light text, footer and mobile menu). Keep the same 1500×235 size to keep the layout.
- Hero video: the kit plays a YouTube clip in the hero box (`<BgVideo youtubeId="HSnyVbX0MAw" end={60} />` in `app/page.tsx`).
  To use your own file, put it in `public/media/` and use `<BgVideo src="/media/hero.mp4" />`. Keep it short and compressed (under ~10 MB).
  The play button opens the kit's popup video (YouTube link on the `.ekit-video-popup` link in `app/page.tsx`).
- Styles: `app/kit.css` (shared kit CSS), `app/<route>/page.css` (that page's kit CSS), `app/globals.css` (small additions).
  The class names are the kit's (Elementor). Each element has its own class like `elementor-element-59fb4a8`; its size, colour and spacing rules are in that page's `page.css`.

## Blog: how to add a post

1. Create `content/blog/<slug>.md`. The file name is the address: `content/blog/my-first-post.md` → `/blog/my-first-post`
   (lowercase letters, numbers and dashes).
2. Start the file with this frontmatter:

   ```markdown
   ---
   title: "My first post"
   date: "2026-10-20"
   excerpt: "One or two sentences. The cards on /blog and the home page show the first words."
   cover: "/img/my-cover.webp"
   category: "Article"
   tags: ["AI", "Automation"]
   author: "3x Agentic"
   ---
   ```

   Put the cover image in `public/img/`. Use `date: "2026-10-20T09:30"` to order several posts on the same day.
3. Write the post in Markdown below it. These parts get the kit's blog-post design:
   paragraphs, `### Headings`, `- list items` (shown with tick icons), an image on its own line
   (`![Alt text](/img/photo.webp)`), and a two-column block:

   ```markdown
   ::: columns
   Left column text.
   |||
   Right column text.
   :::
   ```
   A line with `<!-- break -->` between paragraphs starts a new text block (the kit's slightly bigger gap); without it, paragraphs sit together.
4. Commit and push. Vercel redeploys and the post is live. `/blog` lists posts newest first and the home page shows the 3 newest.
   No code changes are needed. Posts are read on every request (`dynamic = "force-dynamic"`), so `/blog` and `/blog/<slug>`
   always show what is in `content/blog`. The home page refreshes its 3 latest posts at most once an hour.

To remove a post, delete its file. The six seed posts are the kit's demo posts.

## Forms (Resend)

All forms post to `app/api/forms/route.ts`:

| Form | Where | Fields |
|---|---|---|
| contact | `/contact` | name, phone, email, message |
| consultation | `/consultation` | name, phone, email, company, industry, company size, date, message |
| newsletter | footer on every page, `/coming-soon` | email |

What happens on submit: the fields are checked with zod (errors show under the fields), bots are dropped
(a hidden honeypot field and a minimum fill time), each IP can send 5 forms per 10 minutes, then Resend sends
you the submission (reply-to is the visitor) and sends the visitor a confirmation email. The kit's own message box
shows success or the error. If the Resend keys are missing, the form shows "The form is not set up yet…" and nothing crashes.

Set these in Vercel (Project → Settings → Environment Variables) and in `.env.local` for local work:

| Variable | What |
|---|---|
| `RESEND_API_KEY` | from resend.com/api-keys |
| `CONTACT_TO_EMAIL` | the inbox that gets the submissions |
| `RESEND_FROM_EMAIL` | sender, e.g. `hello@3xagentic.xyz`. The domain must be verified in Resend (Domains → add the DNS records). For a first test use `onboarding@resend.dev`; Resend then only delivers to your own Resend account email, so visitor confirmations will not arrive until the domain is verified. |
| `NEXT_PUBLIC_SITE_URL` | optional, e.g. `https://3xagentic.xyz` |

Note: the rate limit is kept in memory, so on Vercel it is per server instance (good against simple abuse).
For a strict global limit, swap it for a store such as Upstash Redis.

## Deploy on Vercel

Import the GitHub repo in Vercel (framework: Next.js, no settings to change), add the env vars above, deploy.

## Notes

- The text is the kit's demo text (every "NeuroAI" mention was renamed to "3x Agentic"; lorem ipsum remains). The placeholder email info@3xagentic.xyz replaces the kit's demo address; replace it in the page files.
- The map on `/contact` is the kit's Google Maps embed (London Eye); change the `src` of the iframe in `app/contact/page.tsx`.
