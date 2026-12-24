import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { composeSvg } from "../dist/compose.js";
import { renderSymbol, SymbolRegistry } from "../dist/registry.js";

const registry = new SymbolRegistry();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const studio = composeSvg(registry, {
  title: "Studio apartment — schematic plan",
  width_cm: 1040,
  height_cm: 820,
  grid_cm: 50,
  include_scale_bar: true,
  include_north_arrow: false,
  walls: [
    { x1: 70, y1: 70, x2: 430, y2: 70, thickness_cm: 15 },
    { x1: 610, y1: 70, x2: 970, y2: 70, thickness_cm: 15 },
    { x1: 970, y1: 70, x2: 970, y2: 400, thickness_cm: 15 },
    { x1: 970, y1: 490, x2: 970, y2: 730, thickness_cm: 15 },
    { x1: 70, y1: 730, x2: 340, y2: 730, thickness_cm: 15 },
    { x1: 430, y1: 730, x2: 970, y2: 730, thickness_cm: 15 },
    { x1: 70, y1: 730, x2: 70, y2: 70, thickness_cm: 15 },
    { x1: 70, y1: 430, x2: 280, y2: 430, thickness_cm: 12 },
    { x1: 280, y1: 430, x2: 280, y2: 490, thickness_cm: 12 },
    { x1: 280, y1: 570, x2: 280, y2: 730, thickness_cm: 12 },
    { x1: 700, y1: 70, x2: 700, y2: 280, thickness_cm: 12 },
    { x1: 700, y1: 280, x2: 720, y2: 280, thickness_cm: 12 },
    { x1: 800, y1: 280, x2: 970, y2: 280, thickness_cm: 12 },
  ],
  symbols: [
    { id: "door_single", x: 340, y: 730, mirror_y: true, params: { width_cm: 90, swing: "right" }, label: "Entry" },
    { id: "window_sliding", x: 430, y: 70, params: { width_cm: 180 } },
    { id: "window_casement", x: 970, y: 400, rotation_deg: 90, params: { width_cm: 90 } },
    { id: "bed_queen", x: 250, y: 230 },
    { id: "bedside_table", x: 145, y: 150 },
    { id: "wardrobe", x: 250, y: 385, params: { width_cm: 160, depth_cm: 55, doors: 2 } },
    { id: "sofa_2", x: 520, y: 200 },
    { id: "coffee_table_rect", x: 520, y: 310 },
    { id: "dining_table", x: 520, y: 470, params: { seats: 4, shape: "rect", width_cm: 120, depth_cm: 75 } },
    { id: "desk", x: 830, y: 160, params: { width_cm: 140, depth_cm: 70 } },
    { id: "office_chair", x: 830, y: 240 },
    { id: "door_single", x: 720, y: 280, params: { width_cm: 80, swing: "left", wall_thickness_cm: 12 } },
    { id: "kitchen_sink", x: 760, y: 680 },
    { id: "cooktop", x: 850, y: 680 },
    { id: "fridge", x: 920, y: 620 },
    { id: "shower", x: 130, y: 510, params: { width_cm: 90, depth_cm: 90 } },
    { id: "toilet", x: 125, y: 640 },
    { id: "sink_single", x: 225, y: 615 },
    { id: "door_pocket", x: 280, y: 570, rotation_deg: 270, params: { width_cm: 80, wall_thickness_cm: 12 } },
    { id: "tag_bubble", x: 250, y: 115, params: { label: "01", radius_cm: 12 } },
    { id: "tag_bubble", x: 520, y: 120, params: { label: "02", radius_cm: 12 } },
    { id: "north_arrow", x: 900, y: 340, params: { size_cm: 32 } },
  ],
});

writeFileSync(join(root, "examples", "studio-plan.svg"), studio.svg);

const catalogItems = [
  { id: "door_single", view: "PLAN" },
  { id: "window_casement", view: "PLAN" },
  { id: "stair_straight", view: "PLAN" },
  { id: "toilet_accessible", view: "PLAN" },
  { id: "kitchen_island", view: "PLAN" },
  { id: "sofa_l", view: "PLAN" },
  { id: "bed_queen", view: "PLAN" },
  { id: "car_plan", view: "PLAN" },
  { id: "figure_standing", view: "ELEV" },
  { id: "door_single_elev", view: "ELEV" },
  { id: "window_fixed_elev", view: "ELEV" },
  { id: "tree_elevation", view: "ELEV" },
  { id: "car_elevation", view: "ELEV" },
  { id: "sofa_elev", view: "ELEV" },
  { id: "stair_section", view: "SECT" },
  { id: "wall_section", view: "SECT" },
  { id: "roof_truss_section", view: "SECT" },
  { id: "counter_section", view: "SECT" },
  { id: "bed_queen_iso", view: "AXON" },
  { id: "sofa_iso", view: "AXON" },
  { id: "stair_iso", view: "AXON" },
  { id: "car_iso", view: "AXON" },
  { id: "figure_iso", view: "AXON" },
  { id: "north_iso", view: "AXON" },
];

const cols = 6;
const cellW = 220;
const cellH = 200;
const rows = Math.ceil(catalogItems.length / cols);
const catalogW = cols * cellW + 40;
const catalogH = rows * cellH + 70;
const cells = [
  `<text x="20" y="28" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="18" font-weight="bold" fill="#111111">arch-symbols-mcp catalog preview</text>`,
];

catalogItems.forEach((item, index) => {
  const col = index % cols;
  const row = Math.floor(index / cols);
  const x = 20 + col * cellW;
  const y = 50 + row * cellH;
  const { rendered, symbol } = renderSymbol(registry, item.id);
  const bw = Math.max(1, rendered.bbox.maxX - rendered.bbox.minX);
  const bh = Math.max(1, rendered.bbox.maxY - rendered.bbox.minY);
  const scale = Math.min(150 / bw, 130 / bh, 1);
  const cx = x + cellW / 2;
  const cy = y + 80;
  cells.push(`<rect x="${x}" y="${y}" width="${cellW - 12}" height="${cellH - 16}" fill="none" stroke="#888888" stroke-width="0.6"/>`);
  cells.push(
    `<g transform="translate(${cx} ${cy}) scale(${scale}) translate(${-(rendered.bbox.minX + rendered.bbox.maxX) / 2} ${-(rendered.bbox.minY + rendered.bbox.maxY) / 2})">${rendered.inner}</g>`,
  );
  cells.push(
    `<text x="${cx}" y="${y + cellH - 36}" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11" text-anchor="middle" fill="#1a1a1a">${symbol.id}</text>`,
  );
  cells.push(
    `<text x="${cx}" y="${y + cellH - 22}" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="9" text-anchor="middle" fill="#666666">${item.view}</text>`,
  );
});

const catalog = [
  `<?xml version="1.0" encoding="UTF-8"?>`,
  `<svg xmlns="http://www.w3.org/2000/svg" width="${catalogW}" height="${catalogH}" viewBox="0 0 ${catalogW} ${catalogH}" fill="none" data-units="cm">`,
  `<title>Catalog preview across plan, elevation, section, and axonometric views</title>`,
  cells.join(""),
  `</svg>`,
].join("");

writeFileSync(join(root, "examples", "catalog-preview.svg"), catalog);
console.error(`Wrote studio-plan.svg and catalog-preview.svg`);
