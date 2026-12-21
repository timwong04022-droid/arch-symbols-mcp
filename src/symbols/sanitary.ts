import { num } from "../params.js";
import { STROKE_SECONDARY, bboxFromSize, circle, ellipse, line, rect } from "../svg.js";
import { defineSymbol } from "./define.js";

export const sanitarySymbols = [
  defineSymbol({
    id: "toilet",
    name: "Toilet",
    aliases: ["wc", "water closet", "馬桶", "马桶", "坐廁", "坐厕", "座便器"],
    description: "Plan-view toilet with tank and elongated bowl.",
    view: "plan",
    category: "sanitary",
    default_params: { width_cm: 40, depth_cm: 70 },
    param_schema: {
      width_cm: { type: "number", description: "Overall width in centimetres.", default: 40, min: 35, max: 55 },
      depth_cm: { type: "number", description: "Overall depth including tank.", default: 70, min: 60, max: 85 },
    },
    orientation_notes: "Insertion at fixture centre. Tank sits toward −Y; bowl faces +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const tankD = 18;
      const inner = [
        rect(-w / 2, -d / 2, w, tankD, { sw: 1.5, rx: 2 }),
        ellipse(0, 8, w * 0.42, d * 0.32, { sw: 1.5 }),
        ellipse(0, 10, w * 0.28, d * 0.2, { stroke: STROKE_SECONDARY, sw: 1 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "sink_single",
    name: "Single lavatory",
    aliases: ["washbasin", "bathroom sink", "洗手盆", "洗臉盆", "洗脸盆", "面盆"],
    description: "Plan-view single bathroom lavatory with basin and faucet.",
    view: "plan",
    category: "sanitary",
    default_params: { width_cm: 50, depth_cm: 40 },
    param_schema: {
      width_cm: { type: "number", description: "Overall width in centimetres.", default: 50, min: 35, max: 80 },
      depth_cm: { type: "number", description: "Overall depth in centimetres.", default: 40, min: 30, max: 60 },
    },
    orientation_notes: "Insertion at fixture centre. Faucet sits toward −Y (wall side).",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.5, rx: 3 }),
        ellipse(0, 2, w * 0.34, d * 0.28, { sw: 1.25 }),
        circle(0, -d / 2 + 6, 2.2, { fill: "#111111", sw: 1 }),
        line(0, -d / 2 + 6, 0, -d / 2 + 12, { width: 1.25 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "sink_double",
    name: "Double lavatory",
    aliases: ["double vanity", "twin basin", "雙盆洗手台", "双盆洗手台", "雙洗手盆", "双洗手盆"],
    description: "Plan-view double lavatory vanity with two basins.",
    view: "plan",
    category: "sanitary",
    default_params: { width_cm: 120, depth_cm: 50 },
    param_schema: {
      width_cm: { type: "number", description: "Overall width in centimetres.", default: 120, min: 90, max: 180 },
      depth_cm: { type: "number", description: "Overall depth in centimetres.", default: 50, min: 40, max: 65 },
    },
    orientation_notes: "Insertion at vanity centre. Faucets sit toward −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.5, rx: 2 }),
        ellipse(-w / 4, 2, w * 0.16, d * 0.26, { sw: 1.25 }),
        ellipse(w / 4, 2, w * 0.16, d * 0.26, { sw: 1.25 }),
        circle(-w / 4, -d / 2 + 6, 2, { fill: "#111111", sw: 1 }),
        circle(w / 4, -d / 2 + 6, 2, { fill: "#111111", sw: 1 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "bathtub",
    name: "Bathtub",
    aliases: ["bath", "tub", "浴缸", "浴盆", "澡盆"],
    description: "Plan-view rectangular bathtub with inner well and drain.",
    view: "plan",
    category: "sanitary",
    default_params: { width_cm: 170, depth_cm: 75 },
    param_schema: {
      width_cm: { type: "number", description: "Tub length in centimetres.", default: 170, min: 120, max: 200 },
      depth_cm: { type: "number", description: "Tub width in centimetres.", default: 75, min: 70, max: 100 },
    },
    orientation_notes: "Insertion at tub centre. Long axis along X. Drain toward +X.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.75, rx: 8 }),
        rect(-w / 2 + 8, -d / 2 + 8, w - 16, d - 16, { sw: 1.25, rx: 6 }),
        circle(w / 2 - 18, 0, 3, { sw: 1.15 }),
        circle(-w / 2 + 16, 0, 2, { fill: "#111111", sw: 1 }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "shower",
    name: "Shower",
    aliases: ["shower stall", "shower tray", "淋浴間", "淋浴间", "淋浴房"],
    description: "Plan-view shower stall with tray, drain, and door swing.",
    view: "plan",
    category: "sanitary",
    default_params: { width_cm: 90, depth_cm: 90 },
    param_schema: {
      width_cm: { type: "number", description: "Stall width in centimetres.", default: 90, min: 70, max: 160 },
      depth_cm: { type: "number", description: "Stall depth in centimetres.", default: 90, min: 70, max: 160 },
    },
    orientation_notes: "Insertion at stall centre. Door typically on +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const inner = [
        rect(-w / 2, -d / 2, w, d, { sw: 1.75 }),
        line(-w / 2, d / 2, w / 2, d / 2, { width: 2.25 }),
        circle(0, 0, 3, { sw: 1.15 }),
        line(-w / 2 + 6, -d / 2 + 6, w / 2 - 6, d / 2 - 6, { stroke: STROKE_SECONDARY, width: 1, dash: "4 3" }),
        line(w / 2 - 6, -d / 2 + 6, -w / 2 + 6, d / 2 - 6, { stroke: STROKE_SECONDARY, width: 1, dash: "4 3" }),
      ].join("");
      return {
        inner,
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "kitchen_sink",
    name: "Kitchen sink",
    aliases: ["kitchen basin", "廚盆", "厨盆", "洗菜盆", "廚房水槽", "厨房水槽"],
    description: "Plan-view kitchen sink with bowl, drainboard option, and faucet.",
    view: "plan",
    category: "kitchen",
    default_params: { width_cm: 80, depth_cm: 50, bowls: 1 },
    param_schema: {
      width_cm: { type: "number", description: "Overall width in centimetres.", default: 80, min: 45, max: 140 },
      depth_cm: { type: "number", description: "Overall depth in centimetres.", default: 50, min: 40, max: 65 },
      bowls: { type: "integer", description: "Number of bowls (1 or 2).", default: 1, min: 1, max: 2 },
    },
    orientation_notes: "Insertion at sink centre. Faucet toward −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const bowls = num(params, "bowls");
      const parts = [rect(-w / 2, -d / 2, w, d, { sw: 1.5, rx: 2 })];
      if (bowls === 1) {
        parts.push(rect(-w / 2 + 8, -d / 2 + 10, w - 16, d - 18, { sw: 1.25, rx: 3 }));
        parts.push(circle(0, 4, 2.4, { sw: 1 }));
      } else {
        parts.push(rect(-w / 2 + 6, -d / 2 + 10, w / 2 - 10, d - 18, { sw: 1.25, rx: 3 }));
        parts.push(rect(4, -d / 2 + 10, w / 2 - 10, d - 18, { sw: 1.25, rx: 3 }));
        parts.push(circle(-w / 4, 4, 2.2, { sw: 1 }));
        parts.push(circle(w / 4, 4, 2.2, { sw: 1 }));
      }
      parts.push(circle(0, -d / 2 + 6, 2.2, { fill: "#111111", sw: 1 }));
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),

  defineSymbol({
    id: "cooktop",
    name: "Cooktop",
    aliases: ["hob", "range top", "爐具", "炉具", "瓦斯爐", "燃气灶", "煮食爐"],
    description: "Plan-view cooktop with burner rings.",
    view: "plan",
    category: "kitchen",
    default_params: { width_cm: 60, depth_cm: 52, burners: 4 },
    param_schema: {
      width_cm: { type: "number", description: "Cooktop width in centimetres.", default: 60, min: 30, max: 100 },
      depth_cm: { type: "number", description: "Cooktop depth in centimetres.", default: 52, min: 30, max: 70 },
      burners: { type: "integer", description: "Burner count (2 or 4).", default: 4, min: 2, max: 4 },
    },
    orientation_notes: "Insertion at appliance centre. Front edge faces +Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const burners = num(params, "burners");
      const parts = [rect(-w / 2, -d / 2, w, d, { sw: 1.75, rx: 2 })];
      const positions =
        burners === 2
          ? [
              [-w * 0.22, 0],
              [w * 0.22, 0],
            ]
          : [
              [-w * 0.22, -d * 0.2],
              [w * 0.22, -d * 0.2],
              [-w * 0.22, d * 0.2],
              [w * 0.22, d * 0.2],
            ];
      for (const [x, y] of positions) {
        parts.push(circle(x, y, Math.min(w, d) * 0.14, { sw: 1.25 }));
        parts.push(circle(x, y, Math.min(w, d) * 0.06, { stroke: STROKE_SECONDARY, sw: 1 }));
      }
      return {
        inner: parts.join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  }),
];
