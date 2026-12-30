import { num, str } from "../params.js";
import { LW, STROKE_SECONDARY, bboxFromSize, circle, hatchRect, line, polar, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";

const BED_PRESETS: Record<string, { width: number; depth: number }> = {
  single: { width: 90, depth: 200 },
  twin: { width: 100, depth: 200 },
  double: { width: 140, depth: 200 },
  queen: { width: 160, depth: 200 },
  king: { width: 180, depth: 200 },
};

export const furnitureSymbols = [
  defineSymbol({
    id: "bed",
    name: "Bed",
    aliases: ["single bed", "queen bed", "king bed", "床", "單人床", "单人床", "雙人床", "双人床"],
    description: "Plan-view bed with mattress, pillows, and optional size preset.",
    view: "plan",
    category: "furniture",
    default_params: { preset: "queen", width_cm: 160, depth_cm: 200 },
    param_schema: {
      preset: {
        type: "enum",
        description: "Size preset. Use custom to honour width_cm and depth_cm.",
        default: "queen",
        values: ["single", "twin", "double", "queen", "king", "custom"],
      },
      width_cm: { type: "number", description: "Mattress width in centimetres.", default: 160, min: 70, max: 220 },
      depth_cm: { type: "number", description: "Mattress length in centimetres.", default: 200, min: 160, max: 230 },
    },
    orientation_notes: "Insertion at bed centre. Headboard faces −Y.",
    draw: (params) => {
      const preset = str(params, "preset");
      const size = preset === "custom" ? { width: num(params, "width_cm"), depth: num(params, "depth_cm") } : BED_PRESETS[preset];
      const w = size.width;
      const d = size.depth;
      const pillowW = Math.min(50, w * 0.38);
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.75, rx: 3 }),
        rect(-w / 2, -d / 2, w, 8, { sw: 1.5, fill: "#f4f4f4" }),
        rect(-w / 2 + 8, -d / 2 + 14, pillowW, 28, { sw: 1.15, rx: 3 }),
        w > 110 ? rect(w / 2 - 8 - pillowW, -d / 2 + 14, pillowW, 28, { sw: 1.15, rx: 3 }) : "",
        line(-w / 2 + 6, -d / 2 + 50, w / 2 - 6, -d / 2 + 50, { stroke: STROKE_SECONDARY, width: 1 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "sofa",
    name: "Sofa",
    aliases: ["couch", "settee", "沙發", "沙发", "梳化"],
    description: "Plan-view sofa with seat cushions scaled by seat count.",
    view: "plan",
    category: "furniture",
    default_params: { seats: 3, depth_cm: 90 },
    param_schema: {
      seats: { type: "integer", description: "Number of seats.", default: 3, min: 1, max: 5 },
      depth_cm: { type: "number", description: "Sofa depth in centimetres.", default: 90, min: 70, max: 120 },
    },
    orientation_notes: "Insertion at sofa centre. Backrest faces −Y; sit toward +Y.",
    draw: (params) => {
      const seats = num(params, "seats");
      const d = num(params, "depth_cm");
      const w = 20 + seats * 55;
      const parts = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.75, rx: 4 }),
        rect(-w / 2, -d / 2, w, 16, { sw: 1.25, fill: "#f4f4f4" }),
        rect(-w / 2, -d / 2, 12, d, { sw: 1.25 }),
        rect(w / 2 - 12, -d / 2, 12, d, { sw: 1.25 }),
      ];
      const seatW = (w - 28) / seats;
      for (let i = 0; i < seats; i += 1) {
        parts.push(rect(-w / 2 + 14 + i * seatW, -d / 2 + 20, seatW - 4, d - 28, { sw: 1.1, rx: 2 }));
      }
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "dining_table",
    name: "Dining table",
    aliases: ["table", "dining set", "餐桌", "飯桌", "饭桌", "餐枱"],
    description: "Plan-view dining table with chairs for a given seat count and shape.",
    view: "plan",
    category: "furniture",
    default_params: { seats: 4, shape: "rect", width_cm: 140, depth_cm: 80 },
    param_schema: {
      seats: { type: "integer", description: "Chair count.", default: 4, min: 2, max: 10 },
      shape: { type: "enum", description: "Table shape.", default: "rect", values: ["rect", "round"] },
      width_cm: { type: "number", description: "Table width or diameter.", default: 140, min: 60, max: 280 },
      depth_cm: { type: "number", description: "Table depth for rectangular tops.", default: 80, min: 60, max: 140 },
    },
    orientation_notes: "Insertion at table centre. Long axis along X for rectangular tables.",
    draw: (params) => {
      const seats = num(params, "seats");
      const shape = str(params, "shape");
      const w = num(params, "width_cm");
      const d = shape === "round" ? w : num(params, "depth_cm");
      const chair = 40;
      const gap = 8;
      const parts: string[] = [];
      if (shape === "round") {
        parts.push(circle(0, 0, w / 2, { sw: 1.75 }));
        for (let i = 0; i < seats; i += 1) {
          const a = (360 / seats) * i - 90;
          const p = polar(0, 0, w / 2 + gap + chair / 2, a);
          parts.push(rect(p.x - chair / 2, p.y - chair / 2, chair, chair, { sw: 1.15, rx: 3 }));
        }
        const extent = w / 2 + gap + chair + 2;
        return {
          inner: parts.join(""),
          bbox: bboxFromSize(-extent, -extent, extent * 2, extent * 2),
          dimensions_cm: { width: extent * 2, depth: extent * 2 },
        };
      }
      parts.push(rect(-w / 2, -d / 2, w, d, { sw: 1.75, rx: 2 }));
      const longSeats = Math.ceil(seats / 2);
      const shortSeats = seats - longSeats;
      for (let i = 0; i < longSeats; i += 1) {
        const x = -w / 2 + ((i + 0.5) * w) / longSeats;
        parts.push(rect(x - chair / 2, -d / 2 - gap - chair, chair, chair, { sw: 1.15, rx: 3 }));
      }
      for (let i = 0; i < shortSeats; i += 1) {
        const x = -w / 2 + ((i + 0.5) * w) / Math.max(shortSeats, 1);
        parts.push(rect(x - chair / 2, d / 2 + gap, chair, chair, { sw: 1.15, rx: 3 }));
      }
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - gap - chair - 2, w + 4, d + 2 * (gap + chair) + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "desk",
    name: "Desk",
    aliases: ["work desk", "writing table", "書桌", "书桌", "辦公桌", "办公桌"],
    description: "Plan-view desk with optional drawer pedestal.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 140, depth_cm: 70, drawers: true },
    param_schema: {
      width_cm: { type: "number", description: "Desk width in centimetres.", default: 140, min: 80, max: 220 },
      depth_cm: { type: "number", description: "Desk depth in centimetres.", default: 70, min: 50, max: 100 },
      drawers: { type: "boolean", description: "Draw a right-hand drawer pedestal.", default: true },
    },
    orientation_notes: "Insertion at desk centre. User sits toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const drawers = Boolean(params.drawers);
      const parts = [rect(-w / 2, -d / 2, w, d, { sw: 1.75 })];
      if (drawers) {
        parts.push(rect(w / 2 - 42, -d / 2, 42, d, { sw: 1.2 }));
        parts.push(line(w / 2 - 42, -d / 6, w / 2, -d / 6, { width: 1 }));
        parts.push(line(w / 2 - 42, d / 6, w / 2, d / 6, { width: 1 }));
      }
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "armchair",
    name: "Armchair",
    aliases: ["lounge chair", "easy chair", "扶手椅", "單椅", "单椅", "休閒椅", "休闲椅"],
    description: "Plan-view armchair with arms and seat cushion.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 80, depth_cm: 80 },
    param_schema: {
      width_cm: { type: "number", description: "Chair width in centimetres.", default: 80, min: 60, max: 110 },
      depth_cm: { type: "number", description: "Chair depth in centimetres.", default: 80, min: 60, max: 110 },
    },
    orientation_notes: "Insertion at chair centre. Backrest faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.75, rx: 5 }),
        rect(-w / 2, -d / 2, w, 14, { sw: 1.2, fill: "#f4f4f4" }),
        rect(-w / 2, -d / 2, 12, d, { sw: 1.2 }),
        rect(w / 2 - 12, -d / 2, 12, d, { sw: 1.2 }),
        rect(-w / 2 + 16, -d / 2 + 18, w - 32, d - 26, { sw: 1.1, rx: 3 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "wardrobe",
    name: "Wardrobe",
    aliases: ["closet", "armoire", "衣櫃", "衣柜", "衣櫥", "衣橱"],
    description: "Plan-view wardrobe with door swing ticks.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 120, depth_cm: 60, doors: 2 },
    param_schema: {
      width_cm: { type: "number", description: "Wardrobe width in centimetres.", default: 120, min: 60, max: 300 },
      depth_cm: { type: "number", description: "Wardrobe depth in centimetres.", default: 60, min: 45, max: 80 },
      doors: { type: "integer", description: "Door leaf count.", default: 2, min: 1, max: 4 },
    },
    orientation_notes: "Insertion at wardrobe centre. Doors open toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const doors = num(params, "doors");
      const parts = [rect(-w / 2, -d / 2, w, d, { sw: 1.75 })];
      const leaf = w / doors;
      for (let i = 0; i < doors; i += 1) {
        const x0 = -w / 2 + i * leaf;
        parts.push(line(x0, d / 2, x0, d / 2 + 10, { stroke: STROKE_SECONDARY, width: 1, dash: "3 2" }));
        parts.push(line(x0, d / 2, x0 + leaf, d / 2, { width: 1.25 }));
      }
      parts.push(text(0, 0, "WR", { size: 10 }));
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 16),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "fireplace",
    name: "Fireplace",
    aliases: ["fireplace", "hearth", "壁爐", "壁炉"],
    description: "Plan-view fireplace with chimney breast, firebox, and hearth.",
    view: "plan",
    category: "furniture",
    default_params: { width_cm: 120, depth_cm: 50 },
    param_schema: {
      width_cm: { type: "number", description: "Fireplace width in centimetres.", default: 120, min: 80, max: 220 },
      depth_cm: { type: "number", description: "Overall depth including hearth in centimetres.", default: 50, min: 40, max: 80 },
    },
    orientation_notes: "Insertion at fireplace centre. Opening and hearth face +Y; chimney breast faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const hearth = Math.min(16, d * 0.32);
      const breast = d - hearth;
      const fireW = w * 0.52;
      const fireD = breast * 0.55;
      const fireX = -fireW / 2;
      const fireY = -d / 2 + (breast - fireD) / 2;
      const inner = [
        rect(-w / 2, -d / 2, w, breast, { sw: LW.medium }),
        rect(-w / 2 - 4, -d / 2 + breast, w + 8, hearth, { sw: LW.medium }),
        rect(fireX, fireY, fireW, fireD, { sw: LW.thin }),
        hatchRect(fireX, fireY, fireW, fireD, 5),
        line(-w / 2, -d / 2 + breast, w / 2, -d / 2 + breast, { width: LW.thin }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 6, -d / 2 - 2, w + 12, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
];
