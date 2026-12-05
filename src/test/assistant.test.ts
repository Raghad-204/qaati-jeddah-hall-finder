import { describe, expect, it } from "vitest";
import { fixHayy, runTool } from "@/lib/assistant.server";
import { arOccasion, buildWhatsappDraft } from "@/lib/assistant-tools";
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

describe("ready message event type", () => {
  const h = HALLS[0]!;
  it("writes English event types in Arabic", () => {
    expect(arOccasion("wedding")).toBe("زواج");
    expect(arOccasion("engagement")).toBe("خطوبة");
    expect(arOccasion("graduation ceremony")).toBe("تخرج");
    expect(arOccasion("birthday party")).toBe("عيد ميلاد");
    expect(arOccasion("زواج wedding")).toBe("زواج");
  });
  it("keeps an Arabic event type as it is", () => {
    expect(arOccasion("عزيمة عائلية")).toBe("عزيمة عائلية");
  });
  it("drops an English event type it cannot translate", () => {
    expect(arOccasion("some random thing")).toBe("");
    expect(arOccasion("مناسبة")).toBe("");
  });
  it("the ready message never contains English", () => {
    const d = buildWhatsappDraft(h, "wedding", "١٥ يناير", 100);
    expect(d.message).toContain(`لمناسبة زواج`);
    expect(/[A-Za-z]/.test(d.message)).toBe(false);
  });
  it("the message stays complete without an event type", () => {
    const d = buildWhatsappDraft(h, "", "١٥ يناير", 100);
    expect(d.message).not.toContain("لمناسبة");
    expect(d.message).toContain(h.name);
    expect(d.message).toContain("هل القاعة متاحة؟ وكم السعر؟");
  });
});
