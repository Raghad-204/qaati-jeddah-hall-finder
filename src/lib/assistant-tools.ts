import { arNum, toLatinDigits } from "./halls";

export type ToolName = "none" | "add_to_favorites" | "remove_from_favorites" | "prepare_whatsapp";
export type WhatsappDraft = { hallId: string; hallName: string; message: string; url: string; overCapacity: boolean; capacity: number };
export type AssistantAction =
  | { kind: "favorite"; op: "add" | "remove"; hallId: string; hallName: string }
  | { kind: "whatsapp"; draft: WhatsappDraft };

/** Parses a guest count like «١٢٠» or "120 شخص"; null when there is no number. */
export function parseGuests(s: string): number | null {
  const m = toLatinDigits(s).match(/\d+/);
  const n = m ? Number(m[0]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Ready WhatsApp message with no phone number; final booking stays with the hall owner. */
export function buildWhatsappDraft(hall: { id: string; name: string; capacity: number }, occasion: string, date: string, guests: number): WhatsappDraft {
  const occ = occasion.trim() || "مناسبة";
  const message = `السلام عليكم، أبغا أستفسر عن ${hall.name} لمناسبة ${occ} بتاريخ ${date.trim()} لعدد ${arNum(guests)} ضيف. هل القاعة متاحة؟ وكم السعر؟`;
  return {
    hallId: hall.id, hallName: hall.name, message, capacity: hall.capacity,
    url: `https://wa.me/?text=${encodeURIComponent(message)}`,
    overCapacity: guests > hall.capacity,
  };
}
