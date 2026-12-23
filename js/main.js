// Intro figure: how many of 100 damaged buildings are still missed.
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

function update() {
  const rate = form.elements.rate.value;
  const picker = form.elements.picker.value;
  const count = missed[picker][rate];

  buildings.forEach((building) => {
    const isMissed = Number(building.dataset.rank) <= count;
    building.setAttribute("class", isMissed ? "missed" : "caught");
  });

  const strong = document.createElement("strong");
  strong.textContent = `${count} missed`;
  let rest = ` when a person checks ${rate}% of buildings, starting with the model's shakiest “no damage” calls.`;
  if (picker === "random") rest = ` when a person checks ${rate}% of buildings at random.`;
  if (rate === "0") rest = " when the model works alone.";
  result.replaceChildren(strong, rest);
}

document.documentElement.classList.add("js");
form.addEventListener("change", update);
update();
