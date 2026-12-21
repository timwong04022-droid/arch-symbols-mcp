import { num } from "../params.js";
import { LW, STROKE_SECONDARY, bboxFromSize, circle, line, polar, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim, planBoxSymbol } from "./helpers.js";

export const extraSiteSymbols = [
  tree("tree_conifer_plan", "Conifer tree (plan)", ["conifer", "針葉樹", "针叶树", "松樹"], 220, "conifer"),
  tree("tree_palm_plan", "Palm tree (plan)", ["palm", "棕櫚", "棕榈"], 280, "palm"),
  tree("shrub_plan", "Shrub (plan)", ["shrub", "灌木", "灌叢"], 80, "shrub"),
  planBoxSymbol({ id: "planter_box", name: "Planter box", aliases: ["planter", "花槽", "花台"], description: "Plan-view planter box.", category: "site", width: 80, depth: 40, extra: (w, d) => circle(0, 0, Math.min(w, d) * 0.28) }),
  defineSymbol({
    id: "bike_rack",
    name: "Bike rack",
    aliases: ["bicycle rack", "自行車架", "自行车架"],
    description: "Plan-view bike rack.",
    view: "plan",
    category: "site",
    default_params: { length_cm: 180, spaces: 4 },
    param_schema: { length_cm: dim(180, 80, 400, "Rack length."), spaces: { type: "integer", description: "Bike spaces.", default: 4, min: 2, max: 10 } },
    orientation_notes: "Insertion at rack centre. Rack runs along X.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const spaces = num(params, "spaces");
      const parts = [line(-l / 2, 0, l / 2, 0, { width: LW.cut })];
      for (let i = 0; i < spaces; i += 1) {
        const x = -l / 2 + ((i + 0.5) * l) / spaces;
        parts.push(line(x, -18, x, 18));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-l / 2 - 2, -20, l + 4, 40), dimensions_cm: { width: l, depth: 36 } };
    },
  }),
  vehicle("car_suv", "SUV (plan)", ["SUV", "休旅車", "越野车"], 480, 190),
  vehicle("car_van", "Van (plan)", ["van", "廂型車", "面包车"], 520, 200),
  defineSymbol({
    id: "parking_accessible",
    name: "Accessible parking bay",
    aliases: ["accessible parking", "無障礙停車位", "无障碍停车位"],
    description: "Plan-view accessible parking bay with aisle.",
    view: "plan",
    category: "site",
    default_params: { width_cm: 360, depth_cm: 500 },
    param_schema: { width_cm: dim(360, 300, 450, "Bay width including aisle."), depth_cm: dim(500, 450, 600, "Bay depth.") },
    orientation_notes: "Insertion at bay centre. Vehicle faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return {
        inner: [rect(-w / 2, -d / 2, w, d, { stroke: STROKE_SECONDARY, sw: LW.thin, dash: "8 4" }), rect(-90, -140, 180, 280), text(0, 0, "ISA", { size: 14 }), rect(90, -d / 2, 80, d, { stroke: STROKE_SECONDARY, sw: LW.thin, dash: "4 3" })].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 90, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
  defineSymbol({
    id: "motorcycle_plan",
    name: "Motorcycle (plan)",
    aliases: ["motorbike", "摩托車", "摩托车", "機車"],
    description: "Plan-view motorcycle.",
    view: "plan",
    category: "site",
    default_params: { length_cm: 210, width_cm: 80 },
    param_schema: { length_cm: dim(210, 160, 260, "Length."), width_cm: dim(80, 60, 100, "Width.") },
    orientation_notes: "Insertion at centre. Front faces −Y.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const w = num(params, "width_cm");
      return {
        inner: [circle(0, -l / 2 + 18, 16), circle(0, l / 2 - 18, 16), rect(-10, -l / 2 + 30, 20, l - 60), line(-w / 2, -20, w / 2, -20)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -l / 2 - 2, w + 4, l + 4),
        dimensions_cm: { width: w, depth: l },
      };
    },
  }),
  planBoxSymbol({ id: "bench_outdoor", name: "Outdoor bench", aliases: ["park bench", "戶外長椅", "户外长椅"], description: "Plan-view outdoor bench.", category: "site", width: 150, depth: 45 }),
  planBoxSymbol({
    id: "table_outdoor",
    name: "Outdoor table",
    aliases: ["picnic table", "戶外桌", "户外桌"],
    description: "Plan-view outdoor table with benches.",
    category: "site",
    width: 150,
    depth: 140,
    extra: (w) => [rect(-w / 2, -30, w, 60), rect(-w / 2, -60, w, 20), rect(-w / 2, 40, w, 20)].join(""),
  }),
];

function tree(id: string, name: string, aliases: string[], canopy: number, kind: "conifer" | "palm" | "shrub") {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Plan-view ${name.toLowerCase()}.`,
    view: "plan",
    category: "site",
    default_params: { canopy_cm: canopy },
    param_schema: { canopy_cm: dim(canopy, 40, 800, "Canopy diameter.") },
    orientation_notes: "Insertion at trunk centre.",
    draw: (params) => {
      const c = num(params, "canopy_cm");
      const r = c / 2;
      const parts = [circle(0, 0, r, { sw: LW.medium }), circle(0, 0, Math.max(6, r * 0.08), { fill: "#f4f4f4" })];
      if (kind === "conifer") {
        for (let i = 0; i < 8; i += 1) {
          const p = polar(0, 0, r, i * 45);
          parts.push(line(0, 0, p.x, p.y, { stroke: STROKE_SECONDARY, width: LW.thin }));
        }
      } else if (kind === "palm") {
        for (let i = 0; i < 7; i += 1) {
          const p = polar(0, 0, r, i * (360 / 7));
          parts.push(line(0, 0, p.x, p.y));
        }
      } else {
        parts.push(circle(r * 0.25, -r * 0.1, r * 0.45, { stroke: STROKE_SECONDARY, sw: LW.thin }));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-r - 2, -r - 2, c + 4, c + 4), dimensions_cm: { width: c, depth: c } };
    },
  });
}

function vehicle(id: string, name: string, aliases: string[], length: number, width: number) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Plan-view ${name.toLowerCase()}.`,
    view: "plan",
    category: "site",
    default_params: { length_cm: length, width_cm: width },
    param_schema: { length_cm: dim(length, 300, 700, "Length."), width_cm: dim(width, 150, 250, "Width.") },
    orientation_notes: "Insertion at vehicle centre. Front faces −Y.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const w = num(params, "width_cm");
      return {
        inner: [rect(-w / 2, -l / 2, w, l, { rx: 16 }), rect(-w / 2 + 12, -l / 2 + 40, w - 24, 60)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -l / 2 - 2, w + 4, l + 4),
        dimensions_cm: { width: w, depth: l },
      };
    },
  });
}
