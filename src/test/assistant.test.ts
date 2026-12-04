import { describe, expect, it } from "vitest";
import { fixHayy, runTool } from "@/lib/assistant.server";
import { HALLS } from "@/lib/halls";

describe("assistant district spelling", () => {
  it("writes «حي» like the rest of the site, never «حى»", () => {
    expect(fixHayy("لقيت لك قاعة في حى الروضة:")).toBe("لقيت لك قاعة في حي الروضة:");
    expect(fixHayy("حى الشاطئ")).toBe("حي الشاطئ");
    expect(fixHayy("حي السلامة")).toBe("حي السلامة");
  });
  it("leaves other words alone", () => {
    expect(fixHayy("أبغا قاعة لـ ٢٥٠ شخص")).toBe("أبغا قاعة لـ ٢٥٠ شخص");
  });
});

describe("assistant tools", () => {
  const h = HALLS[0]!;
  const call = (o: Partial<Parameters<typeof runTool>[0]>) =>
    runTool({ name: "prepare_whatsapp", hall_id: h.id, occasion: "زواج", date: "١٠ ديسمبر", guests: "١٠٠", ...o }, HALLS);
  it("whatsapp draft has no phone number and the ready questions", () => {
    const a = call({});
    expect(a?.kind).toBe("whatsapp");
    if (a?.kind !== "whatsapp") return;
    expect(a.draft.url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(a.draft.message).toContain(h.name);
    expect(a.draft.message).toContain("هل القاعة متاحة؟ وكم السعر؟");
  });
  it("warns when guests exceed capacity", () => {
    const a = call({ guests: String(h.capacity + 1) });
    expect(a?.kind === "whatsapp" && a.draft.overCapacity).toBe(true);
  });
  it("no draft while date or guests are missing", () => {
    expect(call({ date: "" })).toBeUndefined();
    expect(call({ guests: "" })).toBeUndefined();
  });
  it("unknown halls never produce an action", () => {
    expect(runTool({ name: "add_to_favorites", hall_id: "fake", occasion: "", date: "", guests: "" }, HALLS)).toBeUndefined();
  });
  it("favorites add and remove", () => {
    expect(runTool({ name: "add_to_favorites", hall_id: h.id, occasion: "", date: "", guests: "" }, HALLS)).toMatchObject({ op: "add", hallId: h.id });
    expect(runTool({ name: "remove_from_favorites", hall_id: h.id, occasion: "", date: "", guests: "" }, HALLS)).toMatchObject({ op: "remove" });
  });
});
