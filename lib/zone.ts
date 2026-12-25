"use client";

import { create } from "zustand";
import type { ZoneId } from "./world/map";

/** Which island you are on, and which islands are close enough to be drawn. Written by ZoneTracker in the 3D scene. */
export const useZone = create<{ here: ZoneId; near: ZoneId[] }>(() => ({ here: "village", near: ["village"] }));
