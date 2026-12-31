import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { composeSvg } from "../dist/compose.js";
import { renderSymbol, SymbolRegistry } from "../dist/registry.js";

const registry = new SymbolRegistry();
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const studio = composeSvg(registry, {
  title: "Studio apartment — schematic plan",
  width_cm: 1060,
  height_cm: 830,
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
  room_labels: [
    { name: "Bedroom", x: 375, y: 250, area_m2: 11.4 },
    { name: "Living / Dining", x: 545, y: 605, area_m2: 24.8 },
    { name: "Study", x: 835, y: 100, area_m2: 5.7 },
    { name: "Kitchen", x: 815, y: 565, area_m2: 7.2 },
    { name: "Bath", x: 225, y: 470, area_m2: 6.3 },
  ],
  dimensions: [
    { x1: 70, y1: 70, x2: 970, y2: 70, offset_cm: 26 },
    { x1: 970, y1: 70, x2: 970, y2: 730, offset_cm: 30 },
    { x1: 280, y1: 730, x2: 70, y2: 730, offset_cm: 24 },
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

// Accessible bathroom example showcasing walls[].openings, dimensions, room_labels, and 150 cm turning circle.
const accessibleBath = composeSvg(registry, {
  title: "Accessible bathroom — 150 cm turning clearance",
  grid_cm: 50,
  include_scale_bar: true,
  include_north_arrow: false,
  padding_cm: 45,
  walls: [
    {
      x1: 60,
      y1: 60,
      x2: 340,
      y2: 60,
      thickness_cm: 15,
      openings: [{ id: "window_fixed", offset_cm: 95, params: { width_cm: 90 } }],
    },
    { x1: 340, y1: 60, x2: 340, y2: 310, thickness_cm: 15 },
    {
      x1: 340,
      y1: 310,
      x2: 60,
      y2: 310,
      thickness_cm: 15,
      openings: [
        {
          id: "door_single",
          offset_cm: 155,
          mirror_y: true,
          params: { width_cm: 95, swing: "right" },
          label: "95 cm outward",
        },
      ],
    },
    { x1: 60, y1: 310, x2: 60, y2: 60, thickness_cm: 15 },
  ],
  symbols: [
    { id: "toilet_accessible", x: 145, y: 125 },
    { id: "shower_walkin", x: 280, y: 140, params: { width_cm: 100, depth_cm: 135 } },
    { id: "grab_bar", x: 325, y: 140, rotation_deg: 90, params: { length_cm: 70 } },
    { id: "sink_single", x: 270, y: 275, rotation_deg: 180 },
  ],
  room_labels: [{ name: "Accessible Bath", x: 150, y: 252, area_m2: 7.0 }],
  dimensions: [
    { x1: 60, y1: 60, x2: 340, y2: 60, offset_cm: 26 },
    { x1: 340, y1: 60, x2: 340, y2: 310, offset_cm: 28 },
  ],
});

writeFileSync(join(root, "examples", "accessible-bath.svg"), accessibleBath.svg);

// Side-by-side comparison: typical raw LLM hand-coded SVG vs real-scale compose_svg output.
const mcpBedroom = composeSvg(registry, {
  grid_cm: 50,
  include_scale_bar: true,
  include_north_arrow: false,
  padding_cm: 48,
  walls: [
    {
      x1: 60,
      y1: 60,
      x2: 460,
      y2: 60,
      thickness_cm: 15,
      openings: [{ id: "window_sliding", offset_cm: 125, params: { width_cm: 150 } }],
    },
    { x1: 460, y1: 60, x2: 460, y2: 380, thickness_cm: 15 },
    {
      x1: 460,
      y1: 380,
      x2: 60,
      y2: 380,
      thickness_cm: 15,
      openings: [{ id: "door_single", offset_cm: 285, params: { width_cm: 90, swing: "right" } }],
    },
    { x1: 60, y1: 380, x2: 60, y2: 60, thickness_cm: 15 },
  ],
  symbols: [
    { id: "bed_queen", x: 260, y: 185 },
    { id: "bedside_table", x: 150, y: 115 },
    { id: "bedside_table", x: 370, y: 115 },
    { id: "wardrobe", x: 350, y: 342, params: { width_cm: 180, depth_cm: 55, doors: 3 } },
  ],
  room_labels: [{ name: "Bedroom", x: 122, y: 245, area_m2: 12.8 }],
  dimensions: [
    { x1: 60, y1: 60, x2: 460, y2: 60, offset_cm: 24 },
    { x1: 460, y1: 60, x2: 460, y2: 380, offset_cm: 26 },
  ],
});

const mcpInnerMatch = mcpBedroom.svg.match(/<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/);
const mcpVb = mcpInnerMatch ? mcpInnerMatch[1] : `0 0 ${mcpBedroom.width_cm} ${mcpBedroom.height_cm}`;
const mcpInner = mcpInnerMatch ? mcpInnerMatch[2].replace(/<title>[\s\S]*?<\/title>/, "") : "";

const beforeAfter = [
  `<?xml version="1.0" encoding="UTF-8"?>`,
  `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="540" viewBox="0 0 1120 540" fill="none">`,
  `<title>Comparison: Raw LLM hand-coded SVG vs arch-symbols-mcp real-scale compose_svg</title>`,
  `<rect x="0" y="0" width="1120" height="540" fill="#ffffff" />`,
  `<text x="28" y="34" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="18" font-weight="bold" fill="#111111">Same prompt: "4.0 m × 3.2 m bedroom with queen bed, wardrobe, 90 cm door, 150 cm sliding window"</text>`,
  // Left panel: Raw LLM SVG
  `<rect x="28" y="54" width="516" height="458" rx="8" fill="#fafafa" stroke="#d4d4d8" stroke-width="1.2" />`,
  `<rect x="44" y="68" width="218" height="24" rx="4" fill="#fee2e2" />`,
  `<text x="54" y="84" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="12" font-weight="600" fill="#991b1b">Without MCP (raw LLM SVG)</text>`,
  `<g transform="translate(88 122)">`,
  `<rect x="0" y="0" width="380" height="270" fill="#ffffff" stroke="#333333" stroke-width="4" />`,
  // Typical raw-LLM errors: solid wall unbroken behind window, wrong door swing, out-of-scale bed/wardrobe
  `<rect x="115" y="-4" width="130" height="8" fill="#93c5fd" stroke="#2563eb" stroke-width="1" />`,
  `<text x="180" y="-12" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif" font-size="10" text-anchor="middle" fill="#991b1b">wall not split / arbitrary px</text>`,
  `<rect x="100" y="25" width="175" height="115" fill="#e5e7eb" stroke="#52525b" stroke-width="1.5" />`,
  `<rect x="112" y="35" width="45" height="22" fill="#ffffff" stroke="#52525b" stroke-width="1" />`,
  `<rect x="218" y="35" width="45" height="22" fill="#ffffff" stroke="#52525b" stroke-width="1" />`,
  `<text x="188" y="96" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif" font-size="12" text-anchor="middle" fill="#52525b">Bed (squashed)</text>`,
  `<rect x="235" y="218" width="125" height="42" fill="#e5e7eb" stroke="#52525b" stroke-width="1.5" />`,
  `<text x="298" y="243" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif" font-size="11" text-anchor="middle" fill="#52525b">Wardrobe</text>`,
  `<line x1="32" y1="270" x2="96" y2="270" stroke="#ffffff" stroke-width="6" />`,
  `<line x1="32" y1="270" x2="88" y2="225" stroke="#52525b" stroke-width="2" />`,
  `<path d="M 96 270 Q 94 235 88 225" fill="none" stroke="#9ca3af" stroke-width="1" stroke-dasharray="3 3" />`,
  `<text x="64" y="294" font-family="IBM Plex Sans, Helvetica, Arial, sans-serif" font-size="10" text-anchor="middle" fill="#991b1b">fake curve, wrong width</text>`,
  `</g>`,
  `<text x="48" y="458" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11.5" fill="#52525b">• Arbitrary pixel sizes — furniture and door widths drift</text>`,
  `<text x="48" y="478" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11.5" fill="#52525b">• Flat lineweights, missing jambs, no ISO conventions or scale bar</text>`,
  `<text x="48" y="498" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11.5" fill="#52525b">• Hand-written coordinates break as soon as a room gets complex</text>`,
  // Right panel: With arch-symbols-mcp
  `<rect x="572" y="54" width="520" height="458" rx="8" fill="#ffffff" stroke="#18181b" stroke-width="1.4" />`,
  `<rect x="588" y="68" width="270" height="24" rx="4" fill="#dcfce7" />`,
  `<text x="598" y="84" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="12" font-weight="600" fill="#166534">With arch-symbols-mcp (compose_svg)</text>`,
  `<svg x="592" y="98" width="480" height="346" viewBox="${mcpVb}" preserveAspectRatio="xMidYMid meet">${mcpInner}</svg>`,
  `<text x="592" y="458" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11.5" fill="#18181b">• Real scale (1 SVG unit = 1 cm) &amp; Neufert default sizes (160×200 bed)</text>`,
  `<text x="592" y="478" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11.5" fill="#18181b">• Auto-split wall openings, ISO 7519 lineweights, dimensions &amp; scale bar</text>`,
  `<text x="592" y="498" font-family="IBM Plex Sans, Noto Sans, Helvetica, Arial, sans-serif" font-size="11.5" fill="#18181b">• ${registry.filter("builtin").length} parametric symbols across plan, elevation, section &amp; axonometric</text>`,
  `</svg>`,
].join("");

writeFileSync(join(root, "examples", "before-after.svg"), beforeAfter);
console.error(`Wrote studio-plan.svg, catalog-preview.svg, accessible-bath.svg, and before-after.svg`);
