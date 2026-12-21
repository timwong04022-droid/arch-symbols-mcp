import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";
import type {
  DimensionsCm,
  LocalManifest,
  LocalManifestEntry,
  PointCm,
  SymbolDefinition,
  SymbolRender,
  SymbolView,
} from "./types.js";

const VIEWS: SymbolView[] = ["plan", "elevation", "section", "axonometric", "annotation"];

function walkSvgFiles(dir: string): string[] {
  const out: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkSvgFiles(full));
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === ".svg") {
      out.push(full);
    }
  }
  return out;
}

function parseNumber(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const match = value.trim().match(/^([+-]?\d+(?:\.\d+)?)/);
  if (!match) return undefined;
  const num = Number(match[1]);
  return Number.isFinite(num) ? num : undefined;
}

export function parseSvgMetrics(svg: string): {
  viewBox: { minX: number; minY: number; width: number; height: number };
  inner: string;
} {
  const open = svg.match(/<svg\b([^>]*)>/i);
  if (!open) {
    throw new Error("Local file is not a valid SVG document.");
  }
  const attrs = open[1];
  const viewBoxMatch = attrs.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
  const width = parseNumber(attrs.match(/\bwidth\s*=\s*["']([^"']+)["']/i)?.[1]);
  const height = parseNumber(attrs.match(/\bheight\s*=\s*["']([^"']+)["']/i)?.[1]);

  let minX = 0;
  let minY = 0;
  let vbWidth = width ?? 100;
  let vbHeight = height ?? 100;
  if (viewBoxMatch) {
    const parts = viewBoxMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every((part) => Number.isFinite(part))) {
      minX = parts[0];
      minY = parts[1];
      vbWidth = parts[2];
      vbHeight = parts[3];
    }
  }

  const innerMatch = svg.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
  const inner = sanitizeSvgFragment(innerMatch?.[1] ?? "");
  return { viewBox: { minX, minY, width: vbWidth, height: vbHeight }, inner };
}

export function sanitizeSvgFragment(fragment: string): string {
  return fragment
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function slugFromFile(file: string, root: string): string {
  const rel = relative(root, file).replaceAll("\\", "/");
  return rel
    .replace(/\.svg$/i, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

function asView(value: string | undefined): SymbolView {
  return VIEWS.includes(value as SymbolView) ? (value as SymbolView) : "plan";
}

function loadManifest(dir: string): Map<string, LocalManifestEntry> {
  const map = new Map<string, LocalManifestEntry>();
  const manifestPath = join(dir, "manifest.json");
  try {
    const raw = JSON.parse(readFileSync(manifestPath, "utf8")) as LocalManifest;
    for (const entry of raw.symbols ?? []) {
      if (entry?.file) {
        map.set(entry.file.replaceAll("\\", "/"), entry);
        map.set(basename(entry.file), entry);
      }
    }
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code !== "ENOENT") {
      console.error(`arch-symbols-mcp: could not read local manifest: ${err.message}`);
    }
  }
  return map;
}

function renderLocal(svgText: string, insertion: PointCm): (params: Record<string, unknown>) => SymbolRender {
  const metrics = parseSvgMetrics(svgText);
  const { minX, minY, width, height } = metrics.viewBox;
  return () => ({
    inner: `<g transform="translate(${-insertion.x} ${-insertion.y})"><svg x="${minX}" y="${minY}" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}" overflow="visible">${metrics.inner}</svg></g>`,
    bbox: {
      minX: minX - insertion.x,
      minY: minY - insertion.y,
      maxX: minX - insertion.x + width,
      maxY: minY - insertion.y + height,
    },
    dimensions_cm: { width, depth: height },
    insertion_point: { x: 0, y: 0 },
    params: {},
  });
}

export function loadLocalSymbols(dirPath: string): SymbolDefinition[] {
  const dir = resolve(dirPath);
  const stats = statSync(dir);
  if (!stats.isDirectory()) {
    throw new Error(`Local symbol path is not a directory: ${dir}`);
  }

  const manifest = loadManifest(dir);
  const files = walkSvgFiles(dir);
  const usedIds = new Set<string>();
  const symbols: SymbolDefinition[] = [];

  for (const file of files) {
    const rel = relative(dir, file).replaceAll("\\", "/");
    const meta = manifest.get(rel) ?? manifest.get(basename(file));
    let id = (meta?.id ?? slugFromFile(file, dir)).trim();
    if (!id) id = slugFromFile(file, dir);
    if (usedIds.has(id)) {
      id = `${id}_${usedIds.size}`;
    }
    usedIds.add(id);

    const svgText = readFileSync(file, "utf8");
    let metrics;
    try {
      metrics = parseSvgMetrics(svgText);
    } catch (error) {
      console.error(`arch-symbols-mcp: skipping ${rel}: ${(error as Error).message}`);
      continue;
    }

    const dimensions: DimensionsCm = meta?.dimensions_cm ?? {
      width: metrics.viewBox.width,
      depth: metrics.viewBox.height,
    };
    const insertion = meta?.insertion_point ?? { x: 0, y: 0 };
    const name = meta?.name ?? basename(file, ".svg");

    symbols.push({
      id,
      name,
      aliases: meta?.aliases ?? [name],
      description: meta?.description ?? `Local SVG symbol loaded from ${rel}.`,
      view: asView(meta?.view),
      category: meta?.category ?? "local",
      default_params: {},
      param_schema: {},
      dimensions_cm: dimensions,
      insertion_point: insertion,
      orientation_notes:
        meta?.orientation_notes ??
        "Local SVG; 1 unit is treated as 1 cm when the artwork was authored that way. Insertion defaults to the SVG origin unless manifest.json overrides it.",
      source: "local",
      attribution: meta?.attribution,
      license: meta?.license,
      render: renderLocal(svgText, insertion),
    });
  }

  return symbols;
}

export function resolveLocalDir(cliDir?: string): string | undefined {
  const fromCli = cliDir?.trim();
  if (fromCli) return fromCli;
  const fromEnv = process.env.ARCH_SYMBOLS_LOCAL_DIR?.trim();
  return fromEnv || undefined;
}
