import { describe, expect, it } from "vitest";
import { HALLS, filterHalls, whatsappLink } from "@/lib/halls";
import { addHallSchema } from "@/lib/add-hall-schema";

describe("hall filters", () => {
  it("wedding, 50–150, 5–15k, north gives Yasmin, Marjan and Sawsan", () => {
    const r = filterHalls(HALLS, { event: "wedding", guests: "50-150", budget: "5-15", area: "north" });
    expect(r.map((h) => h.id).sort()).toEqual(["marjan", "sawsan", "yasmin"]);
  });
  it("300+, under 5k, east gives nothing", () => {
    expect(filterHalls(HALLS, { guests: "gt300", budget: "lt5", area: "east" })).toHaveLength(0);
  });
  it("over 15k returns only halls priced above 15,000", () => {
    expect(filterHalls(HALLS, { budget: "gt15" }).map((h) => h.id).sort()).toEqual(["lulua", "reem"]);
  });
});

describe("whatsapp link", () => {
  it("uses the owner's number and the ready message", () => {
    const url = whatsappLink({ phone: "0551234567", hallName: "قاعة الياسمين", event: "زواج", date: "2026-12-10", guests: "120" });
    expect(url.startsWith("https://wa.me/966551234567?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1]!)).toBe(
      "السلام عليكم، أبي أستفسر عن قاعة الياسمين لمناسبة زواج بتاريخ 2026-12-10 لعدد 120 ضيف. (من موقع قاعتي)",
    );
  });
});

describe("placeholder whatsapp", () => {
  it("0500000000 opens WhatsApp without a number", () => {
    const url = whatsappLink({ phone: "0500000000", hallName: "قاعة الياسمين", event: "زواج", date: "x", guests: "1" });
    expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1]!)).toBe("السلام عليكم، شفت قاعة الياسمين في قاعتي وأبغا أستفسر عن الحجز.");
  });
});

describe("add hall form", () => {
  const valid = { name: "س", type: "hotel", events: ["wedding"], area: "north", district: "الروضة", capacity: "200", price: "9000", services: "ضيافة", images: [1, 2, 3], whatsapp: "0551234567" };
  it("accepts a complete form", () => expect(addHallSchema.safeParse(valid).success).toBe(true));
  it("rejects fewer than 3 photos", () => expect(addHallSchema.safeParse({ ...valid, images: [1, 2] }).success).toBe(false));
  it("rejects a number not starting with 05", () => expect(addHallSchema.safeParse({ ...valid, whatsapp: "0651234567" }).success).toBe(false));
  it("rejects a 9-digit number", () => expect(addHallSchema.safeParse({ ...valid, whatsapp: "055123456" }).success).toBe(false));
  it("rejects an empty field", () => expect(addHallSchema.safeParse({ ...valid, district: " " }).success).toBe(false));
});
