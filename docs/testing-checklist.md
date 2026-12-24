# Test record · 23 December 2026

Local macOS, Node 24.9.0 and npm 11.6.2. Used Chromium browser automation with Google Chrome for the application, including emulated mobile viewports and touch. The static build is hosted on [Vercel](https://kyra-mvp.vercel.app/). No real transactions were made.

| Check | Result |
| --- | --- |
| npm run lint and npm run typecheck | Passed |
| npm test | Six passing Node tests, including reversible disassembly and chapter targets. Guide routing, unknown answers, proposed actions, provider output filtering, origin, consent, body limit, provider failure and throttling. |
| npm run build | Passed. Separate deferred Three.js core and studio chunks. No research screenshots or API keys in dist. |
| npm run test:browser | Production preview. Checked 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 360×740. No horizontal overflow, text-width clipping, missing internal anchors, page exceptions or console errors in tested views. |
| Accessibility | axe-core WCAG 2.0/2.1 A and AA and 2.2 AA tags on the rendered desktop and mobile pages. Widened hero angle targets and raised notification contrast. No violations reported in the final scan. This covers automated rules in the scanned states only. |
| Navigation | Header anchors, hero views and actions, portrait CTA, guide link, mobile tap, Escape and focus return passed. |
| Studio | Pointer rotation and reset, keyboard rotation, touch drag at 390, tap, four keyboard-accessible points and Escape passed. Reduced-motion and unavailable WebGL retained static views and detail controls. |
| Scenarios | Message cancel, review, confirm, calendar selection, transcript and summary, translation, grocery confirmation, privacy steps and both preorder targets passed. All FAQ entries opened via keyboard. |
| Voice and guide | Typed samples, explicit confirmation, empty prompt, speech-unavailable fallback, stubbed local recognition with review, guide sources and simulated server failure after opt-in passed. No provider POST before opt-in. |
| Sources | All 15 unique external destinations returned HTTP 200 in a separate GET check, including three original Instagram reels. Social sites may prompt for login. No order or waitlist submission. |

## Evidence and limits

* screenshots/ includes desktop and mobile hero, studio, feature and full-length captures. The long overview screenshots collapse the extra sticky scroll distance. Separate exploded, audio close-up and film captures show the subsequent stages.
* The original inspection captures stay in the local reference/ folder outside Git. See [reference audit](reference-audit.md) for URL mappings, asset and payment discrepancies and social verification.
* A real microphone and local synthesized audio were not tested on hardware. Real OpenAI usage was not exercised. The opt-in provider path used test doubles. No third-party checkout completion, physical iPhone testing, Safari/Firefox pass, human screen reader study or Lighthouse score is claimed.
* For another run, build before running the browser suite. A loopback socket is required for the endpoint tests and preview.

## Exploded view and film

* Production browser run passed at all six widths. Checked sticky placement, forward progress, returning from reassembly to the exploded pose, chapter selection and the initial glasses view with the video paused. Checked muted in-page playback, sound, pause, seeking, scene selection, automatic pause off screen and manual playback with reduced motion.
* Checked the targeted accessible names at 1440, 768 and 390 pixels. The complete automated desktop and mobile accessibility scans passed after correcting chapter numbering. Manual reduced-motion navigation and fallback stills without WebGL passed.
* FFprobe confirmed 65 seconds, 24 fps, 1,560 frames and stereo AAC for both H.264 exports at 1280 × 720 and 896 × 504. FFmpeg decoded both files without errors. Reviewed the dialogue mix, caption placement, animated close-ups and the in-page players.
