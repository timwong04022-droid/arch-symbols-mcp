import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { composeSvg } from "./compose.js";
import { ParamError } from "./params.js";
import { listCategories, renderSymbol, SymbolRegistry } from "./registry.js";
import { searchSymbols } from "./search.js";
import type { SymbolView } from "./types.js";

const viewSchema = z.enum(["plan", "elevation", "section", "axonometric", "annotation"]);
const sourceSchema = z.enum(["builtin", "local", "all"]);

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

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
      annotations: READ_ONLY_ANNOTATIONS,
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
      annotations: READ_ONLY_ANNOTATIONS,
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
      annotations: READ_ONLY_ANNOTATIONS,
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
              id: z.string().describe("Symbol id from search_symbols."),
              params: z.record(z.unknown()).optional().describe("Optional parameter overrides matching the symbol param_schema."),
              x: z.number().describe("Insertion X coordinate in cm (+X right)."),
              y: z.number().describe("Insertion Y coordinate in cm (+Y down)."),
              rotation_deg: z.number().optional().describe("Clockwise rotation in degrees around the insertion point."),
              mirror_x: z.boolean().optional().describe("Mirror the symbol horizontally across its local X axis before rotation."),
              mirror_y: z.boolean().optional().describe("Mirror the symbol vertically across its local Y axis before rotation."),
              label: z.string().optional().describe("Optional annotation text placed upright near the symbol."),
            }),
          )
          .describe("Symbols to place. x/y are insertion coordinates in cm."),
        walls: z
          .array(
            z.object({
              x1: z.number().describe("Wall centreline start X coordinate in cm."),
              y1: z.number().describe("Wall centreline start Y coordinate in cm."),
              x2: z.number().describe("Wall centreline end X coordinate in cm."),
              y2: z.number().describe("Wall centreline end Y coordinate in cm."),
              thickness_cm: z.number().optional().describe("Wall thickness in cm. Default 15."),
              openings: z
                .array(
                  z.object({
                    id: z.string().describe("Door or window symbol id, e.g. door_single or window_sliding."),
                    offset_cm: z.number().min(0).describe("Distance along the wall from (x1, y1) to the opening start in cm."),
                    params: z.record(z.unknown()).optional().describe("Optional parameter overrides for the opening symbol."),
                    mirror_x: z.boolean().optional().describe("Mirror the opening along the wall direction."),
                    mirror_y: z.boolean().optional().describe("Flip the opening swing side across the wall centreline."),
                    label: z.string().optional().describe("Optional upright label placed near the opening."),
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
              x1: z.number().describe("Dimension start X coordinate in cm."),
              y1: z.number().describe("Dimension start Y coordinate in cm."),
              x2: z.number().describe("Dimension end X coordinate in cm."),
              y2: z.number().describe("Dimension end Y coordinate in cm."),
              offset_cm: z.number().optional().describe("Perpendicular offset in cm (positive offsets outward for clockwise walls). Default 28."),
              label: z.string().optional().describe("Optional text override; defaults to formatted length in m or cm."),
            }),
          )
          .optional()
          .describe("Optional ISO-style dimension lines with extension lines and 45° ticks."),
        room_labels: z
          .array(
            z.object({
              name: z.string().describe("Room title text."),
              x: z.number().describe("Label centre X coordinate in cm."),
              y: z.number().describe("Label centre Y coordinate in cm."),
              area_m2: z.number().positive().optional().describe("Optional room area in square metres."),
            }),
          )
          .optional()
          .describe("Optional centered room name and area (m²) annotations."),
        width_cm: z.number().positive().optional().describe("Fixed canvas width in cm. Auto-fitted to content when omitted."),
        height_cm: z.number().positive().optional().describe("Fixed canvas height in cm. Auto-fitted to content when omitted."),
        grid_cm: z.number().positive().optional().describe("Optional background reference grid spacing in cm (e.g. 50)."),
        title: z.string().optional().describe("Optional drawing title rendered at top-left and stored in SVG <title>."),
        include_scale_bar: z.boolean().optional().describe("Draw a 2 m metric scale bar in the lower-left margin when true."),
        include_north_arrow: z.boolean().optional().describe("Draw a north arrow in the upper-right margin when true."),
        padding_cm: z.number().optional().describe("Extra margin around auto-fitted content in cm. Default 40."),
      },
      annotations: READ_ONLY_ANNOTATIONS,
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
