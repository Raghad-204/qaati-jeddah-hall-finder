import { supabase } from "@/integrations/supabase/client";
import { addHallSchema, type AddHallInput } from "./add-hall-schema";
import { TYPE_TO_DB, splitServices } from "./hall-row";
import type { HallType } from "./halls";

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

/** Uploads the photos to hall-images and saves the hall as pending. */
export async function submitHall(input: AddHallInput) {
  const v = addHallSchema.parse(input);
  const folder = crypto.randomUUID();
  const images: string[] = [];
  for (const [i, file] of (v.images as File[]).entries()) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${folder}/${i + 1}.${ext}`;
    const up = await supabase.storage.from("hall-images").upload(path, file, { contentType: file.type });
    if (up.error) throw up.error;
    const signed = await supabase.storage.from("hall-images").createSignedUrl(path, TEN_YEARS);
    if (signed.error) throw signed.error;
    images.push(signed.data.signedUrl);
  }
  const { error } = await supabase.from("halls").insert({
    name: v.name,
    type: TYPE_TO_DB[v.type as HallType],
    region: v.area,
    district: v.district,
    capacity: Number(v.capacity),
    price_from: Number(v.price),
    occasions: v.events,
    services: splitServices(v.services),
    description: v.services,
    whatsapp: v.whatsapp,
    images,
    status: "pending",
  });
  if (error) throw error;
}
