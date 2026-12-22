import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { composeSvg } from "../src/compose.js";
import { SymbolRegistry } from "../src/registry.js";
import { isWellFormedSvg } from "../src/xml.js";

describe("compose_svg", () => {
  const registry = new SymbolRegistry();

  it("places symbols with transforms, walls, labels, and annotations", () => {
    const result = composeSvg(registry, {
      title: "Test studio",
      width_cm: 600,
      height_cm: 450,
      grid_cm: 50,
      include_scale_bar: true,
      include_north_arrow: true,
      walls: [
        { x1: 40, y1: 40, x2: 560, y2: 40, thickness_cm: 15 },
        { x1: 560, y1: 40, x2: 560, y2: 410, thickness_cm: 15 },
        { x1: 560, y1: 410, x2: 40, y2: 410, thickness_cm: 15 },
        { x1: 40, y1: 410, x2: 40, y2: 40, thickness_cm: 15 },
      ],
      symbols: [
        { id: "door_single", x: 80, y: 40, rotation_deg: 0, label: "D1" },
        { id: "window_fixed", x: 300, y: 40, params: { width_cm: 140 } },
        { id: "bed", x: 180, y: 180, params: { preset: "queen" }, mirror_x: true },
        { id: "desk", x: 430, y: 160, rotation_deg: 90 },
        { id: "toilet", x: 500, y: 340, mirror_y: true },
      ],
    });

    const check = isWellFormedSvg(result.svg);
    assert.equal(check.ok, true, check.reason);
    assert.equal(result.width_cm, 600);
    assert.equal(result.height_cm, 450);
    assert.match(result.svg, /data-symbol="door_single"/);
    assert.match(result.svg, /rotate\(90\)/);
    assert.match(result.svg, /scale\(-1 1\)/);
    assert.match(result.svg, /scale\(1 -1\)/);
    assert.match(result.svg, /Test studio/);
    assert.match(result.svg, /data-symbol="north_arrow"/);
    assert.match(result.svg, /data-symbol="scale_bar"/);
    assert.match(result.svg, /stroke-width="15"/);
    assert.equal(result.placed.length, 5);
  });
});
