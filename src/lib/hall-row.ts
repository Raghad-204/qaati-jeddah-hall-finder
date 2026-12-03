import type { Hall, HallType } from "./halls";

export type HallRow = {
  id: string;
  name: string;
  type: string;
  region: string;
  district: string;
  capacity: number;
  price_from: number;
  occasions: string[];
  services: string[];
  description: string;
  whatsapp: string;
  images: string[];
  status: string;
  sections: string | null;
  parking: number | null;
  location: string | null;
  created_at: string;
};

export const TYPE_TO_DB: Record<HallType, string> = { standalone: "مستقلة", hotel: "فندقية", resthouse: "استراحة" };
const DB_TO_TYPE: Record<string, HallType> = { "مستقلة": "standalone", "فندقية": "hotel", "استراحة": "resthouse" };

export function rowToHall(r: HallRow): Hall {
  return {
    id: r.id,
    name: r.name,
    type: DB_TO_TYPE[r.type] ?? "standalone",
    district: r.district,
    area: r.region,
    capacity: r.capacity,
    price: r.price_from,
    sections: r.sections ?? "",
    parking: r.parking ?? 0,
    events: r.occasions,
    about: r.description,
    services: r.services,
    location: r.location ?? r.district,
    whatsapp: r.whatsapp,
    images: r.images,
  };
}

/** Splits the free-text services field into a list. */
export const splitServices = (s: string) =>
  s.split(/[،,\n]/).map((x) => x.trim()).filter(Boolean);
