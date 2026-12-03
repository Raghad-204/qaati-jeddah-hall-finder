import { queryOptions } from "@tanstack/react-query";
import { getApprovedHall, getApprovedHalls } from "./halls.functions";

export const approvedHallsQuery = queryOptions({
  queryKey: ["halls", "approved"],
  queryFn: () => getApprovedHalls(),
});
export const approvedHallQuery = (id: string) =>
  queryOptions({ queryKey: ["halls", "approved", id], queryFn: () => getApprovedHall({ data: { id } }) });
