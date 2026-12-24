import { num } from "../params.js";
import { LW, STROKE_CUT, STROKE_SECONDARY, bboxFromSize, circle, hatchRect, line, rect, text } from "../svg.js";
import { defineSymbol } from "./define.js";
import { drawElevationFigure, figureBBox } from "./figures.js";
import { dim } from "./helpers.js";

export const sectionSymbols = [
  defineSymbol({
    id: "stair_section",
    name: "Stair flight (section)",
    aliases: ["stair section", "樓梯剖面", "楼梯剖面"],
    description: "Section through a stair flight with slab, risers, landing, and handrail.",
    view: "section",
    category: "circulation",
    default_params: { num_risers: 10, riser_cm: 17.5, tread_cm: 26 },
    param_schema: {
      num_risers: { type: "integer", description: "Riser count.", default: 10, min: 3, max: 18 },
      riser_cm: dim(17.5, 15, 20, "Riser height."),
      tread_cm: dim(26, 22, 32, "Tread going."),
    },
    orientation_notes: "Insertion at the bottom nosing. Flight rises toward +X and −Y.",
    draw: (params) => {
      const nRisers = num(params, "num_risers");
      const r = num(params, "riser_cm");
      const t = num(params, "tread_cm");
      const parts: string[] = [];
      let x = 0;
      let y = 0;
      for (let i = 0; i < nRisers; i += 1) {
        parts.push(line(x, y, x, y - r, { stroke: STROKE_CUT, width: LW.cut }));
        parts.push(line(x, y - r, x + t, y - r, { stroke: STROKE_CUT, width: LW.cut }));
        x += t;
        y -= r;
      }
      parts.push(line(0, 8, x, y + 8, { stroke: STROKE_SECONDARY, width: LW.thin }));
      parts.push(line(10, -90, x - 10, y - 90, { width: LW.medium }));
      parts.push(rect(x, y, 90, 16, { stroke: STROKE_CUT, sw: LW.cut, fill: "#f4f4f4" }));
      return { inner: parts.join(""), bbox: bboxFromSize(-4, y - 100, x + 100, 110 - y), dimensions_cm: { width: x + 90, depth: nRisers * r } };
    },
  }),
  defineSymbol({
    id: "ramp_section",
    name: "Ramp (section)",
    aliases: ["ramp section", "坡道剖面"],
    description: "Section through a ramp with slope indication.",
    view: "section",
    category: "circulation",
    default_params: { length_cm: 360, rise_cm: 30 },
    param_schema: { length_cm: dim(360, 120, 800, "Ramp length."), rise_cm: dim(30, 10, 80, "Total rise.") },
    orientation_notes: "Insertion at the low end. Ramp rises toward +X and −Y.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const rise = num(params, "rise_cm");
      return {
        inner: [line(0, 0, l, -rise, { stroke: STROKE_CUT, width: LW.cut }), line(0, 12, l, -rise + 12), text(l / 2, -rise / 2 - 10, `${Math.round((rise / l) * 100)}%`, { size: 9 })].join(""),
        bbox: bboxFromSize(-4, -rise - 16, l + 8, rise + 32),
        dimensions_cm: { width: l, depth: rise },
      };
    },
  }),
  defineSymbol({
    id: "elevator_shaft_section",
    name: "Elevator shaft (section)",
    aliases: ["lift shaft section", "電梯井剖面", "电梯井剖面"],
    description: "Section through an elevator shaft and cab.",
    view: "section",
    category: "circulation",
    default_params: { width_cm: 180, height_cm: 320 },
    param_schema: { width_cm: dim(180, 140, 280, "Shaft width."), height_cm: dim(320, 240, 500, "Shown shaft height.") },
    orientation_notes: "Insertion at shaft centre on the lower floor line.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const h = num(params, "height_cm");
      return {
        inner: [rect(-w / 2, -h, w, h, { stroke: STROKE_CUT, sw: LW.cut }), rect(-w / 2 + 12, -h * 0.55, w - 24, 90), line(-w / 2, 0, w / 2, 0, { stroke: STROKE_CUT, width: LW.cut })].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -h - 2, w + 4, h + 6),
        dimensions_cm: { width: w, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "wall_section",
    name: "Insulated wall (section)",
    aliases: ["wall section", "牆剖面", "墙剖面"],
    description: "Cut wall with insulation hatch.",
    view: "section",
    category: "structure",
    default_params: { thickness_cm: 25, height_cm: 280 },
    param_schema: { thickness_cm: dim(25, 12, 50, "Wall thickness."), height_cm: dim(280, 200, 400, "Shown height.") },
    orientation_notes: "Insertion at the base centre. Height rises toward −Y.",
    draw: (params) => {
      const t = num(params, "thickness_cm");
      const h = num(params, "height_cm");
      return {
        inner: [rect(-t / 2, -h, t, h, { stroke: STROKE_CUT, sw: LW.cut }), hatchRect(-t / 2 + 4, -h + 4, t - 8, h - 8)].join(""),
        bbox: bboxFromSize(-t / 2 - 2, -h - 2, t + 4, h + 6),
        dimensions_cm: { width: t, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "slab_beam_section",
    name: "Floor slab and beam (section)",
    aliases: ["slab section", "樓板剖面", "楼板剖面"],
    description: "Section through a floor slab and downstand beam.",
    view: "section",
    category: "structure",
    default_params: { span_cm: 240, slab_cm: 15, beam_cm: 40 },
    param_schema: { span_cm: dim(240, 120, 500, "Shown span."), slab_cm: dim(15, 10, 30, "Slab thickness."), beam_cm: dim(40, 25, 80, "Beam depth.") },
    orientation_notes: "Insertion at midspan on the slab soffit.",
    draw: (params) => {
      const span = num(params, "span_cm");
      const slab = num(params, "slab_cm");
      const beam = num(params, "beam_cm");
      return {
        inner: [rect(-span / 2, -slab, span, slab, { stroke: STROKE_CUT, sw: LW.cut, fill: "#f4f4f4" }), rect(-20, 0, 40, beam, { stroke: STROKE_CUT, sw: LW.cut, fill: "#f4f4f4" }), hatchRect(-span / 2, -slab, span, slab, 5)].join(""),
        bbox: bboxFromSize(-span / 2 - 2, -slab - 2, span + 4, slab + beam + 4),
        dimensions_cm: { width: span, depth: slab + beam },
      };
    },
  }),
  defineSymbol({
    id: "footing_section",
    name: "Foundation footing (section)",
    aliases: ["footing", "基礎剖面", "基础剖面", "基腳"],
    description: "Section through a pad footing and stem.",
    view: "section",
    category: "structure",
    default_params: { width_cm: 120, depth_cm: 40, stem_cm: 30 },
    param_schema: { width_cm: dim(120, 60, 240, "Footing width."), depth_cm: dim(40, 25, 80, "Footing depth."), stem_cm: dim(30, 20, 50, "Stem width.") },
    orientation_notes: "Insertion at footing centre on the underside.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const d = num(params, "depth_cm");
      const s = num(params, "stem_cm");
      return {
        inner: [rect(-w / 2, -d, w, d, { stroke: STROKE_CUT, sw: LW.cut, fill: "#f4f4f4" }), rect(-s / 2, -d - 60, s, 60, { stroke: STROKE_CUT, sw: LW.cut }), hatchRect(-w / 2, -d, w, d)].join(""),
        bbox: bboxFromSize(-w / 2 - 2, -d - 64, w + 4, d + 68),
        dimensions_cm: { width: w, depth: d + 60 },
      };
    },
  }),
  defineSymbol({
    id: "roof_truss_section",
    name: "Pitched roof (section)",
    aliases: ["roof section", "屋架剖面", "坡屋頂剖面"],
    description: "Section through a pitched roof with rafters.",
    view: "section",
    category: "structure",
    default_params: { span_cm: 400, rise_cm: 120 },
    param_schema: { span_cm: dim(400, 200, 800, "Span."), rise_cm: dim(120, 40, 250, "Rise.") },
    orientation_notes: "Insertion at midspan on the wall plate line.",
    draw: (params) => {
      const span = num(params, "span_cm");
      const rise = num(params, "rise_cm");
      return {
        inner: [line(-span / 2, 0, 0, -rise, { stroke: STROKE_CUT, width: LW.cut }), line(span / 2, 0, 0, -rise, { stroke: STROKE_CUT, width: LW.cut }), line(-span / 2, 0, span / 2, 0), line(0, -rise, 0, 0, { stroke: STROKE_SECONDARY, width: LW.thin })].join(""),
        bbox: bboxFromSize(-span / 2 - 4, -rise - 4, span + 8, rise + 10),
        dimensions_cm: { width: span, depth: rise },
      };
    },
  }),
  defineSymbol({
    id: "skylight_section",
    name: "Skylight (section)",
    aliases: ["skylight section", "天窗剖面"],
    description: "Section through a roof skylight.",
    view: "section",
    category: "windows",
    default_params: { width_cm: 80, curb_cm: 20 },
    param_schema: { width_cm: dim(80, 40, 160, "Skylight width."), curb_cm: dim(20, 10, 40, "Curb height.") },
    orientation_notes: "Insertion at skylight centre on the roof line.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const c = num(params, "curb_cm");
      return {
        inner: [line(-w, 0, -w / 2, 0, { stroke: STROKE_CUT, width: LW.cut }), line(w / 2, 0, w, 0, { stroke: STROKE_CUT, width: LW.cut }), rect(-w / 2, -c, w, c), line(-w / 2, -c, w / 2, -c - 8)].join(""),
        bbox: bboxFromSize(-w - 2, -c - 12, w * 2 + 4, c + 16),
        dimensions_cm: { width: w, depth: c },
      };
    },
  }),
  defineSymbol({
    id: "opening_section",
    name: "Wall opening (section)",
    aliases: ["opening section", "門窗洞剖面", "门窗洞剖面"],
    description: "Section through a cut door or window opening in a wall.",
    view: "section",
    category: "structure",
    default_params: { wall_cm: 20, opening_cm: 210, head_cm: 30 },
    param_schema: { wall_cm: dim(20, 12, 40, "Wall thickness."), opening_cm: dim(210, 80, 280, "Opening height."), head_cm: dim(30, 15, 60, "Head depth.") },
    orientation_notes: "Insertion at opening centre on the floor line.",
    draw: (params) => {
      const t = num(params, "wall_cm");
      const h = num(params, "opening_cm");
      const head = num(params, "head_cm");
      return {
        inner: [rect(-t / 2, -h - head, t, head, { stroke: STROKE_CUT, sw: LW.cut, fill: "#f4f4f4" }), line(-t / 2, 0, t / 2, 0, { stroke: STROKE_CUT, width: LW.cut }), line(-t / 2, -h, -t / 2, 0), line(t / 2, -h, t / 2, 0)].join(""),
        bbox: bboxFromSize(-t / 2 - 2, -h - head - 2, t + 4, h + head + 6),
        dimensions_cm: { width: t, depth: h + head },
      };
    },
  }),
  profile("toilet_section", "WC (section)", ["toilet section", "馬桶剖面", "马桶剖面"], 70, 80, "sanitary"),
  profile("bathtub_section", "Bathtub (section)", ["tub section", "浴缸剖面"], 75, 55, "sanitary"),
  defineSymbol({
    id: "counter_section",
    name: "Kitchen counter (section)",
    aliases: ["counter section", "廚櫃剖面", "橱柜剖面"],
    description: "Section through a kitchen counter and upper cabinet.",
    view: "section",
    category: "kitchen",
    default_params: { depth_cm: 60, counter_cm: 90, upper_cm: 70 },
    param_schema: { depth_cm: dim(60, 50, 70, "Counter depth."), counter_cm: dim(90, 85, 95, "Counter height."), upper_cm: dim(70, 50, 90, "Upper cabinet height.") },
    orientation_notes: "Insertion at the front of the base cabinet on the floor. Wall is toward −X.",
    draw: (params) => {
      const d = num(params, "depth_cm");
      const c = num(params, "counter_cm");
      const u = num(params, "upper_cm");
      return {
        inner: [rect(0, -c, d, c), rect(0, -c, d, 4, { fill: "#f4f4f4" }), rect(d - 35, -c - 60 - u, 35, u)].join(""),
        bbox: bboxFromSize(-2, -c - 60 - u - 2, d + 6, c + 60 + u + 6),
        dimensions_cm: { width: d, depth: c + 60 + u },
      };
    },
  }),
  profile("bed_section", "Bed (section)", ["bed section", "床剖面"], 200, 55, "furniture"),
  profile("sofa_section", "Sofa (section)", ["sofa section", "沙發剖面", "沙发剖面"], 90, 80, "furniture"),
  defineSymbol({
    id: "desk_section",
    name: "Desk and chair (section)",
    aliases: ["desk section", "書桌剖面", "书桌剖面"],
    description: "Section through a desk and chair.",
    view: "section",
    category: "furniture",
    default_params: { depth_cm: 70 },
    param_schema: { depth_cm: dim(70, 50, 90, "Desk depth.") },
    orientation_notes: "Insertion at desk front on the floor.",
    draw: (params) => {
      const d = num(params, "depth_cm");
      return {
        inner: [rect(0, -75, d, 4), line(6, -71, 6, 0), line(d - 6, -71, d - 6, 0), rect(d + 20, -45, 40, 4), line(d + 24, -41, d + 24, 0), line(d + 56, -75, d + 56, -45)].join(""),
        bbox: bboxFromSize(-2, -80, d + 64, 84),
        dimensions_cm: { width: d + 60, depth: 75 },
      };
    },
  }),
  defineSymbol({
    id: "figure_section",
    name: "Scale figure (section)",
    aliases: ["section figure", "people", "person", "剖面人物", "比例人剖面"],
    description: "Section/elevation scale figure with head, torso, and limbs.",
    view: "section",
    category: "scale",
    default_params: { height_cm: 175 },
    param_schema: { height_cm: dim(175, 90, 210, "Height.") },
    orientation_notes: "Insertion at the feet. Head rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      const box = figureBBox(h, "stand");
      return {
        inner: drawElevationFigure(h, "stand"),
        bbox: box,
        dimensions_cm: { width: 30, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "car_section",
    name: "Car (section)",
    aliases: ["car section", "汽車剖面", "汽车剖面"],
    description: "Simplified car profile for sections.",
    view: "section",
    category: "site",
    default_params: { length_cm: 450, height_cm: 150 },
    param_schema: { length_cm: dim(450, 300, 600, "Length."), height_cm: dim(150, 120, 190, "Height.") },
    orientation_notes: "Insertion at mid-wheelbase on grade.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const h = num(params, "height_cm");
      return {
        inner: [rect(-l / 2, -h * 0.55, l, h * 0.4, { rx: 8 }), circle(-l * 0.28, -18, 18), circle(l * 0.28, -18, 18)].join(""),
        bbox: bboxFromSize(-l / 2 - 2, -h - 2, l + 4, h + 6),
        dimensions_cm: { width: l, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "tree_section",
    name: "Tree (section)",
    aliases: ["tree section", "樹剖面", "树剖面"],
    description: "Simplified tree profile for sections.",
    view: "section",
    category: "site",
    default_params: { height_cm: 600 },
    param_schema: { height_cm: dim(600, 150, 1500, "Height.") },
    orientation_notes: "Insertion at the trunk base. Canopy rises toward −Y.",
    draw: (params) => {
      const h = num(params, "height_cm");
      return {
        inner: [rect(-8, -h * 0.35, 16, h * 0.35), circle(0, -h * 0.62, h * 0.28)].join(""),
        bbox: bboxFromSize(-h * 0.3, -h - 2, h * 0.6, h + 6),
        dimensions_cm: { width: h * 0.5, depth: h },
      };
    },
  }),
  defineSymbol({
    id: "ground_hatch",
    name: "Ground-line hatch",
    aliases: ["earth hatch", "地面剖線", "地面剖线"],
    description: "Ground line with earth hatch.",
    view: "section",
    category: "annotation",
    default_params: { length_cm: 200 },
    param_schema: { length_cm: dim(200, 40, 600, "Ground line length.") },
    orientation_notes: "Insertion at the left end of the ground line.",
    draw: (params) => {
      const l = num(params, "length_cm");
      const parts = [line(0, 0, l, 0, { stroke: STROKE_CUT, width: LW.cut })];
      for (let x = 0; x < l; x += 10) parts.push(line(x, 0, x - 8, 12, { stroke: STROKE_SECONDARY, width: LW.thin }));
      return { inner: parts.join(""), bbox: bboxFromSize(-10, -2, l + 14, 16), dimensions_cm: { width: l, depth: 12 } };
    },
  }),
  defineSymbol({
    id: "datum_section",
    name: "Section datum marker",
    aliases: ["section datum", "剖面基準", "剖面基准"],
    description: "Datum marker for section drawings.",
    view: "section",
    category: "annotation",
    default_params: { label: "±0.000" },
    param_schema: { label: { type: "string", description: "Level text.", default: "±0.000" } },
    orientation_notes: "Insertion at the level line.",
    draw: (params) => ({
      inner: [line(-24, 0, 24, 0, { stroke: STROKE_CUT, width: LW.cut }), text(28, -8, String(params.label), { size: 9, anchor: "start" })].join(""),
      bbox: bboxFromSize(-26, -16, 90, 20),
      dimensions_cm: { width: 80, depth: 12 },
    }),
  }),
];

function profile(id: string, name: string, aliases: string[], width: number, height: number, category: string) {
  return defineSymbol({
    id,
    name,
    aliases,
    description: `${name}.`,
    view: "section",
    category,
    default_params: { width_cm: width, height_cm: height },
    param_schema: { width_cm: dim(width, width * 0.6, width * 1.5, "Width."), height_cm: dim(height, height * 0.6, height * 1.5, "Height.") },
    orientation_notes: "Insertion at the base centre. Height rises toward −Y.",
    draw: (params) => {
      const w = num(params, "width_cm");
      const h = num(params, "height_cm");
      return {
        inner: [rect(-w / 2, -h, w, h), line(-w / 2 - 8, 0, w / 2 + 8, 0, { stroke: STROKE_SECONDARY, width: LW.thin })].join(""),
        bbox: bboxFromSize(-w / 2 - 10, -h - 2, w + 20, h + 6),
        dimensions_cm: { width: w, depth: h },
      };
    },
  });
}
