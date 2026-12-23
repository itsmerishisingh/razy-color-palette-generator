// Colour conversion, harmony palettes and WCAG contrast helpers.
// No dependencies; every function is pure and unit-tested.

export function normalizeHex(hex) {
  let value = String(hex ?? "").trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(value)) value = [...value].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/.test(value)) throw new Error(`Invalid hex colour: ${hex}`);
  return `#${value}`;
}

export function hexToRgb(hex) {
  const value = normalizeHex(hex).slice(1);
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }) {
  const part = (n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

export function rgbToHsl({ r, g, b }) {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb({ h, s, l }) {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const lig = Math.min(100, Math.max(0, l)) / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  const [rn, gn, bn] =
    hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x]
    : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((rn + m) * 255), g: Math.round((gn + m) * 255), b: Math.round((bn + m) * 255) };
}

export function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

function relativeLuminance({ r, g, b }) {
  const channel = (n) => {
    const v = n / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(hexA, hexB) {
  const [la, lb] = [relativeLuminance(hexToRgb(hexA)), relativeLuminance(hexToRgb(hexB))];
  const [lighter, darker] = la >= lb ? [la, lb] : [lb, la];
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function bestTextColor(hex) {
  return contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#111111") ? "#ffffff" : "#111111";
}

const HARMONY_OFFSETS = {
  complementary: [0, 180, 0, 180, 0],
  analogous: [0, 30, 60, -30, -60],
  triadic: [0, 120, 240, 120, 240],
  "split-complementary": [0, 150, 210, 150, 210],
  monochromatic: [0, 0, 0, 0, 0],
};
const LIGHTNESS_STEPS = [50, 38, 62, 26, 74];

export function generatePalette(baseHex, mode = "analogous") {
  if (!HARMONY_OFFSETS[mode]) throw new Error(`Unknown harmony: ${mode}`);
  const base = rgbToHsl(hexToRgb(baseHex));
  const saturation = mode === "monochromatic" ? Math.max(base.s, 35) : Math.max(base.s, 45);
  return HARMONY_OFFSETS[mode].map((offset, i) => {
    const hsl = { h: (base.h + offset + 360) % 360, s: saturation, l: LIGHTNESS_STEPS[i] };
    const rgb = hslToRgb(hsl);
    const hex = rgbToHex(rgb);
    return {
      name: `colour-${i + 1}`,
      hex,
      rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
      hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
      textOn: bestTextColor(hex),
      contrastOnWhite: contrastRatio(hex, "#ffffff"),
    };
  });
}

export function cssVariables(palette, prefix = "palette") {
  const lines = palette.map((c, i) => `  --${prefix}-${i + 1}: ${c.hex};`);
  return `:root {\n${lines.join("\n")}\n}`;
}
