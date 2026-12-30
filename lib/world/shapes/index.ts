import { AFRICA_SHAPES } from "./africa";
import { ASIA_SHAPES } from "./asia";
import { EUROPE_SHAPES } from "./europe";
import { NAMERICA_SHAPES } from "./namerica";
import { OCEANIA_SHAPES } from "./oceania";
import { SAMERICA_SHAPES } from "./samerica";

/** The model of every landmark by id, as a shape script (components/scene/shapeKit.ts). Its front faces +z, toward the visitor. */
export const SHAPES: Record<string, string> = { ...ASIA_SHAPES, ...EUROPE_SHAPES, ...AFRICA_SHAPES, ...NAMERICA_SHAPES, ...SAMERICA_SHAPES, ...OCEANIA_SHAPES };
