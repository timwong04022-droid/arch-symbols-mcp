import { num } from "../params.js";
import {
  STROKE_SECONDARY,
  bboxFromSize,
  circle,
  ellipse,
  line,
  path,
  polar,
  polyline,
  rect,
} from "../svg.js";
import { defineSymbol } from "./define.js";

export const siteSymbols = [
  defineSymbol({
    id: "tree_plan",
    name: "Tree (plan)",
    aliases: ["plan tree", "canopy", "樹", "树", "喬木", "乔木", "平面樹", "平面树"],
    description: "Plan-view tree with irregular canopy and trunk.",
    view: "plan",
    category: "site",
    default_params: { canopy_cm: 300, trunk_cm: 30 },
    param_schema: {
      canopy_cm: { type: "number", description: "Canopy diameter in centimetres.", default: 300, min: 80, max: 1200 },
      trunk_cm: { type: "number", description: "Trunk diameter in centimetres.", default: 30, min: 10, max: 80 },
    },
    orientation_notes: "Insertion at trunk centre.",
    draw: (params) => {
      const canopy = num(params, "canopy_cm");
      const trunk = num(params, "trunk_cm");
      const r = canopy / 2;
      const lobes: string[] = [];
      for (let i = 0; i < 8; i += 1) {
        const a = i * 45;
        const p = polar(0, 0, r * 0.72, a);
        lobes.push(circle(p.x, p.y, r * 0.38, { stroke: STROKE_SECONDARY, sw: 1.15 }));
      }
      const inner = [...lobes, circle(0, 0, r, { sw: 1.5 }), circle(0, 0, trunk / 2, { sw: 1.5, fill: "#f4f4f4" })].join(
        "",
      );
      return {
        inner,
        bbox: bboxFromSize(-r - 2, -r - 2, canopy + 4, canopy + 4),
        dimensions_cm: { width: canopy, depth: canopy },
      };
    },
  }),

  defineSymbol({
    id: "tree_elevation",
    name: "Tree (elevation)",
    aliases: ["elevation tree", "立面樹", "立面树", "樹立面", "树立面"],
    description: "Elevation-view deciduous tree with trunk and canopy.",
    view: "elevation",
    category: "site",
    default_params: { height_cm: 600, canopy_cm: 320 },
    param_schema: {
      height_cm: { type: "number", description: "Overall tree height in centimetres.", default: 600, min: 150, max: 2000 },
      canopy_cm: { type: "number", description: "Canopy width in centimetres.", default: 320, min: 80, max: 1200 },
    },
    orientation_notes: "Insertion at the base of the trunk on grade. Canopy rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const canopy = num(params, "canopy_cm");
      const trunkH = h * 0.38;
      const trunkW = Math.max(12, canopy * 0.08);
      const inner = [
        line(-canopy, 0, canopy, 0, { stroke: STROKE_SECONDARY, width: 1 }),
        rect(-trunkW / 2, -trunkH, trunkW, trunkH, { sw: 1.5 }),
        ellipse(0, -trunkH - (h - trunkH) * 0.45, canopy / 2, (h - trunkH) * 0.5, { sw: 1.5 }),
        path(
          `M ${-canopy * 0.2} ${-trunkH} Q ${-canopy * 0.35} ${-trunkH - 40} ${-canopy * 0.15} ${-trunkH - 70}`,
          { stroke: STROKE_SECONDARY, sw: 1 },
        ),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-canopy / 2 - 4, -h - 4, canopy + 8, h + 8),
        dimensions_cm: { width: canopy, depth: h },
      };
    },
  }),

  defineSymbol({
    id: "scale_figure_elevation",
    name: "Scale figure (elevation)",
    aliases: ["human figure", "person elevation", "比例人", "人物比例", "立面人"],
    description: "Simple elevation scale figure for drawings.",
    view: "elevation",
    category: "site",
    default_params: { height_cm: 175 },
    param_schema: {
      height_cm: { type: "number", description: "Figure height in centimetres.", default: 175, min: 90, max: 210 },
    },
    orientation_notes: "Insertion at the feet on grade. Head rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const headR = h * 0.07;
      const headCy = -h + headR;
      const shoulderY = -h + headR * 2.4;
      const hipY = -h * 0.48;
      const inner = [
        circle(0, headCy, headR, { sw: 1.5 }),
        line(0, shoulderY, 0, hipY, { width: 1.5 }),
        line(0, shoulderY + 4, -h * 0.12, hipY + 4, { width: 1.35 }),
        line(0, shoulderY + 4, h * 0.12, hipY + 4, { width: 1.35 }),
        line(0, hipY, -h * 0.08, 0, { width: 1.5 }),
        line(0, hipY, h * 0.08, 0, { width: 1.5 }),
        line(-h * 0.16, 0, h * 0.16, 0, { stroke: STROKE_SECONDARY, width: 1 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-h * 0.18, -h - 4, h * 0.36, h + 8),
        dimensions_cm: { width: h * 0.32, depth: h },
      };
    },
  }),

  defineSymbol({
    id: "car_plan",
    name: "Car (plan)",
    aliases: ["vehicle", "parking stall car", "汽車", "汽车", "轎車", "轿车", "車輛", "车辆"],
    description: "Plan-view passenger car for parking and site diagrams.",
    view: "plan",
    category: "site",
    default_params: { length_cm: 450, width_cm: 180 },
    param_schema: {
      length_cm: { type: "number", description: "Vehicle length in centimetres.", default: 450, min: 300, max: 600 },
      width_cm: { type: "number", description: "Vehicle width in centimetres.", default: 180, min: 140, max: 230 },
    },
    orientation_notes: "Insertion at vehicle centre. Front faces −Y.",
    draw: (params) => {
      const length = num(params, "length_cm");
      const width = num(params, "width_cm");
      const inner = [
        rect(-width / 2, -length / 2, width, length, { sw: 1.75, rx: 18 }),
        rect(-width / 2 + 12, -length / 2 + 50, width - 24, 70, { sw: 1.15, rx: 4 }),
        rect(-width / 2 + 16, length / 2 - 90, width - 32, 40, { sw: 1.15, rx: 3 }),
        polyline(
          [
            [-width / 2 + 8, -length / 2 + 18],
            [width / 2 - 8, -length / 2 + 18],
          ],
          { sw: 1.15 },
        ),
        circle(-width / 2 + 8, -length * 0.28, 8, { sw: 1.15 }),
        circle(width / 2 - 8, -length * 0.28, 8, { sw: 1.15 }),
        circle(-width / 2 + 8, length * 0.28, 8, { sw: 1.15 }),
        circle(width / 2 - 8, length * 0.28, 8, { sw: 1.15 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-width / 2 - 2, -length / 2 - 2, width + 4, length + 4),
        dimensions_cm: { width, depth: length },
      };
    },
  }),
];
