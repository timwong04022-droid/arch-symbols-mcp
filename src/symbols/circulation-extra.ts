import { num, str } from "../params.js";
import { LW, STROKE_SECONDARY, arrowHead, bboxFromSize, circle, line, polar, rect, text } from "../svg.js";
import { defineSymbol, widthParam } from "./define.js";

export const extraCirculationSymbols = [
  defineSymbol({
    id: "stair_winder",
    name: "Winder stair",
    aliases: ["winder", "扇形樓梯", "扇形楼梯", "斜踏步"],
    description: "Plan-view stair with winding treads at a turn.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 90, tread_depth_cm: 25 },
    param_schema: {
      width_cm: widthParam(90, 70, 140),
      tread_depth_cm: { type: "number", description: "Straight tread going.", default: 25, min: 20, max: 32 },
    },
    orientation_notes: "Insertion at the start of the lower flight. Winders turn toward +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "tread_depth_cm");
      const parts = [rect(0, 0, w, d * 4)];
      for (let i = 1; i < 4; i += 1) parts.push(line(0, i * d, w, i * d, { width: LW.thin }));
      for (let i = 0; i < 4; i += 1) {
        const a = 90 - i * 22;
        const p = polar(w, d * 4, w, a);
        parts.push(line(w, d * 4, p.x, p.y, { width: LW.thin }));
      }
      parts.push(rect(w, d * 4, d * 4, w));
      return { inner: parts.join(""), bbox: bboxFromSize(-2, -2, w + d * 4 + 4, d * 4 + w + 4), dimensions_cm: { width: w + d * 4, depth: d * 4 + w } };
    },
  }),
  defineSymbol({
    id: "stair_curved",
    name: "Curved stair",
    aliases: ["curved stair", "弧形樓梯", "弧形楼梯"],
    description: "Plan-view curved stair with radial treads.",
    view: "plan",
    category: "circulation",
    default_params: { inner_radius_cm: 80, width_cm: 100, sweep_deg: 90 },
    param_schema: {
      inner_radius_cm: { type: "number", description: "Inner radius.", default: 80, min: 40, max: 200 },
      width_cm: widthParam(100, 70, 160),
      sweep_deg: { type: "number", description: "Plan sweep angle.", default: 90, min: 45, max: 180 },
    },
    orientation_notes: "Insertion at the centre of curvature. Stair occupies the first quadrant.",
    draw: (params) => {
      const ri = num(params, "inner_radius_cm");
      const w = num(params, "width_cm");
      const sweep = num(params, "sweep_deg");
      const ro = ri + w;
      const parts = [
        line(...pair(polar(0, 0, ri, 0)), ...pair(polar(0, 0, ro, 0))),
        line(...pair(polar(0, 0, ri, sweep)), ...pair(polar(0, 0, ro, sweep))),
      ];
      for (let a = 0; a <= sweep; a += 12) {
        parts.push(line(...pair(polar(0, 0, ri, a)), ...pair(polar(0, 0, ro, a)), { width: LW.thin }));
      }
      return { inner: parts.join(""), bbox: bboxFromSize(-4, -4, ro + 8, ro + 8), dimensions_cm: { width: ro, depth: ro } };
    },
  }),
  defineSymbol({
    id: "escalator",
    name: "Escalator",
    aliases: ["moving stair", "電扶梯", "自动扶梯", "扶手電梯"],
    description: "Plan-view escalator with comb plates and direction arrow.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 100, length_cm: 400, direction: "up" },
    param_schema: {
      width_cm: widthParam(100, 80, 140),
      length_cm: { type: "number", description: "Overall length.", default: 400, min: 250, max: 800 },
      direction: { type: "enum", description: "Travel direction.", default: "up", values: ["up", "down"] },
    },
    orientation_notes: "Insertion at the lower-left. Escalator runs toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const l = num(params, "length_cm");
      const up = str(params, "direction") === "up";
      return {
        inner: [
          rect(0, 0, w, l),
          rect(6, 10, w - 12, l - 20, { stroke: STROKE_SECONDARY, sw: LW.thin }),
          line(w / 2, up ? l - 20 : 20, w / 2, up ? 20 : l - 20),
          arrowHead(w / 2, up ? 20 : l - 20, up ? -90 : 90),
          text(w / 2, l / 2, up ? "UP" : "DN", { size: 10 }),
        ].join(""),
        bbox: bboxFromSize(-2, -2, w + 4, l + 4),
        dimensions_cm: { width: w, depth: l },
      };
    },
  }),
  defineSymbol({
    id: "ramp",
    name: "Ramp",
    aliases: ["access ramp", "坡道", "斜坡", "無障礙坡道", "无障碍坡道"],
    description: "Plan-view ramp with slope arrow.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 120, length_cm: 360, slope_percent: 8 },
    param_schema: {
      width_cm: widthParam(120, 90, 200),
      length_cm: { type: "number", description: "Ramp length.", default: 360, min: 120, max: 1200 },
      slope_percent: { type: "number", description: "Slope percentage label.", default: 8, min: 1, max: 12 },
    },
    orientation_notes: "Insertion at the lower-left. Rise is toward +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const l = num(params, "length_cm");
      return {
        inner: [rect(0, 0, w, l), line(w / 2, l - 16, w / 2, 16), arrowHead(w / 2, 16, -90), text(w / 2, l / 2, `${num(params, "slope_percent")}%`, { size: 10 })].join(""),
        bbox: bboxFromSize(-2, -2, w + 4, l + 4),
        dimensions_cm: { width: w, depth: l },
      };
    },
  }),
  defineSymbol({
    id: "elevator_freight",
    name: "Freight elevator",
    aliases: ["goods lift", "貨梯", "货梯", "載貨電梯"],
    description: "Plan-view freight elevator cab.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 220, depth_cm: 250, door_width_cm: 160 },
    param_schema: {
      width_cm: widthParam(220, 160, 360),
      depth_cm: { type: "number", description: "Cab depth.", default: 250, min: 160, max: 400 },
      door_width_cm: { type: "number", description: "Door width.", default: 160, min: 120, max: 280 },
    },
    orientation_notes: "Insertion at cab centre. Door faces −Y.",
    draw: (params) => cab(num(params, "width_cm"), num(params, "depth_cm"), num(params, "door_width_cm"), "FRT"),
  }),
  defineSymbol({
    id: "lift_platform",
    name: "Platform lift",
    aliases: ["wheelchair lift", "platform lift", "升降平台", "輪椅升降台", "轮椅升降台"],
    description: "Plan-view platform / wheelchair lift.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 110, depth_cm: 140 },
    param_schema: {
      width_cm: widthParam(110, 90, 160),
      depth_cm: { type: "number", description: "Platform depth.", default: 140, min: 110, max: 180 },
    },
    orientation_notes: "Insertion at platform centre. Entry faces −Y.",
    draw: (params) => cab(num(params, "width_cm"), num(params, "depth_cm"), num(params, "width_cm") - 16, "LIFT"),
  }),
];

function pair(p: { x: number; y: number }): [number, number] {
  return [p.x, p.y];
}

function cab(w: number, d: number, door: number, label: string) {
  return {
    inner: [rect(-w / 2, -d / 2, w, d, { sw: LW.cut }), line(-door / 2, -d / 2, door / 2, -d / 2, { width: LW.cut }), text(0, 0, label, { size: 11 })].join(""),
    bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
    dimensions_cm: { width: w, depth: d },
  };
}

void circle;
