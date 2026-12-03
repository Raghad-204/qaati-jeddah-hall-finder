import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { publicSupabase } from "./halls.server";
import { rowToHall, type HallRow } from "./hall-row";
import { askAssistant } from "./assistant.server";

const input = z.object({
  turns: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(600) })).min(1).max(20),
});

export const chatAssistant = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => {
    const { data: rows, error } = await publicSupabase().from("halls").select("*").eq("status", "approved");
    if (error) {
      console.error(error);
      return { reply: "ما قدرت أوصل لبيانات القاعات الحين، جرّب بعد شوي.", halls: [] };
    }
    return askAssistant(data.turns, (rows as HallRow[]).map(rowToHall));
  });
