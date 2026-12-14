# AOTP Café events concept (Studio 1801)

A Next.js concept for AOTP Café's event booking: hero, five ways in (pinned
sideways scroll), a six-step request flow with a live summary, and a Crew board
at `/board` with clearly labeled sample requests. No payment step.

## Run it

```bash
npm install
cp .env.example .env.local   # add AI_GATEWAY_API_KEY
npm run generate             # makes the 6 concept scenes once
npm run dev
```

## Images

- **Real assets** (logo, plush figures, café photos) are in `public/aotp/`, taken from aotpcafe.com.
- **Concept scenes** are made by `scripts/generate-images.mjs` with the AI SDK through Vercel AI Gateway (`openai/gpt-image-1`). Prompts live in `lib/scenes.js`.
  - The script skips any image already in `public/generated/`, so nothing regenerates on page load. `npm run generate:force` remakes all of them.
  - gpt-image-1 renders at 1536x1024 or 1024x1536, so each scene is center-cropped with sharp to its target ratio (16:9, 4:5, 21:9).
  - It also runs as `prebuild`. **Commit the generated files** after your first local run, otherwise every Vercel deploy pays to generate them again.
  - With no key the build still passes and the site shows labeled placeholder panels.

## Deploy on Vercel

1. Push the repo and import it in Vercel (framework: Next.js).
2. Add `AI_GATEWAY_API_KEY` under Project Settings > Environment Variables (only needed if the images aren't committed).
3. Deploy.

## Notes

- Requests sent from the form are saved in the visitor's own browser (localStorage) so the Crew board can show them. Nothing is sent to a server yet.
- Prices, package names and copy come from aotpcafe.com. Anything unknown is in [brackets].
