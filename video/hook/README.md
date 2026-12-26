# Home page video

The first, 29-second cut. The site now plays the 92-second explainer in `video/explainer`; this one is kept in case a short version is needed. Drawn in HTML and rendered frame by frame. No paid tools.

| File | What it holds |
|---|---|
| `index.html` | Every word on screen, one block per scene |
| `style.css` | Colours and sizes. `.wide` is the desktop cut, `.tall` is the phone cut |
| `timeline.js` | Timing, camera moves and sound cues |
| `screens/` | Stills of the live demo, taken by `capture-demo.mjs` |
| `sfx/` | Short sound effects, made for Rohit's own video skills |

**Change something**

1. Edit the words in `index.html`.
2. Look at a few moments: `node video/hook/render.mjs stills /tmp/look 1.7 7.5 28`
3. Render both cuts into `public/video` (about 3 minutes): `node video/hook/render.mjs`

It needs `npm install`, ffmpeg, and Playwright with Chromium.

Facts come from the resume. The late project, the days and the three options are a made-up example, and the dashboard shows sample data.
