import { LW, STROKE, STROKE_CUT, line, n, polyline } from "./svg.js";

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = Math.sin(Math.PI / 6);

export function iso(x: number, y: number, z: number): { x: number; y: number } {
  return {
    x: (x - y) * COS30,
    y: (x + y) * SIN30 - z,
  };
}

export function isoLine(
  a: [number, number, number],
  b: [number, number, number],
  opts: { stroke?: string; width?: number; dash?: string } = {},
): string {
  const p = iso(...a);
  const q = iso(...b);
  return line(p.x, p.y, q.x, q.y, opts);
}

export function isoBox(width: number, depth: number, height: number, origin: [number, number, number] = [0, 0, 0]): string {
  const [ox, oy, oz] = origin;
  const p = (x: number, y: number, z: number) => iso(ox + x, oy + y, oz + z);
  const corners = {
    a: p(0, 0, 0),
    b: p(width, 0, 0),
    c: p(width, depth, 0),
    d: p(0, depth, 0),
    e: p(0, 0, height),
    f: p(width, 0, height),
    g: p(width, depth, height),
    h: p(0, depth, height),
  };
  const edge = (u: { x: number; y: number }, v: { x: number; y: number }, cut = false) =>
    line(u.x, u.y, v.x, v.y, { stroke: cut ? STROKE_CUT : STROKE, width: cut ? LW.cut : LW.medium });
  return [
    edge(corners.a, corners.b),
    edge(corners.b, corners.c),
    edge(corners.c, corners.d),
    edge(corners.d, corners.a),
    edge(corners.e, corners.f),
    edge(corners.f, corners.g),
    edge(corners.g, corners.h),
    edge(corners.h, corners.e),
    edge(corners.a, corners.e),
    edge(corners.b, corners.f),
    edge(corners.c, corners.g),
    edge(corners.d, corners.h),
  ].join("");
}

export function isoBBox(width: number, depth: number, height: number): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} {
  const pts = [
    iso(0, 0, 0),
    iso(width, 0, 0),
    iso(width, depth, 0),
    iso(0, depth, 0),
    iso(0, 0, height),
    iso(width, 0, height),
    iso(width, depth, height),
    iso(0, depth, height),
  ];
  return {
    minX: Math.min(...pts.map((p) => p.x)) - 4,
    minY: Math.min(...pts.map((p) => p.y)) - 4,
    maxX: Math.max(...pts.map((p) => p.x)) + 4,
    maxY: Math.max(...pts.map((p) => p.y)) + 4,
  };
}

export function isoPolygon(points: Array<[number, number, number]>, close = true): string {
  return polyline(
    points.map(([x, y, z]) => {
      const p = iso(x, y, z);
      return [p.x, p.y] as [number, number];
    }),
    { close },
  );
}

export function isoLabel(x: number, y: number, z: number): string {
  const p = iso(x, y, z);
  return `${n(p.x)},${n(p.y)}`;
}
