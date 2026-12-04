// Arms Play when the hero scrolls into view. three.js is imported on click only.
const $ = (id) => document.getElementById(id);
const hero = $("hero"), play = $("play"), models = $("models"), status = $("status");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let scene, armed = false, visible = false, on = false;

function sync() {
  if (still.matches) on = false;
  play.hidden = still.matches || !armed;
  play.textContent = on ? "Pause" : "Play 3D";
  scene?.run(on && visible);
}

function fail(text) {
  scene = null;
  on = armed = false;
  models.hidden = true;
  hero.classList.remove("live");
  status.textContent = text + " The still image is shown.";
  sync();
}

new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && !status.dataset.seen) armed = status.dataset.seen = true;
  sync();
}).observe(hero);

play.addEventListener("click", async () => {
  on = !on;
  if (!scene) {
    play.disabled = true;
    try {
      const { mount } = await import("./hero.js");
      scene = await mount(hero, models, status, fail);
      hero.classList.add("live");
      models.hidden = false;
    } catch {
      fail("3D is not available here.");
    }
    play.disabled = false;
  }
  sync();
});
still.addEventListener("change", sync);
