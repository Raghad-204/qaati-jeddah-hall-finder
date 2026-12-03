import { AREAS, BUDGETS, EVENTS, GUESTS, HALL_TYPES, labelOf, type Filters } from "./halls";

export type Search = Filters & { fav?: string; type?: string };

const pick = (v: unknown, ids: string[]) => (typeof v === "string" && ids.includes(v) ? v : undefined);

export function parseSearch(s: Record<string, unknown>): Search {
  const out: Search = {};
  const event = pick(s["event"], EVENTS.map((o) => o.id));
  const guests = pick(s["guests"], GUESTS.map((o) => o.id));
  const budget = pick(s["budget"], BUDGETS.map((o) => o.id));
  const area = pick(s["area"], AREAS.map((o) => o.id));
  const q = typeof s["q"] === "string" && s["q"].trim() ? s["q"].slice(0, 80) : undefined;
  if (event) out.event = event;
  if (guests) out.guests = guests;
  if (budget) out.budget = budget;
  if (area) out.area = area;
  if (q) out.q = q;
  const type = pick(s["type"], HALL_TYPES.map((o) => o.id));
  if (type) out.type = type;
  if (s["fav"] === "1" || s["fav"] === 1) out.fav = "1";
  return out;
}

export function filterSearch(s: Search): Filters {
  const { fav: _fav, type: _type, ...rest } = s;
  return rest;
}

export function summaryChips(s: Search): string[] {
  const chips: string[] = [];
  const e = labelOf(EVENTS, s.event);
  const g = labelOf(GUESTS, s.guests);
  const b = labelOf(BUDGETS, s.budget);
  const a = labelOf(AREAS, s.area);
  if (e) chips.push(e);
  if (g) chips.push(`${g} ضيف`);
  if (b) chips.push(b);
  if (a) chips.push(a);
  if (s.q) chips.push(`«${s.q}»`);
  return chips;
}

export function hallsWord(n: number) {
  return n >= 3 && n <= 10 ? "قاعات" : "قاعة";
}
