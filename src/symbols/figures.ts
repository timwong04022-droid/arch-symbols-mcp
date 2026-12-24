import { FILL_LIGHT, LW, STROKE_SECONDARY, circle, line, polyline } from "../svg.js";

export type FigurePose = "stand" | "walk" | "sit" | "wheel" | "child" | "cycle";

function limb(x1: number, y1: number, x2: number, y2: number, width: number): string {
  return line(x1, y1, x2, y2, { width, cap: "round" });
}

function ground(h: number): string {
  return line(-h * 0.22, 0, h * 0.22, 0, { stroke: STROKE_SECONDARY, width: LW.thin });
}

function head(h: number, cx: number, cy: number, scale = 1): string {
  return circle(cx, cy, h * 0.065 * scale, { fill: FILL_LIGHT, sw: LW.medium });
}

function torso(points: Array<[number, number]>): string {
  return polyline(points, { fill: FILL_LIGHT, sw: LW.medium, close: true });
}

/** Original parametric elevation entourage. Height is overall figure height in cm. */
export function drawElevationFigure(h: number, pose: FigurePose): string {
  const limbW = Math.max(2.2, h * 0.038);
  const armW = Math.max(1.8, h * 0.03);
  const parts = [ground(h)];

  if (pose === "wheel") {
    const wheelR = h * 0.24;
    const wheelCy = -wheelR;
    parts.push(circle(h * 0.02, wheelCy, wheelR, { sw: LW.medium }));
    parts.push(circle(h * 0.02, wheelCy, wheelR * 0.18, { sw: LW.thin, stroke: STROKE_SECONDARY }));
    parts.push(circle(-h * 0.16, -h * 0.07, h * 0.055, { sw: LW.medium }));
    parts.push(line(-h * 0.16, -h * 0.12, h * 0.08, -h * 0.34, { width: LW.medium }));
    parts.push(torso([[-h * 0.08, -h * 0.72], [h * 0.1, -h * 0.72], [h * 0.12, -h * 0.4], [-h * 0.1, -h * 0.4]]));
    parts.push(line(-h * 0.1, -h * 0.4, h * 0.16, -h * 0.4, { width: limbW }));
    parts.push(line(h * 0.16, -h * 0.4, h * 0.16, -h * 0.22, { width: limbW }));
    parts.push(limb(h * 0.08, -h * 0.66, h * 0.2, -h * 0.5, armW));
    parts.push(head(h, 0.01 * h, -h * 0.84));
    parts.push(line(0, -h * 0.775, 0, -h * 0.72, { width: armW }));
    return parts.join("");
  }

  if (pose === "sit") {
    parts.push(polyline([[-h * 0.2, -h * 0.42], [h * 0.2, -h * 0.42], [h * 0.2, -h * 0.38], [-h * 0.2, -h * 0.38]], { fill: FILL_LIGHT, sw: LW.medium, close: true }));
    parts.push(line(-h * 0.16, -h * 0.38, -h * 0.16, 0, { width: LW.medium }));
    parts.push(line(h * 0.16, -h * 0.38, h * 0.16, 0, { width: LW.medium }));
    parts.push(torso([[-h * 0.1, -h * 0.78], [h * 0.1, -h * 0.78], [h * 0.11, -h * 0.46], [-h * 0.11, -h * 0.46]]));
    parts.push(limb(-h * 0.08, -h * 0.46, -h * 0.08, -h * 0.42, limbW));
    parts.push(limb(h * 0.02, -h * 0.44, h * 0.2, -h * 0.44, limbW));
    parts.push(limb(h * 0.2, -h * 0.44, h * 0.2, 0, limbW));
    parts.push(limb(-h * 0.1, -h * 0.72, -h * 0.2, -h * 0.5, armW));
    parts.push(limb(h * 0.1, -h * 0.72, h * 0.2, -h * 0.5, armW));
    parts.push(head(h, 0, -h * 0.9));
    parts.push(line(0, -h * 0.835, 0, -h * 0.78, { width: armW }));
    return parts.join("");
  }

  if (pose === "cycle") {
    const wr = h * 0.16;
    parts.push(circle(-h * 0.2, -wr, wr, { sw: LW.medium }));
    parts.push(circle(h * 0.22, -wr, wr, { sw: LW.medium }));
    parts.push(line(-h * 0.2, -wr, 0, -h * 0.42, { width: LW.medium }));
    parts.push(line(0, -h * 0.42, h * 0.22, -wr, { width: LW.medium }));
    parts.push(line(0, -h * 0.42, -h * 0.04, -h * 0.58, { width: LW.medium }));
    parts.push(line(-h * 0.1, -h * 0.58, h * 0.06, -h * 0.58, { width: LW.medium }));
    parts.push(line(h * 0.16, -h * 0.5, h * 0.22, -h * 0.62, { width: LW.medium }));
    parts.push(torso([[-h * 0.06, -h * 0.78], [h * 0.08, -h * 0.74], [h * 0.04, -h * 0.52], [-h * 0.08, -h * 0.54]]));
    parts.push(limb(-h * 0.02, -h * 0.52, -h * 0.08, -h * 0.34, limbW));
    parts.push(limb(-h * 0.08, -h * 0.34, 0.02 * h, -h * 0.42, limbW));
    parts.push(limb(h * 0.06, -h * 0.7, h * 0.18, -h * 0.58, armW));
    parts.push(head(h, 0.02 * h, -h * 0.88));
    return parts.join("");
  }

  const child = pose === "child";
  const headScale = child ? 1.15 : 1;
  const headR = h * 0.065 * headScale;
  const headCy = -h + headR;
  const shoulderY = -h * 0.8;
  const hipY = -h * 0.48;
  const shoulderW = h * 0.125;
  const hipW = h * 0.09;
  parts.push(torso([
    [-shoulderW, shoulderY],
    [shoulderW, shoulderY],
    [hipW, hipY],
    [-hipW, hipY],
  ]));
  parts.push(line(0, headCy + headR, 0, shoulderY, { width: armW }));
  parts.push(head(h, 0, headCy, headScale));

  if (pose === "walk") {
    parts.push(limb(-h * 0.02, hipY, -h * 0.12, 0, limbW));
    parts.push(limb(h * 0.02, hipY, h * 0.14, 0, limbW));
    parts.push(limb(-shoulderW, shoulderY + h * 0.02, -h * 0.16, -h * 0.52, armW));
    parts.push(limb(shoulderW, shoulderY + h * 0.02, h * 0.1, -h * 0.58, armW));
  } else {
    parts.push(limb(-h * 0.035, hipY, -h * 0.07, 0, limbW));
    parts.push(limb(h * 0.035, hipY, h * 0.07, 0, limbW));
    parts.push(limb(-shoulderW, shoulderY + h * 0.02, -h * 0.15, -h * 0.5, armW));
    parts.push(limb(shoulderW, shoulderY + h * 0.02, h * 0.15, -h * 0.5, armW));
  }

  if (child) {
    const ch = h * 0.62;
    const cHeadR = ch * 0.08;
    const cx = h * 0.28;
    parts.push(circle(cx, -ch + cHeadR, cHeadR, { fill: FILL_LIGHT, sw: LW.medium }));
    parts.push(torso([
      [cx - ch * 0.1, -ch * 0.78],
      [cx + ch * 0.1, -ch * 0.78],
      [cx + ch * 0.07, -ch * 0.46],
      [cx - ch * 0.07, -ch * 0.46],
    ]));
    parts.push(limb(cx - ch * 0.03, -ch * 0.46, cx - ch * 0.05, 0, Math.max(1.8, ch * 0.04)));
    parts.push(limb(cx + ch * 0.03, -ch * 0.46, cx + ch * 0.05, 0, Math.max(1.8, ch * 0.04)));
    parts.push(limb(cx - ch * 0.1, -ch * 0.74, cx - ch * 0.16, -ch * 0.5, Math.max(1.5, ch * 0.03)));
    parts.push(limb(cx + ch * 0.1, -ch * 0.74, cx + ch * 0.02, -h * 0.5, Math.max(1.5, ch * 0.03)));
  }

  return parts.join("");
}

export function figureBBox(h: number, pose: FigurePose): { minX: number; minY: number; maxX: number; maxY: number } {
  const extraX = pose === "child" ? h * 0.48 : pose === "cycle" || pose === "wheel" ? h * 0.42 : h * 0.28;
  return { minX: -extraX, minY: -h - 4, maxX: extraX, maxY: 6 };
}