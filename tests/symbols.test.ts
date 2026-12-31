import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { ParamError } from "../src/params.js";
import { renderSymbol, SymbolRegistry } from "../src/registry.js";
import { BUILTIN_SYMBOLS } from "../src/symbols/index.js";
import { isWellFormedSvg } from "../src/xml.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const REQUIRED_IDS = [
  "door_single",
  "door_double",
  "door_sliding",
  "door_pocket",
  "door_bifold",
  "door_revolving",
  "window_fixed",
  "window_casement",
  "window_sliding",
  "stair_straight",
  "stair_l",
  "stair_u",
  "stair_spiral",
  "elevator",
  "toilet",
  "sink_single",
  "sink_double",
  "bathtub",
  "shower",
  "kitchen_sink",
  "cooktop",
  "bed",
  "sofa",
  "dining_table",
  "desk",
  "armchair",
  "wardrobe",
  "column_rect",
  "column_round",
  "north_arrow",
  "scale_bar",
  "section_marker",
  "elevation_marker",
  "tag_bubble",
  "tree_plan",
  "tree_elevation",
  "scale_figure_elevation",
  "car_plan",
];

describe("built-in symbol library", () => {
  it("includes the required parametric symbols with bilingual metadata", () => {
    const ids = new Set(BUILTIN_SYMBOLS.map((symbol) => symbol.id));
    for (const id of REQUIRED_IDS) {
      assert.equal(ids.has(id), true, `missing ${id}`);
    }
    assert.ok(BUILTIN_SYMBOLS.length >= 180);
    const views = new Set(BUILTIN_SYMBOLS.map((symbol) => symbol.view));
    for (const view of ["plan", "elevation", "section", "axonometric", "annotation"]) {
      assert.equal(views.has(view as typeof BUILTIN_SYMBOLS[number]["view"]), true, `missing view ${view}`);
    }
    assert.ok(BUILTIN_SYMBOLS.filter((symbol) => symbol.view === "plan").length >= 115);
    assert.ok(BUILTIN_SYMBOLS.filter((symbol) => symbol.view === "elevation").length >= 25);
    assert.ok(BUILTIN_SYMBOLS.filter((symbol) => symbol.view === "section").length >= 20);
    assert.ok(BUILTIN_SYMBOLS.filter((symbol) => symbol.view === "axonometric").length >= 20);
    for (const symbol of BUILTIN_SYMBOLS) {
      assert.ok(symbol.aliases.length > 0, `${symbol.id} needs aliases`);
      assert.ok(
        symbol.aliases.some((alias) => /[\u4e00-\u9fff]/.test(alias)),
        `${symbol.id} needs a Chinese alias`,
      );
      assert.ok(symbol.orientation_notes.length > 0);
      assert.equal(symbol.insertion_point.x, 0);
      assert.equal(symbol.insertion_point.y, 0);
      assert.equal(symbol.source, "builtin");
    }
  });

  it("renders every built-in symbol as well-formed SVG in centimetre units", () => {
    const registry = new SymbolRegistry();
    for (const symbol of BUILTIN_SYMBOLS) {
      const { svg, rendered } = renderSymbol(registry, symbol.id);
      const check = isWellFormedSvg(svg);
      assert.equal(check.ok, true, `${symbol.id}: ${check.reason}`);
      assert.match(svg, /data-units="cm"/);
      assert.match(svg, /#111111|#1a1a1a|#666666/);
      assert.ok(rendered.dimensions_cm.width > 0);
      assert.ok(rendered.dimensions_cm.depth > 0);
    }
  });

  it("applies parameter overrides and rejects invalid values", () => {
    const registry = new SymbolRegistry();
    const wide = renderSymbol(registry, "door_single", { width_cm: 100, swing: "right", open_angle_deg: 45 });
    assert.equal(wide.rendered.params.width_cm, 100);
    assert.equal(wide.rendered.params.swing, "right");
    assert.match(wide.svg, /<svg/);

    const king = renderSymbol(registry, "bed", { preset: "king" });
    assert.equal(king.rendered.dimensions_cm.width, 180);
    assert.equal(king.rendered.dimensions_cm.depth, 200);

    assert.throws(() => renderSymbol(registry, "door_single", { width_cm: 12 }), ParamError);
    assert.throws(() => renderSymbol(registry, "door_single", { swing: "up" }), ParamError);
    assert.throws(() => renderSymbol(registry, "door_single", { unknown: 1 }), ParamError);
    assert.throws(() => renderSymbol(registry, "missing_symbol"), /Unknown symbol/);
  });

  it("draws scale figures and axonometric furniture as readable original geometry", () => {
    const registry = new SymbolRegistry();
    const standing = renderSymbol(registry, "figure_standing");
    assert.match(standing.svg, /<polygon /);
    assert.match(standing.svg, /<circle /);

    const isoBed = renderSymbol(registry, "bed_queen_iso");
    assert.match(isoBed.svg, /fill="#f4f4f4"/);
    assert.match(isoBed.svg, /stroke-dasharray="3 2"/);

    const isoFigure = renderSymbol(registry, "figure_iso");
    assert.match(isoFigure.svg, /<circle /);

    const isoNorth = renderSymbol(registry, "north_iso");
    assert.match(isoNorth.svg, />N<\/text>/);
    assert.ok(isoNorth.rendered.bbox.minX < 0 && isoNorth.rendered.bbox.maxX > 0, "north_iso should be centered on X");
    assert.ok(isoNorth.rendered.bbox.minY < 0 && isoNorth.rendered.bbox.maxY > 0, "north_iso should be centered on Y");

    const isoStair = renderSymbol(registry, "stair_iso");
    assert.match(isoStair.svg, /<polygon /);

    const isoCar = renderSymbol(registry, "car_iso");
    assert.match(isoCar.svg, /<ellipse /);
  });

  it("renders cupboard, microwave, and fireplace as SVG", () => {
    const registry = new SymbolRegistry();
    for (const id of ["cupboard", "microwave", "fireplace"]) {
      const { svg, rendered } = renderSymbol(registry, id);
      const check = isWellFormedSvg(svg);
      assert.equal(check.ok, true, `${id}: ${check.reason}`);
      assert.match(svg, /<svg/);
      assert.match(svg, /data-units="cm"/);
      assert.ok(rendered.dimensions_cm.width > 0);
      assert.ok(rendered.dimensions_cm.depth > 0);
    }
    const mw = renderSymbol(registry, "microwave");
    const mwText = mw.svg.match(/<text x="([^"]+)"[^>]*>MW<\/text>/);
    assert.ok(mwText, "microwave should include an MW label");
    assert.ok(Number(mwText[1]) < 0, `microwave MW label x=${mwText[1]} should be centered in the left window cavity`);
  });

  it("keeps README, llms.txt, and before-after preview in sync with the live built-in symbol count", () => {
    const count = BUILTIN_SYMBOLS.length;
    const readme = readFileSync(join(root, "README.md"), "utf8");
    const llms = readFileSync(join(root, "llms.txt"), "utf8");
    const beforeAfter = readFileSync(join(root, "examples", "before-after.svg"), "utf8");

    assert.match(readme, new RegExp(`\\b${count}\\b`));
    assert.match(llms, new RegExp(`Library: ${count} original built-in symbols\\.`));
    assert.match(beforeAfter, new RegExp(`${count} parametric symbols`));
  });
});
