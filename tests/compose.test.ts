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

  it("aligns studio window openings, study doorway, and bathroom pocket door with walls", () => {
    const svg = readFileSync(join(root, "examples", "studio-plan.svg"), "utf8");

    assert.doesNotMatch(
      svg,
      /<line x1="70" y1="70" x2="970" y2="70"/,
      "north exterior wall should split around the sliding window opening",
    );
    assert.match(svg, /<line x1="70" y1="70" x2="430" y2="70"/);
    assert.match(svg, /<line x1="610" y1="70" x2="970" y2="70"/);

    const casement = svg.match(/data-symbol="window_casement" transform="translate\(([^ )]+) ([^)]+)\)/);
    assert.ok(casement, "studio plan should include the east casement window");
    assert.equal(Number(casement[1]), 970);
    assert.ok(Number(casement[2]) > 280, `east casement window y=${casement[2]} should clear the study wall (y=280)`);

    assert.match(svg, /<line x1="700" y1="280" x2="720" y2="280"/);
    assert.match(svg, /<line x1="800" y1="280" x2="970" y2="280"/);
    assert.match(svg, /data-symbol="door_single" transform="translate\(720 280\)"/);

    assert.match(svg, /<line x1="280" y1="430" x2="280" y2="490"/);
    assert.match(svg, /<line x1="280" y1="570" x2="280" y2="730"/);
    assert.match(svg, /data-symbol="door_pocket" transform="translate\(280 570\) rotate\(270\)"/);
  });

  it("auto-splits walls for embedded openings and renders dimensions and room labels", () => {
    const result = composeSvg(registry, {
      walls: [
        {
          x1: 0,
          y1: 0,
          x2: 400,
          y2: 0,
          thickness_cm: 12,
          openings: [{ id: "window_sliding", offset_cm: 125, params: { width_cm: 150 } }],
        },
        {
          x1: 400,
          y1: 0,
          x2: 400,
          y2: 300,
          thickness_cm: 12,
          openings: [{ id: "door_single", offset_cm: 100, params: { width_cm: 90 }, label: "D1" }],
        },
      ],
      symbols: [{ id: "bed_queen", x: 200, y: 150 }],
      dimensions: [
        { x1: 0, y1: 0, x2: 400, y2: 0, offset_cm: 24 },
        { x1: 400, y1: 0, x2: 400, y2: 300, offset_cm: 24 },
      ],
      room_labels: [{ name: "Bedroom", x: 200, y: 260, area_m2: 12.0 }],
    });

    const check = isWellFormedSvg(result.svg);
    assert.equal(check.ok, true, check.reason);
    assert.match(result.svg, /data-symbol="window_sliding" transform="translate\(125 0\)"/);
    assert.match(result.svg, /data-symbol="door_single" transform="translate\(400 100\) rotate\(90\)"/);
    assert.match(result.svg, />D1<\/text>/);
    assert.match(result.svg, /data-annotation="dimension"/);
    assert.match(result.svg, />4\.00 m<\/text>/);
    assert.match(result.svg, />3\.00 m<\/text>/);
    assert.match(result.svg, /data-room-label="Bedroom"/);
    assert.match(result.svg, />12 m²<\/text>/);
    assert.equal(result.placed.length, 3);

    assert.throws(
      () =>
        composeSvg(registry, {
          walls: [
            {
              x1: 0,
              y1: 0,
              x2: 100,
              y2: 0,
              openings: [{ id: "window_sliding", offset_cm: 20, params: { width_cm: 120 } }],
            },
          ],
          symbols: [],
        }),
      /does not fit/,
    );

    assert.throws(
      () =>
        composeSvg(registry, {
          walls: [
            {
              x1: 0,
              y1: 0,
              x2: 200,
              y2: 0,
              openings: [
                { id: "door_single", offset_cm: 20, params: { width_cm: 90 } },
                { id: "window_fixed", offset_cm: 80, params: { width_cm: 80 } },
              ],
            },
          ],
          symbols: [],
        }),
      /overlap/,
    );
  });
});
