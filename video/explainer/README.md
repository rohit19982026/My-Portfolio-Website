# Home page explainer

The 92-second video under the hero photo, drawn in HTML and SVG and rendered frame by frame. No paid tools.

| File | What it holds |
|---|---|
| `audio/script.json` | Every spoken line: its key, the caption, and the wording given to the voice |
| `audio/plan.json` | When each line starts, and when each scene cuts. The music runs at 120 beats a minute, so cuts sit on half seconds |
| `audio/words.json` | When each word is spoken. Pictures and captions are timed from this |
| `story.js`, `office.js`, `art.js` | The drawn story: Nina, her engineer, the monster called Late, the robots |
| `proof.js` | The facts: name, map, three doors, British Telecom, phData, the last question |
| `film.js` | Scene order, transitions, captions |
| `audio/voice/`, `audio/voice.py` | The narrator, and how to record a line again |
| `audio/music.py`, `audio/mix.py` | The music, made from scratch in code, and the final sound mix |

**Change something**

1. Edit it, then look at a few moments: `node video/explainer/render.mjs stills /tmp/look 1.7 21.5 88`
2. Make the sound: `python audio/music.py music.wav && python audio/mix.py music.wav mix.wav` (numpy, scipy, soundfile, pyloudnorm)
3. Render both cuts into `public/video` (about 12 minutes): `node video/explainer/render.mjs mix.wav`
4. If the words changed, update the hidden text in `src/components/ExplainerVideo.tsx` too.

It needs ffmpeg, and Playwright with Chromium.

**Where things come from**

- Facts come from the resume of 22 December 2026. Nina, her engineer and their late project are made up. The dashboard shows sample data.
- The narrator is a stock voice, `af_heart` from Kokoro-82M (Apache 2.0). It is not a copy of anyone's voice.
- The music is written and synthesised in `music.py`, with no samples. The effects in `audio/sfx/` come from Rohit's own video skill.
- The photo is his real one, only cut out.

The older 29-second cut is in `video/hook`.

## Storyboard for the next version

`storyboard.json` has the new lines, one per frame. `deal.js` holds the new scenes as stills. `node video/explainer/render.mjs board DIR` draws them. They are not in the film yet: `script.json`, the voice and the timing still belong to the current 92-second cut.
