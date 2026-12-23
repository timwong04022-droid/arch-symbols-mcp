import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { composeSvg } from "../src/compose.js";
import { SymbolRegistry } from "../src/registry.js";
import { isWellFormedSvg } from "../src/xml.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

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

  it("keeps placement labels upright under mirror and rotation", () => {
    const result = composeSvg(registry, {
      symbols: [
        { id: "door_single", x: 120, y: 200, mirror_y: true, label: "Entry" },
        { id: "door_single", x: 280, y: 200, mirror_x: true, rotation_deg: 90, label: "Side" },
      ],
    });

    const check = isWellFormedSvg(result.svg);
    assert.equal(check.ok, true, check.reason);
    assert.match(result.svg, /scale\(1 -1\)/);
    assert.match(result.svg, /scale\(-1 1\)/);
    assert.match(result.svg, /rotate\(90\)/);

    const entry = result.svg.match(/<text x="([^"]+)" y="([^"]+)"[^>]*>Entry<\/text>/);
    const side = result.svg.match(/<text x="([^"]+)" y="([^"]+)"[^>]*>Side<\/text>/);
    assert.ok(entry, "Entry label should be present");
    assert.ok(side, "Side label should be present");
    assert.equal(Number(entry[1]), 120);
    assert.ok(Number(entry[2]) < 200, "mirror_y should move the label to the opposite side of the insertion");

    const doorGroups = [...result.svg.matchAll(/<g data-symbol="door_single"[^>]*>([\s\S]*?)<\/g>/g)];
    assert.equal(doorGroups.length, 2);
    for (const group of doorGroups) {
      assert.doesNotMatch(group[1], /<text/, "labels must sit outside the mirrored or rotated symbol transform");
    }
  });

  it("places the studio Entry door on the living-area south wall", () => {
    const svg = readFileSync(join(root, "examples", "studio-plan.svg"), "utf8");
    const door = svg.match(/data-symbol="door_single" transform="translate\(([^ )]+) ([^)]+)\)/);
    assert.ok(door, "studio plan should include the Entry door");
    const doorX = Number(door[1]);
    const doorY = Number(door[2]);
    assert.equal(doorY, 730);
    assert.ok(doorX >= 280, `Entry door x=${doorX} should sit outside the bathroom (x<=280)`);
    assert.match(svg, />Entry<\/text>/);
    assert.match(
      svg,
      /<line x1="70" y1="730" x2="340" y2="730"/,
      "bathroom south exterior wall should be continuous through the old opening",
    );
    const entryGroup = svg.match(/<g data-symbol="door_single"[^>]*>([\s\S]*?)<\/g>/);
    assert.ok(entryGroup, "studio plan should include the Entry door group");
    assert.doesNotMatch(entryGroup[1], />Entry<\/text>/);
  });
});
