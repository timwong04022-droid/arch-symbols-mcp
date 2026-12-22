import { num, str } from "../params.js";
import {
  STROKE_SECONDARY,
  arrowHead,
  bboxFromSize,
  circle,
  line,
  polar,
  polyline,
  rect,
  text,
} from "../svg.js";
import { defineSymbol, widthParam } from "./define.js";

function treadLines(x: number, y: number, width: number, count: number, depth: number, vertical: boolean): string {
  const parts: string[] = [];
  for (let i = 1; i < count; i += 1) {
    if (vertical) {
      const yy = y + i * depth;
      parts.push(line(x, yy, x + width, yy, { width: 1.15 }));
    } else {
      const xx = x + i * depth;
      parts.push(line(xx, y, xx, y + width, { width: 1.15 }));
    }
  }
  return parts.join("");
}

export const circulationSymbols = [
  defineSymbol({
    id: "stair_straight",
    name: "Straight stair",
    aliases: ["straight stairs", "stair flight", "樓梯", "楼梯", "直跑樓梯", "直跑楼梯"],
    description: "Plan-view straight stair flight with treads and up/down arrow.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 90, num_treads: 12, tread_depth_cm: 25, direction: "up" },
    param_schema: {
      width_cm: widthParam(90, 70, 180, "Flight width in centimetres."),
      num_treads: { type: "integer", description: "Number of treads.", default: 12, min: 3, max: 24 },
      tread_depth_cm: { type: "number", description: "Tread going in centimetres.", default: 25, min: 20, max: 35 },
      direction: {
        type: "enum",
        description: "Travel direction along the flight.",
        default: "up",
        values: ["up", "down"],
      },
    },
    orientation_notes: "Insertion at the lower-left start of the flight. Flight runs toward +Y. Arrow shows up or down.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const treads = num(params, "num_treads");
      const depth = num(params, "tread_depth_cm");
      const direction = str(params, "direction");
      const length = treads * depth;
      const goingUp = direction === "up";
      const y1 = goingUp ? length - 8 : 8;
      const y2 = goingUp ? 8 : length - 8;
      const inner = [
        rect(0, 0, w, length, { sw: 1.75 }),
        treadLines(0, 0, w, treads, depth, true),
        line(w / 2, y1, w / 2, y2, { width: 1.25 }),
        arrowHead(w / 2, y2, goingUp ? -90 : 90, 7),
        text(w / 2, length / 2, goingUp ? "UP" : "DN", { size: 10 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-2, -2, w + 4, length + 4),
        dimensions_cm: { width: w, depth: length },
      };
    },
  }),

  defineSymbol({
    id: "stair_l",
    name: "L-shaped stair",
    aliases: ["quarter-turn stair", "L stair", "L形樓梯", "L形楼梯", "轉角樓梯", "转角楼梯"],
    description: "Plan-view L-stair with a quarter landing.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 90, num_treads: 8, tread_depth_cm: 25, landing_cm: 90 },
    param_schema: {
      width_cm: widthParam(90, 70, 160),
      num_treads: { type: "integer", description: "Treads on the first flight.", default: 8, min: 3, max: 16 },
      tread_depth_cm: { type: "number", description: "Tread going in centimetres.", default: 25, min: 20, max: 35 },
      landing_cm: { type: "number", description: "Landing size in centimetres.", default: 90, min: 70, max: 180 },
    },
    orientation_notes: "Insertion at the start of the first flight. First flight runs +Y, second flight turns to +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const treads = num(params, "num_treads");
      const depth = num(params, "tread_depth_cm");
      const landing = num(params, "landing_cm");
      const run = treads * depth;
      const inner = [
        rect(0, 0, w, run, { sw: 1.75 }),
        treadLines(0, 0, w, treads, depth, true),
        rect(0, run, landing, landing, { sw: 1.75 }),
        rect(landing, run, run, w, { sw: 1.75 }),
        treadLines(landing, run, w, treads, depth, false),
        line(w / 2, run - 10, w / 2, 12, { width: 1.2 }),
        arrowHead(w / 2, 12, -90, 7),
        line(landing + 10, run + w / 2, landing + run - 12, run + w / 2, { width: 1.2 }),
        arrowHead(landing + run - 12, run + w / 2, 0, 7),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-2, -2, landing + run + 4, run + landing + 4),
        dimensions_cm: { width: landing + run, depth: run + landing },
      };
    },
  }),

  defineSymbol({
    id: "stair_u",
    name: "U-shaped stair",
    aliases: ["half-turn stair", "switchback stair", "U形樓梯", "U形楼梯", "雙跑樓梯", "双跑楼梯"],
    description: "Plan-view U-stair with two parallel flights and a half landing.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 90, num_treads: 8, tread_depth_cm: 25, well_cm: 10 },
    param_schema: {
      width_cm: widthParam(90, 70, 160),
      num_treads: { type: "integer", description: "Treads per flight.", default: 8, min: 3, max: 16 },
      tread_depth_cm: { type: "number", description: "Tread going in centimetres.", default: 25, min: 20, max: 35 },
      well_cm: { type: "number", description: "Gap between flights in centimetres.", default: 10, min: 0, max: 40 },
    },
    orientation_notes: "Insertion at the start of the first flight. Flights run +Y then return −Y after the landing.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const treads = num(params, "num_treads");
      const depth = num(params, "tread_depth_cm");
      const well = num(params, "well_cm");
      const run = treads * depth;
      const totalW = w * 2 + well;
      const inner = [
        rect(0, 0, w, run, { sw: 1.75 }),
        treadLines(0, 0, w, treads, depth, true),
        rect(0, run, totalW, w, { sw: 1.75 }),
        rect(w + well, 0, w, run, { sw: 1.75 }),
        treadLines(w + well, 0, w, treads, depth, true),
        line(w / 2, run - 10, w / 2, 12, { width: 1.2 }),
        arrowHead(w / 2, 12, -90, 7),
        line(w + well + w / 2, 12, w + well + w / 2, run - 10, { width: 1.2 }),
        arrowHead(w + well + w / 2, run - 10, 90, 7),
        text(w / 2, run / 2, "UP", { size: 9 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-2, -2, totalW + 4, run + w + 4),
        dimensions_cm: { width: totalW, depth: run + w },
      };
    },
  }),

  defineSymbol({
    id: "stair_spiral",
    name: "Spiral stair",
    aliases: ["helical stair", "circular stair", "螺旋樓梯", "螺旋楼梯", "旋轉梯", "旋转梯"],
    description: "Plan-view spiral stair with radial treads around a central pole.",
    view: "plan",
    category: "circulation",
    default_params: { diameter_cm: 160, num_treads: 12, direction: "up" },
    param_schema: {
      diameter_cm: { type: "number", description: "Outer diameter in centimetres.", default: 160, min: 120, max: 280 },
      num_treads: { type: "integer", description: "Number of treads in one turn.", default: 12, min: 8, max: 20 },
      direction: { type: "enum", description: "Rotation sense.", default: "up", values: ["up", "down"] },
    },
    orientation_notes: "Insertion at the centre pole. First tread starts on +X and winds clockwise.",
    draw: (params) => {
      const d = num(params, "diameter_cm");
      const treads = num(params, "num_treads");
      const r = d / 2;
      const innerR = Math.max(12, r * 0.18);
      const parts = [circle(0, 0, r, { sw: 1.75 }), circle(0, 0, innerR, { sw: 1.5, fill: "#f4f4f4" })];
      for (let i = 0; i < treads; i += 1) {
        const a = (360 / treads) * i;
        const p1 = polar(0, 0, innerR, a);
        const p2 = polar(0, 0, r, a);
        parts.push(line(p1.x, p1.y, p2.x, p2.y, { width: 1.15 }));
      }
      const tip = polar(0, 0, r * 0.62, 40);
      parts.push(arrowHead(tip.x, tip.y, 50, 7));
      parts.push(text(0, r + 12, str(params, "direction") === "up" ? "UP" : "DN", { size: 10 }));
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-r - 2, -r - 2, d + 4, d + 22),
        dimensions_cm: { width: d, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "elevator",
    name: "Elevator",
    aliases: ["lift", "elevator cab", "電梯", "电梯", "升降機", "升降机"],
    description: "Plan-view elevator cab with door opening and diagonal car mark.",
    view: "plan",
    category: "circulation",
    default_params: { width_cm: 160, depth_cm: 150, door_width_cm: 90 },
    param_schema: {
      width_cm: widthParam(160, 110, 280, "Cab width in centimetres."),
      depth_cm: { type: "number", description: "Cab depth in centimetres.", default: 150, min: 110, max: 280 },
      door_width_cm: { type: "number", description: "Door opening width in centimetres.", default: 90, min: 70, max: 140 },
    },
    orientation_notes: "Insertion at cab centre. Door opening faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const door = Math.min(num(params, "door_width_cm"), w - 10);
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 2 }),
        line(-w / 2, -d / 2, w / 2, d / 2, { stroke: STROKE_SECONDARY, width: 1 }),
        line(-w / 2, d / 2, w / 2, -d / 2, { stroke: STROKE_SECONDARY, width: 1 }),
        line(-door / 2, -d / 2, door / 2, -d / 2, { width: 3 }),
        text(0, 0, "ELEV", { size: 11 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
];
