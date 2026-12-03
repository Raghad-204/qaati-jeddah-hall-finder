import { describe, expect, it } from "vitest";
import { fixHayy } from "@/lib/assistant.server";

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
