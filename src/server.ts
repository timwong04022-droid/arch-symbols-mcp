import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { composeSvg } from "./compose.js";
import { ParamError } from "./params.js";
import { listCategories, renderSymbol, SymbolRegistry } from "./registry.js";
import { searchSymbols } from "./search.js";
import type { SymbolView } from "./types.js";

const viewSchema = z.enum(["plan", "elevation", "section", "axonometric", "annotation"]);
const sourceSchema = z.enum(["builtin", "local", "all"]);

function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function errorResult(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true as const,
  };
}

export function createServer(registry: SymbolRegistry): McpServer {
  const server = new McpServer({
    name: "arch-symbols-mcp",
    version: "1.0.0",
  });

  server.registerTool(
    "list_categories",
    {
      title: "List symbol categories",
      description:
        "Overview of architectural symbol categories, views, and counts for built-in and loaded local symbols. Units: 1 SVG unit = 1 cm.",
      inputSchema: {},
    },
    async () => jsonResult(listCategories(registry)),
  );

  server.registerTool(
    "search_symbols",
    {
      title: "Search symbols",
      description:
        "Search or filter symbols by query (id, name, English/Chinese aliases, description), optional category, view, and source. Returns compact metadata without SVG markup.",
      inputSchema: {
        query: z.string().optional().describe("Free-text query matching id, name, aliases (EN/ZH), or description."),
        category: z.string().optional().describe("Category filter, e.g. doors, windows, furniture."),
        view: viewSchema.optional().describe("Drawing view filter."),
        source: sourceSchema.optional().describe("builtin, local, or all. Default all."),
        limit: z.number().int().min(1).max(100).optional().describe("Maximum hits to return. Default 25."),
      },
    },
    async ({ query, category, view, source, limit }) => {
      try {
        const results = searchSymbols(registry, {
          query,
          category,
          view: view as SymbolView | undefined,
          source,
          limit,
        });
        return jsonResult({ count: results.length, results });
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  server.registerTool(
    "get_symbol",
    {
      title: "Get symbol",
      description:
        "Retrieve one symbol by id with optional parameter overrides. Returns computed dimensions in cm, insertion point, orientation notes, and standalone SVG markup.",
      inputSchema: {
        id: z.string().describe("Symbol id from search_symbols, e.g. door_single or toilet."),
        params: z.record(z.unknown()).optional().describe("Optional parameter overrides matching the symbol param_schema."),
      },
    },
    async ({ id, params }) => {
      try {
        const { symbol, rendered, svg } = renderSymbol(registry, id, params);
        return jsonResult({
          id: symbol.id,
          name: symbol.name,
          aliases: symbol.aliases,
          description: symbol.description,
          view: symbol.view,
          category: symbol.category,
          source: symbol.source,
          attribution: symbol.attribution,
          license: symbol.license,
          params: rendered.params,
          param_schema: symbol.param_schema,
          dimensions_cm: rendered.dimensions_cm,
          insertion_point: rendered.insertion_point,
          orientation_notes: symbol.orientation_notes,
          units: "1 SVG unit = 1 cm",
          svg,
        });
      } catch (error) {
        if (error instanceof ParamError) return errorResult(error);
        return errorResult(error);
      }
    },
  );

  server.registerTool(
    "compose_svg",
    {
      title: "Compose SVG diagram",
      description:
        "Compose placed symbols, wall segments (with optional auto-split openings for doors/windows), dimension lines, room labels, grid, title, scale bar, and north arrow into one real-scale SVG floor plan or diagram. Coordinates and sizes are centimetres. Placement labels stay upright even when a symbol is mirrored or rotated.",
      inputSchema: {
        symbols: z
          .array(
            z.object({
              id: z.string(),
              params: z.record(z.unknown()).optional(),
              x: z.number(),
              y: z.number(),
              rotation_deg: z.number().optional(),
              mirror_x: z.boolean().optional(),
              mirror_y: z.boolean().optional(),
              label: z.string().optional(),
            }),
          )
          .describe("Symbols to place. x/y are insertion coordinates in cm."),
        walls: z
          .array(
            z.object({
              x1: z.number(),
              y1: z.number(),
              x2: z.number(),
              y2: z.number(),
              thickness_cm: z.number().optional(),
              openings: z
                .array(
                  z.object({
                    id: z.string().describe("Door or window symbol id, e.g. door_single or window_sliding."),
                    offset_cm: z.number().min(0).describe("Distance along the wall from (x1, y1) to the opening start in cm."),
                    params: z.record(z.unknown()).optional(),
                    mirror_x: z.boolean().optional(),
                    mirror_y: z.boolean().optional(),
                    label: z.string().optional(),
                  }),
                )
                .optional()
                .describe("Optional doors/windows embedded along this wall; automatically splits the wall and aligns rotation and wall thickness."),
            }),
          )
          .optional()
          .describe("Optional wall centreline segments with thickness in cm and optional embedded openings."),
        dimensions: z
          .array(
            z.object({
              x1: z.number(),
              y1: z.number(),
              x2: z.number(),
              y2: z.number(),
              offset_cm: z.number().optional().describe("Perpendicular offset in cm (positive offsets outward for clockwise walls). Default 28."),
              label: z.string().optional().describe("Optional text override; defaults to formatted length in m or cm."),
            }),
          )
          .optional()
          .describe("Optional ISO-style dimension lines with extension lines and 45° ticks."),
        room_labels: z
          .array(
            z.object({
              name: z.string(),
              x: z.number(),
              y: z.number(),
              area_m2: z.number().positive().optional().describe("Optional room area in square metres."),
            }),
          )
          .optional()
          .describe("Optional centered room name and area (m²) annotations."),
        width_cm: z.number().positive().optional(),
        height_cm: z.number().positive().optional(),
        grid_cm: z.number().positive().optional(),
        title: z.string().optional(),
        include_scale_bar: z.boolean().optional(),
        include_north_arrow: z.boolean().optional(),
        padding_cm: z.number().optional(),
      },
    },
    async (args) => {
      try {
        const result = composeSvg(registry, args);
        return jsonResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  return server;
}
