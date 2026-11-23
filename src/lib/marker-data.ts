/**
 * The app's marker guides. `src/data/markers.json` is written by `bun run sync`
 * from the product's `knowledge/biomarkers/` and `knowledge/evidence/`; never
 * edit it by hand. Import this only in server components: it is the whole
 * knowledge base.
 */
import data from "@/data/markers.json";
import type { Marker } from "./markers";

export const MARKERS = data as unknown as Marker[];

export const markerBySlug = (slug: string) => MARKERS.find((m) => m.slug === slug);
export const markerById = (id: string) => MARKERS.find((m) => m.id === id);
