import { resolveParams } from "../params.js";
import { bboxSize } from "../svg.js";
import type {
  BBox,
  DimensionsCm,
  ParamSchema,
  ParamValues,
  PointCm,
  SymbolDefinition,
  SymbolRender,
  SymbolView,
} from "../types.js";

export interface BuiltinSpec {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  view: SymbolView;
  category: string;
  default_params: ParamValues;
  param_schema: ParamSchema;
  insertion_point?: PointCm;
  orientation_notes: string;
  draw: (params: ParamValues) => { inner: string; bbox: BBox; dimensions_cm?: DimensionsCm };
}

export function defineSymbol(spec: BuiltinSpec): SymbolDefinition {
  const insertion_point = spec.insertion_point ?? { x: 0, y: 0 };

  const render = (overrides: ParamValues | Record<string, unknown> = {}): SymbolRender => {
    const params = resolveParams(spec.param_schema, spec.default_params, overrides);
    const drawn = spec.draw(params);
    const size = bboxSize(drawn.bbox);
    return {
      inner: drawn.inner,
      bbox: drawn.bbox,
      dimensions_cm: drawn.dimensions_cm ?? { width: size.width, depth: size.height },
      insertion_point,
      params,
    };
  };

  const preview = render(spec.default_params);

  return {
    id: spec.id,
    name: spec.name,
    aliases: spec.aliases,
    description: spec.description,
    view: spec.view,
    category: spec.category,
    default_params: spec.default_params,
    param_schema: spec.param_schema,
    dimensions_cm: preview.dimensions_cm,
    insertion_point,
    orientation_notes: spec.orientation_notes,
    source: "builtin",
    render,
  };
}

export const widthParam = (def: number, min: number, max: number, description = "Clear width in centimetres.") => ({
  type: "number" as const,
  description,
  default: def,
  min,
  max,
});

export const wallParam = (def = 15) => ({
  type: "number" as const,
  description: "Wall thickness in centimetres.",
  default: def,
  min: 5,
  max: 60,
});
