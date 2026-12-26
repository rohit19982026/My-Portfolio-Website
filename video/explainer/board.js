/* The storyboard: one still for each spoken line, drawn with the film's own
   scenes. window.board.show(i) puts frame i on the stage. */
import * as story from "./story.js";
import * as proof from "./proof.js";
import * as deal from "./deal.js";
import { h, add } from "./lib.js";

const get = (f) => fetch(f).then((r) => r.json());
const [plan, spoken, frames, map] = await Promise.all(["audio/plan.json", "audio/words.json", "storyboard.json", "pics/map.json"].map(get));
const when = (line, n = 0) => plan.voice[line] + spoken[line][n][1];
const make = { ...story, ...proof, ...deal }, stage = document.getElementById("stage");
window.board = {
  frames,
  show(i) {
    const f = frames[i]; stage.replaceChildren();
    const el = add(stage, h("section", "scene")); el.style.visibility = "visible";
    const draw = make[f.scene](el, when, { map }); draw(f.at ?? 1);
    if (f.tag) { const e = el.querySelector(".tag"); e.textContent = f.tag; e.style.position = e.style.position || "relative"; if (f.nudge) Object.assign(e.style, { left: `${f.nudge}px`, fontSize: `${f.size}px` }); }
  },
};
document.body.dataset.ready = 1;
