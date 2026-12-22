import { num } from "../params.js";
import { LW, STROKE_SECONDARY, bboxFromSize, line, rect, wallJambs } from "../svg.js";
import { defineSymbol, wallParam, widthParam } from "./define.js";

function frame(width: number, thickness: number): string {
  const half = thickness / 2;
  return [wallJambs(0, thickness), wallJambs(width, thickness), line(0, -half, width, -half), line(0, half, width, half), line(0, -1.5, width, -1.5), line(0, 1.5, width, 1.5)].join("");
}

export const extraWindowSymbols = [
  defineSymbol({
    id: "window_casement_double",
    name: "Double casement window",
    aliases: ["pair casement", "雙扇平開窗", "双扇平开窗"],
    description: "Plan-view double casement window.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 140, wall_thickness_cm: 15, open_angle_deg: 40 },
    param_schema: {
      width_cm: widthParam(140, 80, 240),
      wall_thickness_cm: wallParam(),
      open_angle_deg: { type: "number", description: "Sash opening angle.", default: 40, min: 0, max: 90 },
    },
    orientation_notes: "Insertion at the left jamb. Sashes open toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const a = (num(params, "open_angle_deg") * Math.PI) / 180;
      const leaf = w / 2;
      return {
        inner: [frame(w, t), line(0, 0, leaf * Math.cos(a), leaf * Math.sin(a)), line(w, 0, w - leaf * Math.cos(a), leaf * Math.sin(a))].join(""),
        bbox: { minX: -2, minY: -t / 2 - 2, maxX: w + 2, maxY: leaf * Math.sin(a) + 4 },
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
  defineSymbol({
    id: "window_awning",
    name: "Awning window",
    aliases: ["top hung window", "上懸窗", "上悬窗"],
    description: "Plan-view awning window with outward projection.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 90, wall_thickness_cm: 15, projection_cm: 25 },
    param_schema: {
      width_cm: widthParam(90, 40, 180),
      wall_thickness_cm: wallParam(),
      projection_cm: { type: "number", description: "Outward sash projection.", default: 25, min: 8, max: 50 },
    },
    orientation_notes: "Insertion at the left jamb. Projection toward +Y.",
    draw: (params) => projectedWindow(num(params, "width_cm"), num(params, "wall_thickness_cm"), num(params, "projection_cm")),
  }),
  defineSymbol({
    id: "window_hopper",
    name: "Hopper window",
    aliases: ["bottom hung window", "下懸窗", "下悬窗"],
    description: "Plan-view hopper window with inward projection.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 90, wall_thickness_cm: 15, projection_cm: 20 },
    param_schema: {
      width_cm: widthParam(90, 40, 180),
      wall_thickness_cm: wallParam(),
      projection_cm: { type: "number", description: "Inward sash projection.", default: 20, min: 8, max: 40 },
    },
    orientation_notes: "Insertion at the left jamb. Projection toward −Y.",
    draw: (params) => projectedWindow(num(params, "width_cm"), num(params, "wall_thickness_cm"), -num(params, "projection_cm")),
  }),
  defineSymbol({
    id: "window_corner",
    name: "Corner window",
    aliases: ["corner glazing", "轉角窗", "转角窗"],
    description: "Plan-view corner window wrapping two walls.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 120, return_cm: 120, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(120, 60, 240),
      return_cm: { type: "number", description: "Return length on the adjacent wall.", default: 120, min: 60, max: 240 },
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the outer corner. One leg runs +X, the other +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const r = num(params, "return_cm");
      const t = num(params, "wall_thickness_cm");
      return {
        inner: [frame(w, t), `<g transform="rotate(90)">${frame(r, t)}</g>`].join(""),
        bbox: bboxFromSize(-t / 2 - 2, -t / 2 - 2, w + t / 2 + 4, r + t / 2 + 4),
        dimensions_cm: { width: w, depth: r },
      };
    },
  }),
  defineSymbol({
    id: "window_bay",
    name: "Bay window",
    aliases: ["bay", "凸窗", "飄窗", "飘窗"],
    description: "Plan-view three-sided bay window.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 180, projection_cm: 50, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(180, 120, 300),
      projection_cm: { type: "number", description: "Bay projection.", default: 50, min: 30, max: 90 },
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the left jamb. Bay projects toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const p = num(params, "projection_cm");
      const t = num(params, "wall_thickness_cm");
      const inset = 30;
      return {
        inner: [wallJambs(0, t), wallJambs(w, t), line(0, 0, inset, p), line(inset, p, w - inset, p), line(w - inset, p, w, 0)].join(""),
        bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, p + t / 2 + 4),
        dimensions_cm: { width: w, depth: p },
      };
    },
  }),
  defineSymbol({
    id: "window_skylight",
    name: "Skylight",
    aliases: ["roof light", "天窗", "採光罩", "采光罩"],
    description: "Plan-view skylight with dashed overhead outline.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 80, depth_cm: 120 },
    param_schema: {
      width_cm: widthParam(80, 40, 200),
      depth_cm: { type: "number", description: "Skylight depth.", default: 120, min: 40, max: 240 },
    },
    orientation_notes: "Insertion at skylight centre. Dashed outline indicates overhead element.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return {
        inner: [rect(-w / 2, -d / 2, w, d, { stroke: STROKE_SECONDARY, sw: LW.thin, dash: "5 3" }), line(-w / 2, -d / 2, w / 2, d / 2, { stroke: STROKE_SECONDARY, width: LW.thin }), line(-w / 2, d / 2, w / 2, -d / 2, { stroke: STROKE_SECONDARY, width: LW.thin })].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
  defineSymbol({
    id: "window_louver",
    name: "Louver window",
    aliases: ["jalousie", "百葉窗", "百叶窗"],
    description: "Plan-view louvered window with blade ticks.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 90, wall_thickness_cm: 15 },
    param_schema: { width_cm: widthParam(90, 40, 180), wall_thickness_cm: wallParam() },
    orientation_notes: "Insertion at the left jamb. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const parts = [frame(w, t)];
      for (let x = 8; x < w; x += 10) parts.push(line(x, -3, x + 4, 3, { stroke: STROKE_SECONDARY, width: LW.thin }));
      return { inner: parts.join(""), bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 4), dimensions_cm: { width: w, depth: t } };
    },
  }),
];

function projectedWindow(w: number, t: number, projection: number) {
  const y = projection;
  return {
    inner: [frame(w, t), rect(4, Math.min(0, y), w - 8, Math.abs(y), { stroke: STROKE_SECONDARY, sw: LW.thin, dash: "4 3" })].join(""),
    bbox: bboxFromSize(-2, Math.min(-t / 2, y) - 2, w + 4, Math.abs(y) + t + 4),
    dimensions_cm: { width: w, depth: t },
  };
}
