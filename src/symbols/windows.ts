import { num } from "../params.js";
import { STROKE_SECONDARY, bboxFromSize, line, wallJambs } from "../svg.js";
import { defineSymbol, wallParam, widthParam } from "./define.js";

function windowFrame(width: number, thickness: number): string {
  const half = thickness / 2;
  return [
    wallJambs(0, thickness),
    wallJambs(width, thickness),
    line(0, -half, width, -half, { width: 1.75 }),
    line(0, half, width, half, { width: 1.75 }),
  ].join("");
}

export const windowSymbols = [
  defineSymbol({
    id: "window_fixed",
    name: "Fixed window",
    aliases: ["picture window", "fixed glazing", "固定窗", "固定玻璃窗"],
    description: "Plan-view fixed window with double glazing lines.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 120, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(120, 40, 400),
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the left jamb on the wall centreline. Wall along +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const inner = [
        windowFrame(w, t),
        line(0, -1.6, w, -1.6, { width: 1.25 }),
        line(0, 1.6, w, 1.6, { width: 1.25 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 4),
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),

  defineSymbol({
    id: "window_casement",
    name: "Casement window",
    aliases: ["opening window", "hinged window", "平開窗", "平开窗", "推開窗", "推开窗"],
    description: "Plan-view casement window with sash swing.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 90, wall_thickness_cm: 15, swing: "left", open_angle_deg: 45 },
    param_schema: {
      width_cm: widthParam(90, 40, 180),
      wall_thickness_cm: wallParam(),
      swing: {
        type: "enum",
        description: "Hinge side of the sash.",
        default: "left",
        values: ["left", "right"],
      },
      open_angle_deg: {
        type: "number",
        description: "Sash opening angle in degrees.",
        default: 45,
        min: 0,
        max: 90,
      },
    },
    orientation_notes: "Insertion at the left jamb. Wall along +X. Sash opens toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const angle = Number(params.open_angle_deg);
      const swing = String(params.swing);
      const hingeX = swing === "left" ? 0 : w;
      const openDeg = swing === "left" ? angle : 180 - angle;
      const closedDeg = swing === "left" ? 0 : 180;
      const tipX = hingeX + w * Math.cos((openDeg * Math.PI) / 180);
      const tipY = w * Math.sin((openDeg * Math.PI) / 180);
      const inner = [
        windowFrame(w, t),
        line(0, 0, w, 0, { width: 1.25 }),
        line(hingeX, 0, tipX, tipY, { width: 1.75 }),
        line(hingeX, 0, hingeX + w * Math.cos((closedDeg * Math.PI) / 180), 0, {
          stroke: STROKE_SECONDARY,
          width: 1,
          dash: "3 2",
        }),
      ].join("");
      return {
        inner,
        bbox: { minX: -2, minY: -t / 2 - 2, maxX: w + 2, maxY: Math.max(t / 2, tipY) + 4 },
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),

  defineSymbol({
    id: "window_sliding",
    name: "Sliding window",
    aliases: ["horizontal slider", "推拉窗", "推拉窗扇", "橫拉窗", "横拉窗"],
    description: "Plan-view sliding window with overlapping sashes.",
    view: "plan",
    category: "windows",
    default_params: { width_cm: 150, wall_thickness_cm: 15 },
    param_schema: {
      width_cm: widthParam(150, 60, 360),
      wall_thickness_cm: wallParam(),
    },
    orientation_notes: "Insertion at the left jamb. Wall along +X. Sashes overlap at midspan.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const t = num(params, "wall_thickness_cm");
      const overlap = 8;
      const sash = w / 2 + overlap / 2;
      const inner = [
        windowFrame(w, t),
        line(2, -2.2, sash, -2.2, { width: 1.5 }),
        line(w - sash, 2.2, w - 2, 2.2, { width: 1.5 }),
        line(w * 0.35, t / 2 + 5, w * 0.55, t / 2 + 5, { stroke: STROKE_SECONDARY, width: 1 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-2, -t / 2 - 2, w + 4, t + 12),
        dimensions_cm: { width: w, depth: t },
      };
    },
  }),
];
