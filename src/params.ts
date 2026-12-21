import type { ParamFieldSchema, ParamSchema, ParamValues } from "./types.js";

export class ParamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParamError";
  }
}

function coerceNumber(value: unknown, field: string, integer: boolean): number {
  const num = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isFinite(num)) {
    throw new ParamError(`Parameter "${field}" must be a ${integer ? "integer" : "number"}.`);
  }
  if (integer && !Number.isInteger(num)) {
    throw new ParamError(`Parameter "${field}" must be an integer.`);
  }
  return num;
}

function validateField(name: string, schema: ParamFieldSchema, raw: unknown): string | number | boolean {
  if (schema.type === "boolean") {
    if (typeof raw === "boolean") return raw;
    if (raw === "true" || raw === "false") return raw === "true";
    throw new ParamError(`Parameter "${name}" must be a boolean.`);
  }

  if (schema.type === "string" || schema.type === "enum") {
    if (typeof raw !== "string") {
      throw new ParamError(`Parameter "${name}" must be a string.`);
    }
    if (schema.type === "enum" || schema.values) {
      const allowed = schema.values ?? [];
      if (!allowed.includes(raw)) {
        throw new ParamError(`Parameter "${name}" must be one of: ${allowed.join(", ")}.`);
      }
    }
    return raw;
  }

  const num = coerceNumber(raw, name, schema.type === "integer");
  if (schema.min != null && num < schema.min) {
    throw new ParamError(`Parameter "${name}" must be >= ${schema.min}.`);
  }
  if (schema.max != null && num > schema.max) {
    throw new ParamError(`Parameter "${name}" must be <= ${schema.max}.`);
  }
  return num;
}

export function resolveParams(
  schema: ParamSchema,
  defaults: ParamValues,
  overrides: Record<string, unknown> | undefined,
): ParamValues {
  const incoming = overrides ?? {};
  for (const key of Object.keys(incoming)) {
    if (!(key in schema)) {
      throw new ParamError(`Unknown parameter "${key}". Valid parameters: ${Object.keys(schema).join(", ") || "(none)"}.`);
    }
  }

  const resolved: ParamValues = { ...defaults };
  for (const [name, field] of Object.entries(schema)) {
    if (name in incoming && incoming[name] !== undefined && incoming[name] !== null) {
      resolved[name] = validateField(name, field, incoming[name]);
    } else if (!(name in resolved)) {
      resolved[name] = field.default;
    } else {
      resolved[name] = validateField(name, field, resolved[name]);
    }
  }
  return resolved;
}

export function num(params: ParamValues, key: string): number {
  return Number(params[key]);
}

export function str(params: ParamValues, key: string): string {
  return String(params[key]);
}

export function bool(params: ParamValues, key: string): boolean {
  return Boolean(params[key]);
}
