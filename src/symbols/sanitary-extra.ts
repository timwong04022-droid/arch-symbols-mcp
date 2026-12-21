import { num } from "../params.js";
import { LW, STROKE_SECONDARY, bboxFromSize, circle, ellipse, line, rect, turningCircle } from "../svg.js";
import { defineSymbol } from "./define.js";
import { dim } from "./helpers.js";

export const extraSanitarySymbols = [
  fixture("toilet_wallhung", "Wall-hung WC", ["wall hung toilet", "壁掛馬桶", "壁挂马桶"], "sanitary", 38, 55, (w, d) =>
    [rect(-w / 2, -d / 2, w, 12), ellipse(0, 6, w * 0.4, d * 0.32)].join(""),
  ),
  fixture("urinal", "Urinal", ["urinal", "小便斗", "小便器"], "sanitary", 40, 35, (w, d) =>
    [rect(-w / 2, -d / 2, w, d, { rx: 6 }), ellipse(0, 2, w * 0.28, d * 0.28)].join(""),
  ),
  fixture("bidet", "Bidet", ["bidet", "下身盆", "淨身盆", "净身盆"], "sanitary", 38, 60, (w, d) =>
    [ellipse(0, 0, w * 0.45, d * 0.42), circle(0, -d * 0.28, 2.2, { fill: "#1a1a1a" })].join(""),
  ),
  fixture("sink_corner", "Corner basin", ["corner sink", "轉角洗手盆", "转角洗手盆"], "sanitary", 45, 45, (w, d) =>
    [rect(-w / 2, -d / 2, w, d), ellipse(0, 2, w * 0.28, d * 0.28)].join(""),
  ),
  fixture("sink_pedestal", "Pedestal basin", ["pedestal sink", "柱盆", "立柱盆"], "sanitary", 55, 45, (w, d) =>
    [ellipse(0, 0, w / 2, d / 2), circle(0, 0, 6, { stroke: STROKE_SECONDARY, sw: LW.thin })].join(""),
  ),
  fixture("sink_vanity", "Vanity basin", ["vanity", "浴櫃盆", "浴室柜"], "sanitary", 80, 50, (w, d) =>
    [rect(-w / 2, -d / 2, w, d), ellipse(0, 2, 18, 12), circle(0, -d / 2 + 6, 2, { fill: "#1a1a1a" })].join(""),
  ),
  fixture("bathtub_freestanding", "Freestanding tub", ["freestanding bath", "獨立浴缸", "独立浴缸"], "sanitary", 170, 80, (w, d) =>
    [ellipse(0, 0, w / 2, d / 2), ellipse(0, 0, w / 2 - 8, d / 2 - 8, { stroke: STROKE_SECONDARY, sw: LW.thin })].join(""),
  ),
  fixture("bathtub_corner", "Corner tub", ["corner bath", "轉角浴缸", "转角浴缸"], "sanitary", 140, 140, (w, d) =>
    [rect(-w / 2, -d / 2, w, d, { rx: 20 }), rect(-w / 2 + 10, -d / 2 + 10, w - 20, d - 20, { rx: 16 })].join(""),
  ),
  fixture("shower_rect", "Rectangular shower", ["rect shower", "長形淋浴間", "长形淋浴间"], "sanitary", 80, 120, (w, d) =>
    [rect(-w / 2, -d / 2, w, d), circle(0, 0, 3), line(-w / 2, d / 2, w / 2, d / 2, { width: LW.cut })].join(""),
  ),
  fixture("shower_quadrant", "Quadrant shower", ["quadrant shower", "扇形淋浴間", "扇形淋浴间"], "sanitary", 90, 90, (w) =>
    [line(-w / 2, w / 2, -w / 2, -w / 2), line(-w / 2, -w / 2, w / 2, -w / 2), ellipse( -w / 2, -w / 2, w, w)].join(""),
  ),
  fixture("shower_walkin", "Walk-in shower", ["walk-in shower", "開放淋浴", "开放淋浴"], "sanitary", 100, 140, (w, d) =>
    [line(-w / 2, -d / 2, -w / 2, d / 2), line(-w / 2, -d / 2, w / 2, -d / 2), line(w / 2, -d / 2, w / 2, d / 2), circle(0, 0, 3), line(-w / 2, d / 2, w / 2, d / 2, { stroke: STROKE_SECONDARY, width: LW.thin, dash: "5 3" })].join(""),
  ),
  defineSymbol({
    id: "toilet_accessible",
    name: "Accessible WC",
    aliases: ["accessible toilet", "無障礙馬桶", "无障碍马桶", "輪椅廁所"],
    description: "Plan-view accessible WC with 150 cm turning circle and grab-bar zone.",
    view: "plan",
    category: "sanitary",
    default_params: { width_cm: 40, depth_cm: 70 },
    param_schema: {
      width_cm: dim(40, 36, 50, "WC width."),
      depth_cm: dim(70, 60, 85, "WC depth."),
    },
    orientation_notes: "Insertion at WC centre. 150 cm turning circle is centred in front of the fixture.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return {
        inner: [rect(-w / 2, -d / 2, w, 16), ellipse(0, 8, 16, 22), turningCircle(0, 40, 150), line(-30, -10, -30, 30, { width: LW.medium }), line(30, -10, 30, 30, { width: LW.medium })].join(""),
        bbox: bboxFromSize(-80, -d / 2 - 4, 160, 160),
        dimensions_cm: { width: 150, depth: 150 },
      };
    },
  }),
  defineSymbol({
    id: "grab_bar",
    name: "Grab bar",
    aliases: ["grab rail", "扶手", "無障礙扶手", "无障碍扶手"],
    description: "Plan-view accessibility grab bar.",
    view: "plan",
    category: "sanitary",
    default_params: { length_cm: 60 },
    param_schema: { length_cm: dim(60, 30, 120, "Bar length.") },
    orientation_notes: "Insertion at bar centre. Bar runs along X.",
    draw: (params) => {
      const l = num(params, "length_cm");
      return {
        inner: [line(-l / 2, 0, l / 2, 0, { width: LW.cut }), circle(-l / 2, 0, 2.5), circle(l / 2, 0, 2.5)].join(""),
        bbox: bboxFromSize(-l / 2 - 4, -4, l + 8, 8),
        dimensions_cm: { width: l, depth: 6 },
      };
    },
  }),
  fixture("washer", "Washer", ["washing machine", "洗衣機", "洗衣机"], "laundry", 60, 60, (w, d) =>
    [rect(-w / 2, -d / 2, w, d), circle(0, 2, Math.min(w, d) * 0.28)].join(""),
  ),
  fixture("dryer", "Dryer", ["tumble dryer", "乾衣機", "干衣机"], "laundry", 60, 60, (w, d) =>
    [rect(-w / 2, -d / 2, w, d), circle(0, 2, Math.min(w, d) * 0.26), line(-8, -d / 2 + 8, 8, -d / 2 + 8)].join(""),
  ),
  fixture("laundry_stacked", "Stacked laundry", ["washer dryer stack", "洗衣乾衣疊機", "洗烘叠放"], "laundry", 60, 65, (w, d) =>
    [rect(-w / 2, -d / 2, w, d), line(-w / 2, 0, w / 2, 0), circle(0, -d / 4, 10), circle(0, d / 4, 10)].join(""),
  ),
];

function fixture(
  id: string,
  name: string,
  aliases: string[],
  category: string,
  width: number,
  depth: number,
  extra: (w: number, d: number) => string,
) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `Plan-view ${name.toLowerCase()}.`,
    view: "plan",
    category,
    default_params: { width_cm: width, depth_cm: depth },
    param_schema: {
      width_cm: dim(width, Math.max(20, width * 0.6), width * 1.6, "Overall width."),
      depth_cm: dim(depth, Math.max(20, depth * 0.6), depth * 1.6, "Overall depth."),
    },
    orientation_notes: "Insertion at fixture centre. Wall side faces −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      return {
        inner: extra(w, d),
        bbox: bboxFromSize(-w / 2 - 2, -d / 2 - 2, w + 4, d + 4),
        dimensions_cm: { width: w, depth: d },
      };
    },
  });
}
