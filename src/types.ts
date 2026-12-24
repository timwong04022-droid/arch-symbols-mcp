export type SymbolView = "plan" | "elevation" | "section" | "axonometric" | "annotation";
export type SymbolSource = "builtin" | "local";

export type ParamType = "number" | "integer" | "string" | "boolean" | "enum";

export interface ParamFieldSchema {
  type: ParamType;
  description: string;
  default: string | number | boolean;
  min?: number;
  max?: number;
  values?: string[];
}

export type ParamSchema = Record<string, ParamFieldSchema>;
export type ParamValues = Record<string, string | number | boolean>;

export interface DimensionsCm {
  width: number;
  depth: number;
}

export interface PointCm {
  x: number;
  y: number;
}

export interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface SymbolRender {
  inner: string;
  bbox: BBox;
  dimensions_cm: DimensionsCm;
  insertion_point: PointCm;
  params: ParamValues;
}

export interface SymbolDefinition {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  view: SymbolView;
  category: string;
  default_params: ParamValues;
  param_schema: ParamSchema;
  dimensions_cm: DimensionsCm;
  insertion_point: PointCm;
  orientation_notes: string;
  source: SymbolSource;
  attribution?: string;
  license?: string;
  render: (params: ParamValues) => SymbolRender;
}

export interface CompactSymbol {
  id: string;
  name: string;
  aliases: string[];
  description: string;
  view: SymbolView;
  category: string;
  source: SymbolSource;
  dimensions_cm: DimensionsCm;
  insertion_point: PointCm;
  default_params: ParamValues;
}

export interface LocalManifestEntry {
  id?: string;
  file: string;
  name?: string;
  aliases?: string[];
  description?: string;
  view?: SymbolView;
  category?: string;
  attribution?: string;
  license?: string;
  insertion_point?: PointCm;
  orientation_notes?: string;
  dimensions_cm?: DimensionsCm;
}

export interface LocalManifest {
  symbols?: LocalManifestEntry[];
}

export interface WallOpening {
  id: string;
  offset_cm: number;
  params?: Record<string, unknown>;
  mirror_x?: boolean;
  mirror_y?: boolean;
  label?: string;
}

export interface WallSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness_cm?: number;
  openings?: WallOpening[];
}

export interface DimensionLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  offset_cm?: number;
  label?: string;
}

export interface RoomLabel {
  name: string;
  x: number;
  y: number;
  area_m2?: number;
}

export interface PlacedSymbol {
  id: string;
  params?: Record<string, unknown>;
  x: number;
  y: number;
  rotation_deg?: number;
  mirror_x?: boolean;
  mirror_y?: boolean;
  label?: string;
}

export interface ComposeOptions {
  symbols: PlacedSymbol[];
  walls?: WallSegment[];
  dimensions?: DimensionLine[];
  room_labels?: RoomLabel[];
  width_cm?: number;
  height_cm?: number;
  grid_cm?: number;
  title?: string;
  include_scale_bar?: boolean;
  include_north_arrow?: boolean;
  padding_cm?: number;
}

export interface ComposeResult {
  svg: string;
  width_cm: number;
  height_cm: number;
  viewBox: string;
  placed: Array<{
    id: string;
    x: number;
    y: number;
    rotation_deg: number;
    dimensions_cm: DimensionsCm;
  }>;
}
