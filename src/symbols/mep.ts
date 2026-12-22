import { num } from "../params.js";
import { LW, STROKE_CUT, STROKE_SECONDARY, bboxFromSize, circle, line, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim } from "./helpers.js";

export const mepSymbols = [
  defineSymbol({
    id: "column_l",
    name: "L-shaped column",
    aliases: ["L column", "L形柱", "角形柱"],
    description: "Plan-view L-shaped structural column.",
    view: "plan",
    category: "structure",
    default_params: { width_cm: 50, depth_cm: 50, thickness_cm: 20 },
    param_schema: { width_cm: dim(50, 30, 100, "Overall width."), depth_cm: dim(50, 30, 100, "Overall depth."), thickness_cm: dim(20, 12, 40, "Leg thickness.") },
    orientation_notes: "Insertion at bounding-box centre.",
    draw: (params) => columnPoly(num(params, "width_cm"), num(params, "depth_cm"), num(params, "thickness_cm"), "L"),
  }),
  defineSymbol({
    id: "column_t",
    name: "T-shaped column",
    aliases: ["T column", "T形柱"],
    description: "Plan-view T-shaped structural column.",
    view: "plan",
    category: "structure",
    default_params: { width_cm: 50, depth_cm: 50, thickness_cm: 18 },
    param_schema: { width_cm: dim(50, 30, 100, "Flange width."), depth_cm: dim(50, 30, 100, "Overall depth."), thickness_cm: dim(18, 12, 36, "Web thickness.") },
    orientation_notes: "Insertion at bounding-box centre.",
    draw: (params) => columnPoly(num(params, "width_cm"), num(params, "depth_cm"), num(params, "thickness_cm"), "T"),
  }),
  defineSymbol({
    id: "column_i",
    name: "I-beam column",
    aliases: ["I column", "H column", "工字柱", "H型鋼柱"],
    description: "Plan-view I/H structural column.",
    view: "plan",
    category: "structure",
    default_params: { width_cm: 40, depth_cm: 40, thickness_cm: 12 },
    param_schema: { width_cm: dim(40, 20, 80, "Flange width."), depth_cm: dim(40, 20, 80, "Overall depth."), thickness_cm: dim(12, 8, 24, "Web/flange thickness.") },
    orientation_notes: "Insertion at column centre.",
    draw: (params) => columnPoly(num(params, "width_cm"), num(params, "depth_cm"), num(params, "thickness_cm"), "I"),
  }),
  defineSymbol({
    id: "shear_wall",
    name: "Shear wall",
    aliases: ["shear wall", "剪力牆", "剪力墙"],
    description: "Plan-view shear wall segment.",
    view: "plan",
    category: "structure",
    default_params: { length_cm: 200, thickness_cm: 25 },
    param_schema: { length_cm: dim(200, 80, 600, "Wall length."), thickness_cm: dim(25, 15, 50, "Wall thickness.") },
    orientation_notes: "Insertion at wall centre. Wall runs along X.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const t = num(params, "thickness_cm");
      return {
        inner: [rect(-l / 2, -t / 2, l, t, { stroke: STROKE_CUT, sw: LW.cut, fill: "#f4f4f4" }), line(-l / 2, -t / 2, l / 2, t / 2), line(-l / 2, t / 2, l / 2, -t / 2)].join(""),
        bbox: bboxFromSize(-l / 2 - 2, -t / 2 - 2, l + 4, t + 4),
        dimensions_cm: { width: l, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "grid_bubble",
    name: "Structural grid bubble",
    aliases: ["grid bubble", "軸線編號", "轴线编号", "柱網"],
    description: "Structural grid bubble with axis label.",
    view: "annotation",
    category: "annotation",
    default_params: { label: "A", radius_cm: 12 },
    param_schema: { label: { type: "string", description: "Grid label.", default: "A" }, radius_cm: dim(12, 8, 24, "Bubble radius.") },
    orientation_notes: "Insertion at bubble centre.",
    draw: (params) => {
      const r = num(params, "radius_cm");
      return { inner: [circle(0, 0, r), text(0, 0, String(params.label), { size: 10, weight: "bold" })].join(""), bbox: bboxFromSize(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4), dimensions_cm: { width: r * 2, depth: r * 2 } };
    },
  }),
  mepCircle("floor_drain", "Floor drain", ["floor drain", "地漏", "排水口"], 12, "FD"),
  defineSymbol({
    id: "electrical_panel",
    name: "Electrical panel",
    aliases: ["distribution board", "配電箱", "配电箱", "電箱"],
    description: "Plan-view electrical panel.",
    view: "plan",
    category: "mep",
    default_params: { width_cm: 40, depth_cm: 15 },
    param_schema: { width_cm: dim(40, 20, 80, "Panel width."), depth_cm: dim(15, 10, 30, "Panel depth.") },
    orientation_notes: "Insertion at panel centre. Face toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return { inner: [rect(-w / 2, -d / 2, w, d), text(0, 0, "EP", { size: 8 })].join(""), bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4), dimensions_cm: { width: w, depth: d } };
    },
  }),
  mepCircle("hvac_diffuser", "HVAC diffuser", ["diffuser", "出風口", "出风口", "空調風口"], 30, "SD"),
  mepCircle("sprinkler", "Sprinkler head", ["sprinkler", "灑水頭", "喷淋头"], 8, ""),
];

function mepCircle(id: string, name: string, aliases: string[], radius: number, label: string) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Plan-view ${name.toLowerCase()}.`,
    view: "plan",
    category: "mep",
    default_params: { radius_cm: radius },
    param_schema: { radius_cm: dim(radius, 4, 60, "Symbol radius.") },
    orientation_notes: "Insertion at centre.",
    draw: (params) => {
      const r = num(params, "radius_cm");
      return {
        inner: [circle(0, 0, r), line(-r, 0, r, 0, { stroke: STROKE_SECONDARY, width: LW.thin }), line(0, -r, 0, r, { stroke: STROKE_SECONDARY, width: LW.thin }), label ? text(0, r + 8, label, { size: 8 }) : ""].join(""),
        bbox: bboxFromSize(-r - 2, -r - 2, r * 2 + 4, r * 2 + (label ? 16 : 4)),
        dimensions_cm: { width: r * 2, depth: r * 2 },
      };
    },
  });
}

function columnPoly(w: number, d: number, t: number, kind: "L" | "T" | "I") {
  let pts = "";
  if (kind === "L") pts = `${-w / 2},${-d / 2} ${-w / 2 + t},${-d / 2} ${-w / 2 + t},${d / 2 - t} ${w / 2},${d / 2 - t} ${w / 2},${d / 2} ${-w / 2},${d / 2}`;
  if (kind === "T") pts = `${-w / 2},${-d / 2} ${w / 2},${-d / 2} ${w / 2},${-d / 2 + t} ${t / 2},${-d / 2 + t} ${t / 2},${d / 2} ${-t / 2},${d / 2} ${-t / 2},${-d / 2 + t} ${-w / 2},${-d / 2 + t}`;
  if (kind === "I") pts = `${-w / 2},${-d / 2} ${w / 2},${-d / 2} ${w / 2},${-d / 2 + t} ${t / 2},${-d / 2 + t} ${t / 2},${d / 2 - t} ${w / 2},${d / 2 - t} ${w / 2},${d / 2} ${-w / 2},${d / 2} ${-w / 2},${d / 2 - t} ${-t / 2},${d / 2 - t} ${-t / 2},${-d / 2 + t} ${-w / 2},${-d / 2 + t}`;
  return {
    inner: `<polygon points="${pts}" fill="#f4f4f4" stroke="#111111" stroke-width="2.4" />`,
    bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
    dimensions_cm: { width: w, depth: d },
  };
}
