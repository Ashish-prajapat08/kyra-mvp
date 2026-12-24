# Kyra · Independent interactive concept

[Live demo](https://kyra-mvp.vercel.app/) · [3D assembly](https://kyra-mvp.vercel.app/#inside) · [Watch the film](https://kyra-mvp.vercel.app/#story)

An independent portfolio prototype for exploring Audio and Display Glasses. Built with React, TypeScript, Vite and Three.js. Unaffiliated with Kyra and AGI Interfaces Inc. The demos use fictional data and run without credentials.

![Kyra glasses in the interactive homepage](screenshots/hero-1440.jpg)

## Start

Use Node 24 (tested with 24.9.0) and npm 11. From this folder run the following.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open [localhost](http://127.0.0.1:5173) or the URL Vite prints if that port is busy. Stop with Ctrl+C. To inspect a production build locally run the following.

```sh
npm run build
npm run preview -- --host 127.0.0.1
```

## Present it in two minutes

1. Open **Explore in 3D** or scroll down from the sky. Pause on chapter 04 for the speaker close-up, then chapter 05 for the exploded view. Scroll up to reverse it. Use **Watch film** to jump to the inline player with sound. Continue through reassembly and select **Inspect in 3D** to rotate the frame and inspect the microphone. The internal placement is conceptual.
2. Scroll to **Features**. Switch to Groceries, cancel, review and confirm. This shows the confirmation boundary without placing an order.
3. Under **Try Kyra**, ask “What’s on my calendar?” and “Summarize the meeting”. Then switch to **Product guide**, ask “Does it need an iPhone?” and open the primary source. Ask about battery life to show an unknown answer.
4. Step through the privacy explainer. Open a founder reel if Instagram is available. Compare the models and show where a visitor hands off to the real preorder site. End before entering any personal details.

## Scope

| Capability | Behavior |
| --- | --- |
| Scroll story and [film](public/video/day.mp4) | Scroll or select any of six chapters. Short landscape and reduced-motion layouts use stills with manual controls. The homepage opens on the glasses. The film starts muted when half the player is visible unless reduced motion is enabled. The inline player at [#story](http://127.0.0.1:5173/#story) has seven scene controls. Scroll past it to pause. |
| Product studio | Three.js rendering with mouse, keyboard and touch rotation, four details and reset. Without WebGL, under reduced motion or on devices reporting very low memory, an original WebP remains interactive through the detail buttons. |
| Feature and assistant demos | Local fictional scenarios. Confirming a message, grocery basket or reminder changes only the current view. The product’s spoken confirmations are represented by explicit buttons. No calendars, messaging services or commerce APIs are connected. |
| Voice | Click the microphone to request **on-device** recognition. Requires browser support, microphone permission and an installed US English recognition pack. Review the recognized text before sending. Use keyboard or sample prompts otherwise. Hear reply appears only when a local English synthesis voice is available. |
| Guide | A local keyword matcher answers from reviewed facts and links to sources. Unsupported queries may return an unknown response or a related topic. No official support or connection to Kyra services. |
| Preorders and social | Outbound links. The two official Audio offers differ. See the [dated audit](docs/reference-audit.md) for the pricing decision. Verify before a pitch. |

## Optional online guide

Copy .env.example to .env.local and set both OPENAI_API_KEY and KYRA_GUIDE_MODEL to a server key and a Chat Completions model available to your account. Restart Vite. Never prefix secrets with VITE_. This setting exposes a checkbox in Product guide. Unless the visitor selects it, matching stays local. When enabled, submitted text and the approved topic list go to OpenAI. Do not enter personal data. Raw audio is never uploaded by the site. Provider usage may cost money.

The provider selects an index. The server returns only reviewed copy or an unknown response. A failed request falls back to local matching. The optional endpoint runs under Vite dev and preview. The public Vercel demo serves the static build and uses local matching. Enabling the online guide in production would require a server with access and cost controls.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The browser script can use an installed Google Chrome if Playwright Chromium is absent. It starts a temporary loopback preview and refreshes screenshots. The tests use mock provider replies. To regenerate model stills with the dev server on port 5173 run `node tests/inspect.mjs 1440 render`. Update static hotspot percentages if the starting pose changes.

[Architecture](docs/architecture.md) · [Sources and generated imagery](docs/asset-sources.md) · [Tests](docs/testing-checklist.md) · [Desktop](screenshots/page-1440.jpg) · [Mobile](screenshots/page-390.jpg)

## Rendering A day with Kyra

The [finished film](public/video/day.mp4), [mobile version](public/video/day-small.mp4), poster and English captions ship with the site. Playback and the website build require no extra software. The optional film rendering commands require Vite on port 5173, Chromium, FFmpeg with libx264 and the original WAV recordings in `film/source/`. Those private recordings are excluded from Git.

```sh
node film/mix.mjs
node film/story.mjs
node film/export.mjs
```

The separate `node film/render.mjs` command refreshes the six 3D chapter stills and an archived assembly clip under film/source. It does not replace the story.
