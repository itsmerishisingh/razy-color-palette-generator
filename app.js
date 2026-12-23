import { generatePalette, cssVariables, normalizeHex } from "./color.js";

const picker = document.querySelector("#picker");
const hexInput = document.querySelector("#hex");
const modeSelect = document.querySelector("#mode");
const paletteEl = document.querySelector("#palette");
const toast = document.querySelector("#toast");
let currentPalette = [];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

async function copy(text, label) {
  await navigator.clipboard.writeText(text);
  showToast(`${label} copied`);
}

function render() {
  let base;
  try {
    base = normalizeHex(hexInput.value);
  } catch {
    return; // Keep the last valid palette while the user is typing.
  }
  picker.value = base;
  currentPalette = generatePalette(base, modeSelect.value);
  paletteEl.innerHTML = "";
  for (const colour of currentPalette) {
    const card = document.createElement("article");
    card.className = "swatch";
    const passes = colour.contrastOnWhite >= 4.5;
    card.innerHTML = `
      <div class="chip" style="background:${colour.hex};color:${colour.textOn}">${colour.hex.toUpperCase()}</div>
      <div class="values">
        <button type="button" data-copy="${colour.hex}">HEX ${colour.hex}</button>
        <button type="button" data-copy="${colour.rgb}">${colour.rgb}</button>
        <button type="button" data-copy="${colour.hsl}">${colour.hsl}</button>
        <span class="badge ${passes ? "pass" : ""}">Contrast on white ${colour.contrastOnWhite}:1 ${passes ? "· AA" : ""}</span>
      </div>`;
    paletteEl.append(card);
  }
  paletteEl.querySelectorAll("[data-copy]").forEach((button) =>
    button.addEventListener("click", () => copy(button.dataset.copy, button.dataset.copy)));
}

picker.addEventListener("input", () => { hexInput.value = picker.value; render(); });
hexInput.addEventListener("input", render);
modeSelect.addEventListener("change", render);

document.querySelector("#random").addEventListener("click", () => {
  const random = `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`;
  hexInput.value = random;
  render();
});

document.querySelector("#copy-css").addEventListener("click", () =>
  copy(cssVariables(currentPalette), "CSS variables"));

render();
