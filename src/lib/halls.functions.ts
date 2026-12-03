import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { publicSupabase } from "./halls.server";
import { rowToHall, type HallRow } from "./hall-row";

export const getApprovedHalls = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicSupabase()
    .from("halls")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: true });
  if (error) {
    console.error(error);
    throw new Error("halls unavailable");
  }
  return (data as HallRow[]).map(rowToHall);
});

export const getApprovedHall = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ data }) => {
    if (!/^[0-9a-f-]{36}$/i.test(data.id)) return null;
    const { data: row, error } = await publicSupabase()
      .from("halls")
      .select("*")
      .eq("id", data.id)
      .eq("status", "approved")
      .maybeSingle();
    if (error) {
      console.error(error);
      throw new Error("hall unavailable");
    }
    return row ? rowToHall(row as HallRow) : null;
  });
