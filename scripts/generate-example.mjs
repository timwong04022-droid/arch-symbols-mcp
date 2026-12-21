import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { composeSvg } from "../dist/compose.js";
import { SymbolRegistry } from "../dist/registry.js";

const registry = new SymbolRegistry();

const result = composeSvg(registry, {
  title: "Studio apartment — schematic plan",
  width_cm: 760,
  height_cm: 600,
  grid_cm: 50,
  include_scale_bar: true,
  include_north_arrow: true,
  walls: [
    { x1: 50, y1: 50, x2: 70, y2: 50, thickness_cm: 15 },
    { x1: 160, y1: 50, x2: 280, y2: 50, thickness_cm: 15 },
    { x1: 440, y1: 50, x2: 710, y2: 50, thickness_cm: 15 },
    { x1: 710, y1: 50, x2: 710, y2: 270, thickness_cm: 15 },
    { x1: 710, y1: 360, x2: 710, y2: 530, thickness_cm: 15 },
    { x1: 710, y1: 530, x2: 50, y2: 530, thickness_cm: 15 },
    { x1: 50, y1: 530, x2: 50, y2: 50, thickness_cm: 15 },
    { x1: 50, y1: 320, x2: 250, y2: 320, thickness_cm: 12 },
    { x1: 250, y1: 320, x2: 250, y2: 360, thickness_cm: 12 },
    { x1: 250, y1: 440, x2: 250, y2: 530, thickness_cm: 12 },
    { x1: 520, y1: 50, x2: 520, y2: 230, thickness_cm: 12 },
    { x1: 520, y1: 230, x2: 710, y2: 230, thickness_cm: 12 },
  ],
  symbols: [
    { id: "door_single", x: 70, y: 50, params: { width_cm: 90, swing: "left" }, label: "Entry" },
    { id: "window_sliding", x: 280, y: 50, params: { width_cm: 160 } },
    { id: "window_casement", x: 710, y: 270, rotation_deg: 90, params: { width_cm: 90 } },
    { id: "bed", x: 175, y: 175, params: { preset: "queen" } },
    { id: "wardrobe", x: 175, y: 275, params: { width_cm: 140, depth_cm: 55, doors: 2 } },
    { id: "sofa", x: 400, y: 145, params: { seats: 2 } },
    { id: "dining_table", x: 400, y: 310, params: { seats: 4, shape: "rect", width_cm: 120, depth_cm: 75 } },
    { id: "desk", x: 615, y: 120, params: { width_cm: 110, depth_cm: 60 } },
    { id: "armchair", x: 615, y: 178 },
    { id: "kitchen_sink", x: 575, y: 490, params: { bowls: 1 } },
    { id: "cooktop", x: 650, y: 490 },
    { id: "toilet", x: 100, y: 470 },
    { id: "sink_single", x: 185, y: 485 },
    { id: "shower", x: 100, y: 380, params: { width_cm: 80, depth_cm: 80 } },
    { id: "door_pocket", x: 250, y: 360, rotation_deg: 90, params: { width_cm: 80 } },
    { id: "tag_bubble", x: 175, y: 95, params: { label: "01", radius_cm: 12 } },
    { id: "tag_bubble", x: 400, y: 95, params: { label: "02", radius_cm: 12 } },
    { id: "column_rect", x: 520, y: 320, params: { width_cm: 30, depth_cm: 30 } },
  ],
});

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "examples", "studio-plan.svg");
writeFileSync(out, result.svg);
console.error(`Wrote ${out} (${result.width_cm} × ${result.height_cm} cm)`);
