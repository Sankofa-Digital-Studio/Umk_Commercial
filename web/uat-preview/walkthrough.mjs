const panels = ["powercalc", "haven", "setup", "sos"].map((id) => document.getElementById(id));
const amount = document.getElementById("amount");
const estimate = document.getElementById("estimate-result");
const phrase = document.getElementById("phrase");
const sosResult = document.getElementById("sos-result");
const stepLabel = document.getElementById("setup-step");
const description = document.getElementById("setup-description");
const advance = document.getElementById("advance-setup");
let step = 1;

function show(id) {
  for (const panel of panels) panel.hidden = panel.id !== id;
  phrase.value = "";
  sosResult.textContent = "";
  document.querySelector(`#${id} h2`).focus();
}

for (const button of document.querySelectorAll("[data-view]")) {
  button.addEventListener("click", () => show(button.dataset.view));
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") show("powercalc");
});

document.getElementById("estimate-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const units = Number(amount.value) / 3.1;
  estimate.textContent = `Illustrative estimate: ${units.toFixed(1)} kWh.`;
});

function renderStep() {
  stepLabel.textContent = `Step ${step} of 2`;
  description.textContent = step === 1
    ? "Start with the example safety plan."
    : "Draft contacts: 0. Aim for three trusted emergency contacts.";
  advance.hidden = step === 2;
}

document.getElementById("open-setup").addEventListener("click", () => {
  renderStep();
  show("setup");
});

advance.addEventListener("click", () => {
  step = 2;
  renderStep();
});

document.getElementById("sos-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = phrase.value.trim().toLowerCase().replace(/\s+/g, " ");
  sosResult.textContent = value === "sample lantern"
    ? "Simulated SOS complete. No alert was sent."
    : "Phrase did not match.";
  phrase.value = "";
});
