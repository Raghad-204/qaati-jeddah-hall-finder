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

/** Event types the model may answer with in English, mapped to the Arabic word the site uses. */
const OCCASION_AR: [RegExp, string][] = [
  [/زواج|wedding|marriage|marry|zawaj/i, "زواج"],
  [/خطوب|khotob|khotba|khitba|khutba|engagement|engaged/i, "خطوبة"],
  [/عيد ميلاد|birthday|bday/i, "عيد ميلاد"],
  [/عقيقة|aqeeqah|akika/i, "عقيقة"],
  [/تخرج|graduation|graduate|grad/i, "تخرج"],
  [/عزيمة|عزومة|حفل|party|feast|banquet|dinner/i, "عزيمة"],
  [/اجتماع|meeting|corporate|business|company/i, "اجتماع"],
  [/مؤتمر|conference|seminar|summit/i, "مؤتمر"],
];

/** Words that carry no event type at all. */
const GENERIC_OCCASION = /^(مناسبة|event|events|occasion|occasion type|function)$/i;

/** The event type in Arabic only: English words become their Arabic term, and an unknown one is dropped. */
export function arOccasion(s: string): string {
  const t = s.trim();
  if (!t || GENERIC_OCCASION.test(t)) return "";
  if (!/[a-z]/i.test(t)) return t;
  for (const [re, ar] of OCCASION_AR) if (re.test(t)) return ar;
  return "";
}

/** Ready WhatsApp message with no phone number; final booking stays with the hall owner. */
export function buildWhatsappDraft(hall: { id: string; name: string; capacity: number }, occasion: string, date: string, guests: number): WhatsappDraft {
  const occ = arOccasion(occasion);
  const parts = [hall.name, occ ? `لمناسبة ${occ}` : "", `بتاريخ ${date.trim()}`, `لعدد ${arNum(guests)} ضيف`].filter(Boolean);
  const message = `السلام عليكم، أبغا أستفسر عن ${parts.join(" ")}. هل القاعة متاحة؟ وكم السعر؟`;
  return {
    hallId: hall.id, hallName: hall.name, message, capacity: hall.capacity,
    url: `https://wa.me/?text=${encodeURIComponent(message)}`,
    overCapacity: guests > hall.capacity,
  };
}
