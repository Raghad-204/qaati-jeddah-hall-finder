import type { HallType } from "./halls";

export type Category = { label: string; type: HallType | null };

export const CATEGORIES: Category[] = [
  { label: "قاعات مستقلة", type: "standalone" },
  { label: "قاعات فندقية", type: "hotel" },
  { label: "استراحات", type: "resthouse" },
  { label: "شاليهات على البحر", type: null },
];
