# Implementation notes

## Composition

Vite and React suit the single scrolling route. There is no account state, checkout or database. TypeScript covers the UI, model, data, local responder, optional API and unit tests. Tailwind utilities and component CSS share local Inter, color and spacing tokens. Native anchors, dialog, summary and details handle navigation and disclosures. Motion handles staggered notification entrances, while CSS view timelines add depth where supported. Scrolling remains native.

* src/main.tsx assembles the site, handles the sticky header and mobile modal navigation.
* src/sections/Story.tsx contains the interruption and portrait transition, device flow, privacy sequence, founder links and model-specific checkout handoff.
* src/sections/Features.tsx supplies the five scenes. The shared confirmation component has review, confirmed and cancelled UI states. No tool or network side effect is attached.
* src/data/facts.ts is the model and URL registry. src/data/knowledge.ts provides the sourced FAQ, intent selection and simulated answers. Refresh product facts, topic text and the audit together.
* src/sections/Voice.tsx hosts the two modes. The microphone path requires the [local recognition flag](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally) and an [available language pack](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static). A request token rejects stale recognition or network results. ReadAloud uses browser voices marked local.

## Rendering

The hero loads a rendered WebP immediately, using pointer position and native scroll progress for restrained movement. Alternate controls swap real model views. The scroll sequence and the studio use WebGL independently. An intersection observer loads Three.js near the viewport. Direct Three.js keeps the scene lifecycle, camera and projected DOM buttons in a small module without another rendering framework.

The front is an extruded, beveled shape with two lens cutouts. Vertices follow the frame curvature. Spline cross sections taper from the temples into ear tips. Procedural softbox highlights and translucent lens shaders avoid environment downloads. The renderer limits pixel density, eases to bounded angles and stops drawing at rest. ResizeObserver keeps the projection aligned. A WebP of the starting pose is also available with labeled keyboard controls. The four placements are illustrative.

## Scroll choreography and video

The native sticky panel in src/product/Inside.tsx translates the track’s distance from the viewport into normalized progress. Animation frames interpolate to the latest scroll position and stop at rest. There is no wheel or touch interception. Chapter shortcuts scroll to the corresponding scene. The skip link moves to the existing narrative. Short landscape viewports and reduced-motion users get manual stage selection. The WebGL fallback is six stills rendered from the same poses.

The reversible pose function in sequence.ts drives both cutaway.ts and film/compose.ts. The frame includes separate lenses, hinge pins, fasteners, temple covers, boards, controls and speaker layers. Rigid groups move along independent eased paths. The camera tracks the changing assembly envelope, then pushes in toward the right temple. Static contacts and coil geometry are batched. Projection keeps desktop labels aligned at the exploded pose.

Film.tsx renders one inline player for A day with Kyra. The homepage opens on the glasses. Watch film scrolls to the player and starts playback with sound. On ordinary scrolling, the video starts muted at half visibility unless reduced motion is enabled. The player pauses off screen and in hidden tabs. The browser selects a smaller H.264 source up to 760 CSS pixels. Playback and seek controls sit below the picture to keep dialogue readable. Fullscreen uses native media controls. The edit includes open captions and a separate English WebVTT track.

The story renderer combines eight paintings and six facial poses in Canvas 2D at 24 fps. Dialogue volume drives mouth shapes and the wave graphic. The 3D scroll animation and its six manual stills remain independent of the video.

## Guide protocol

GET /api/assistant reports a Boolean capability. POST accepts JSON with a question of 1–240 characters and consent set to true. The handler restricts origins, request size (2048 bytes) and requests per socket address (10 per minute). No prompts are logged by the handler. The [Chat Completions request](https://developers.openai.com/api/reference/resources/chat) has a short timeout and store disabled. The response must select an existing integer index. Provider prose, instructions and URLs are never rendered. The client handles timeouts or server failures with a local answer. The process-local limit is intended for a private demo and resets when restarted.

## Maintenance

The audit captures and screenshots directories are outside public and excluded from dist. Only approved assets, license notices and the built application ship in that directory. The server-only settings live in Vite configuration. Tests use local fixtures and mock network responses for the optional branch.
