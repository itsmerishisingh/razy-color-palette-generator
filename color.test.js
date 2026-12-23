import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeHex, hexToRgb, rgbToHex, rgbToHsl, hslToHex,
  contrastRatio, bestTextColor, generatePalette, cssVariables,
} from "../src/color.js";

test("normalizes short and long hex values", () => {
  assert.equal(normalizeHex("#ABC"), "#aabbcc");
  assert.equal(normalizeHex("2563EB"), "#2563eb");
  assert.throws(() => normalizeHex("not-a-colour"));
});

test("converts between hex, rgb and hsl", () => {
  assert.deepEqual(hexToRgb("#ff0000"), { r: 255, g: 0, b: 0 });
  assert.equal(rgbToHex({ r: 255, g: 0, b: 0 }), "#ff0000");
  assert.deepEqual(rgbToHsl({ r: 255, g: 0, b: 0 }), { h: 0, s: 100, l: 50 });
  assert.equal(hslToHex({ h: 120, s: 100, l: 50 }), "#00ff00");
  assert.equal(hslToHex({ h: 480, s: 100, l: 50 }), "#00ff00");
});

test("WCAG contrast ratio is 21 for black on white", () => {
  assert.equal(contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(contrastRatio("#ffffff", "#ffffff"), 1);
  assert.equal(bestTextColor("#111111"), "#ffffff");
  assert.equal(bestTextColor("#f5f5f5"), "#111111");
});

test("generates five-colour harmony palettes", () => {
  for (const mode of ["complementary", "analogous", "triadic", "split-complementary", "monochromatic"]) {
    const palette = generatePalette("#2563eb", mode);
    assert.equal(palette.length, 5);
    for (const colour of palette) assert.match(colour.hex, /^#[0-9a-f]{6}$/);
  }
  assert.throws(() => generatePalette("#2563eb", "rainbow"));
});

test("exports CSS custom properties", () => {
  const css = cssVariables(generatePalette("#2563eb", "analogous"));
  assert.match(css, /^:root \{/);
  assert.match(css, /--palette-1: #[0-9a-f]{6};/);
  assert.match(css, /--palette-5: #[0-9a-f]{6};/);
});
