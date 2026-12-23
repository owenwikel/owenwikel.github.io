const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Runs `action` once, when `element` scrolls into view.
function onView(element, action, threshold) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    action();
  }, { threshold });
  observer.observe(element);
}

document.querySelectorAll(".reveal").forEach((element) => {
  onView(element, () => element.classList.add("seen"), 0.08);
});

// The campus map fades out, and drifts a little, as the visitor scrolls.
const campus = document.querySelector(".campus");
function fadeCampus() {
  const progress = Math.min(scrollY / (campus.offsetHeight * 0.5), 1);
  campus.style.opacity = 1 - progress;
  if (!still) campus.style.transform = `translateY(${scrollY * 0.3}px)`;
}
addEventListener("scroll", fadeCampus, { passive: true });
fadeCampus();

// Damage Triage figure: how many of 100 damaged buildings are still missed.
// Model numbers: damage-triage/docs/test_results.md, both test disasters, rounded.
// Random review at rate r leaves 44.1% * (1 - r) missed.
const missed = {
  model: { 0: 44, 10: 35, 20: 27, 30: 21 },
  random: { 0: 44, 10: 40, 20: 35, 30: 31 },
};

const figure = document.querySelector("#triage");
const form = figure.querySelector("form");
const result = figure.querySelector("#triage-result");
const buildings = figure.querySelectorAll("[data-rank]");
let shown = 27;
let timer;

function paint(count) {
  shown = count;
  buildings.forEach((building) => {
    building.setAttribute("class", Number(building.dataset.rank) <= count ? "missed" : "caught");
  });
  const number = result.querySelector("span");
  if (number) number.textContent = count;
}

function update() {
  const rate = form.elements.rate.value;
  const picker = form.elements.picker.value;
  const target = missed[picker][rate];

  let rest = ` when a person checks ${rate}% of buildings, starting with the model's shakiest “no damage” calls.`;
  if (picker === "random") rest = ` when a person checks ${rate}% of buildings at random.`;
  if (rate === "0") rest = " when the model works alone.";
  const strong = document.createElement("strong");
  const number = document.createElement("span");
  number.textContent = shown;
  strong.append(number, " missed");
  result.replaceChildren(strong, rest);

  // Change one building at a time so the difference is visible.
  clearInterval(timer);
  if (still) return paint(target);
  timer = setInterval(() => {
    if (shown === target) return clearInterval(timer);
    paint(shown + Math.sign(target - shown));
  }, 45);
}

form.addEventListener("change", update);
if (!still) paint(44);
onView(figure.querySelector("svg"), () => setTimeout(update, 600), 0.6);

// Before and after slider. Sweeps once on arrival, then follows the visitor.
const compare = document.querySelector(".compare");
const slider = compare.querySelector("input");
let touched = false;

function cut(value) {
  slider.value = value;
  compare.style.setProperty("--cut", `${value}%`);
}

slider.addEventListener("input", () => {
  touched = true;
  cut(slider.value);
});

if (!still) {
  cut(100);
  onView(compare, () => {
    const start = performance.now() + 400;
    requestAnimationFrame(function sweep(now) {
      if (touched) return;
      const progress = Math.min(Math.max((now - start) / 1600, 0), 1);
      cut(100 - 65 * (1 - (1 - progress) ** 3));
      if (progress < 1) requestAnimationFrame(sweep);
    });
  }, 0.5);
}
