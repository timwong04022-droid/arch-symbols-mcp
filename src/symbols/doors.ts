import { num, str } from "../params.js";
import {
  STROKE_SECONDARY,
  arc,
  bboxFromSize,
  circle,
  line,
  path,
  polar,
  polyline,
  rect,
  wallJambs,
} from "../svg.js";
import { defineSymbol, wallParam, widthParam } from "./define.js";

function doorOpening(width: number, thickness: number): string {
  return [wallJambs(0, thickness), wallJambs(width, thickness)].join("");
}

export const doorSymbols = [
  defineSymbol({
    id: "door_single",
    name: "Single swing door",
    aliases: ["single door", "hinged door", "單開門", "单开门", "平開門", "平开门"],
    description: "Plan-view single-leaf hinged door with swing arc.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 90, swing: "left", open_angle_deg: 90, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(90, 60, 140, "Leaf width in centimetres."),
      swing: {
        type: "enum",
        description: "Hinge side when looking along +X: left hinges at x=0, right hinges at x=width.",
        default: "left",
        values: ["left", "right"],
      },
      open_angle_deg: {
        type: "number",
        description: "Leaf opening angle in degrees (0 closed, 90 typical).",
        default: 90,
        min: 0,
        max: 180,
      },
      wall_thickness_cm: wallParam(),
    },
    orientation_notes:
      "Insertion at the hinge. Wall runs along +X. Default swing opens toward +Y. Mirror or rotate when placing.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const angle = num(params, "open_angle_deg");
      const swing = str(params, "swing");
      const hingeX = swing === "left" ? 0 : w;
      const closedDeg = swing === "left" ? 0 : 180;
      const openDeg = swing === "left" ? angle : 180 - angle;
      const tip = polar(hingeX, 0, w, openDeg);
      const closed = polar(hingeX, 0, w, closedDeg);
      const inner = [
        doorOpening(w, t),
        line(hingeX, 0, tip.x, tip.y, { width: 2 }),
        arc(hingeX, 0, w, closedDeg, openDeg),
        circle(hingeX, 0, 1.6, { fill: "#111111", sw: 1 }),
      ].join("");
      const minY = Math.min(-t / 2, tip.y, closed.y, 0) - 2;
      const maxY = Math.max(t / 2, tip.y, closed.y, w) + 2;
      return {
        inner,
        bbox: { minX: -2, minY, maxX: w + 2, maxY },
        dimensions_cm: { width: w, depth: Math.max(t, Math.abs(maxY - minY)) },
      };
    },
  }),

  defineSymbol({
    id: "door_double",
    name: "Double swing door",
    aliases: ["double door", "pair door", "雙開門", "双开门", "對開門", "对开门"],
    description: "Plan-view double-leaf hinged door with opposing swing arcs.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 160, open_angle_deg: 90, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(160, 120, 240, "Total opening width in centimetres."),
      open_angle_deg: {
        type: "number",
        description: "Each leaf opening angle in degrees.",
        default: 90,
        min: 0,
        max: 180,
      },
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the left jamb. Wall runs along +X. Both leaves open toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const angle = num(params, "open_angle_deg");
      const leaf = w / 2;
      const leftTip = polar(0, 0, leaf, angle);
      const rightTip = polar(w, 0, leaf, 180 - angle);
      const inner = [
        doorOpening(w, t),
        line(0, 0, leftTip.x, leftTip.y, { width: 2 }),
        line(w, 0, rightTip.x, rightTip.y, { width: 2 }),
        arc(0, 0, leaf, 0, angle),
        arc(w, 0, leaf, 180, 180 - angle),
        circle(0, 0, 1.6, { fill: "#111111", sw: 1 }),
        circle(w, 0, 1.6, { fill: "#111111", sw: 1 }),
      ].join("");
      const maxY = Math.max(t / 2, leftTip.y, rightTip.y, leaf) + 2;
      return {
        inner,
        bbox: { minX: -2, minY: -t / 2 - 2, maxX: w + 2, maxY },
        dimensions_cm: { width: w, depth: maxY + t / 2 },
      };
    },
  }),

  defineSymbol({
    id: "door_sliding",
    name: "Sliding door",
    aliases: ["bypass door", "patio slider", "推拉門", "推拉门", "橫拉門", "横拉门"],
    description: "Plan-view sliding door with overlapping leaves and travel arrows.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 180, wall_thickness_cm: 15, panels: 2 },
    param_schema: {
      width_cm: widthParam(180, 90, 360, "Overall opening width in centimetres."),
      wall_thickness_cm: wallParam(),
      panels: {
        type: "integer",
        description: "Number of sliding panels (2 or 3).",
        default: 2,
        min: 2,
        max: 3,
      },
    },
    orientation_notes: "Insertion at the left jamb. Wall along +X. Panels sit in the wall thickness.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const panels = num(params, "panels");
      const overlap = Math.min(8, w * 0.06);
      const panelW = (w + overlap * (panels - 1)) / panels;
      const parts = [doorOpening(w, t), line(0, 0, w, 0, { stroke: STROKE_SECONDARY, width: 1, dash: "3 2" })];
      for (let i = 0; i < panels; i += 1) {
        const x = i * (panelW - overlap);
        const y = i % 2 === 0 ? -t / 2 + 1.5 : 0.5;
        parts.push(rect(x, y, panelW, t / 2 - 2, { sw: 1.5 }));
      }
      parts.push(line(w * 0.2, t / 2 + 6, w * 0.45, t / 2 + 6, { stroke: STROKE_SECONDARY, width: 1 }));
      parts.push(polyline([[w * 0.45, t / 2 + 6], [w * 0.4, t / 2 + 3.5], [w * 0.4, t / 2 + 8.5]], { sw: 1 }));
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 14),
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),

  defineSymbol({
    id: "door_pocket",
    name: "Pocket door",
    aliases: ["pocket slider", "隱藏門", "隐藏门", "口袋門", "口袋门", "袋門", "袋门"],
    description: "Plan-view pocket door with the leaf parked in the wall cavity.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 90, wall_thickness_cm: 15, open_ratio: 0.35 },
    param_schema: {
      width_cm: widthParam(90, 60, 140),
      wall_thickness_cm: wallParam(),
      open_ratio: {
        type: "number",
        description: "How far the leaf is retracted into the pocket (0 closed, 1 fully pocketed).",
        default: 0.35,
        min: 0,
        max: 1,
      },
    },
    orientation_notes: "Insertion at the left jamb. Pocket cavity extends into −X. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const open = num(params, "open_ratio");
      const leafX = -w * open;
      const inner = [
        doorOpening(w, t),
        rect(-w, -t / 2, w, t, { stroke: STROKE_SECONDARY, sw: 1, dash: "4 3" }),
        rect(leafX, -2, w, 4, { sw: 1.75 }),
        line(0, 0, w, 0, { stroke: STROKE_SECONDARY, width: 1, dash: "3 2" }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w - 2, -t / 2 - 2, w * 2 + 4, t + 4),
        dimensions_cm: { width: w * 2, depth: t },
      };
    },
  }),

  defineSymbol({
    id: "door_bifold",
    name: "Bifold door",
    aliases: ["folding door", "bi-fold", "折疊門", "折叠门", "雙摺門", "双折门"],
    description: "Plan-view bifold door with hinged folding panels.",
    view: "plan",
    category: "doors",
    default_params: { width_cm: 120, wall_thickness_cm: 15, panels: 2, open_angle_deg: 70 },
    param_schema: {
      width_cm: widthParam(120, 70, 240),
      wall_thickness_cm: wallParam(),
      panels: { type: "integer", description: "Folding panel count (2 or 4).", default: 2, min: 2, max: 4 },
      open_angle_deg: {
        type: "number",
        description: "Approximate fold angle of the first panel.",
        default: 70,
        min: 10,
        max: 90,
      },
    },
    orientation_notes: "Insertion at the left jamb / pivot. Wall along +X. Panels fold toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const panels = num(params, "panels");
      const angle = num(params, "open_angle_deg");
      const leaf = w / panels;
      const parts = [doorOpening(w, t)];
      let x = 0;
      let y = 0;
      let heading = angle;
      for (let i = 0; i < panels; i += 1) {
        const next = polar(x, y, leaf, heading);
        parts.push(line(x, y, next.x, next.y, { width: 2 }));
        parts.push(circle(x, y, 1.4, { fill: "#111111", sw: 1 }));
        x = next.x;
        y = next.y;
        heading = i % 2 === 0 ? 180 - angle : angle;
      }
      parts.push(arc(0, 0, w, 0, angle, { dash: "3 3" }));
      return {
        inner: parts.join(""),
        bbox: { minX: -2, minY: -t / 2 - 2, maxX: w + 2, maxY: Math.max(t / 2, w * 0.75) + 4 },
        dimensions_cm: { width: w, depth: w * 0.75 },
      };
    },
  }),

  defineSymbol({
    id: "door_revolving",
    name: "Revolving door",
    aliases: ["rotary door", "旋轉門", "旋转门", "轉門", "转门"],
    description: "Plan-view revolving door with circular enclosure and four wings.",
    view: "plan",
    category: "doors",
    default_params: { diameter_cm: 210, wall_thickness_cm: 15, wing_angle_deg: 20 },
    param_schema: {
      diameter_cm: {
        type: "number",
        description: "Outer diameter of the drum in centimetres.",
        default: 210,
        min: 160,
        max: 360,
      },
      wall_thickness_cm: wallParam(),
      wing_angle_deg: {
        type: "number",
        description: "Rotation of the wing cross from the +X axis.",
        default: 20,
        min: 0,
        max: 90,
      },
    },
    insertion_point: { x: 0, y: 0 },
    orientation_notes: "Insertion at drum centre. Adjacent walls typically meet the drum on ±X.",
    draw: (params) => {
      const d = num(params, "diameter_cm");
      const t = num(params, "wall_thickness_cm");
      const angle = num(params, "wing_angle_deg");
      const r = d / 2;
      const wings = [0, 90, 180, 270].map((base) => {
        const tip = polar(0, 0, r - 4, base + angle);
        return line(0, 0, tip.x, tip.y, { width: 2 });
      });
      const inner = [
        circle(0, 0, r, { sw: 2 }),
        circle(0, 0, r - 3, { stroke: STROKE_SECONDARY, sw: 1 }),
        ...wings,
        circle(0, 0, 4, { fill: "#111111", sw: 1 }),
        line(-r - 18, -t / 2, -r, -t / 2, { width: 2 }),
        line(-r - 18, t / 2, -r, t / 2, { width: 2 }),
        line(r, -t / 2, r + 18, -t / 2, { width: 2 }),
        line(r, t / 2, r + 18, t / 2, { width: 2 }),
        path(`M ${-r} ${-t / 2} A ${r} ${r} 0 0 1 ${-r} ${t / 2}`, { sw: 1.5 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-r - 20, -r - 4, d + 40, d + 8),
        dimensions_cm: { width: d, depth: d },
      };
    },
  }),
];
