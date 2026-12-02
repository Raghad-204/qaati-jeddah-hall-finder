import { z } from "zod";
import { toLatinDigits } from "./halls";

const num = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `اكتب ${label}`)
    .transform(toLatinDigits)
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, `${label} لازم يكون رقم صحيح`);

export const addHallSchema = z.object({
  name: z.string().trim().min(1, "اكتب اسم القاعة").max(100, "الاسم طويل"),
  type: z.string().min(1, "اختر نوع القاعة"),
  events: z.array(z.string()).min(1, "اختر مناسبة وحدة على الأقل"),
  area: z.string().min(1, "اختر المنطقة"),
  district: z.string().trim().min(1, "اكتب الحي").max(100, "اسم الحي طويل"),
  capacity: num("السعة"),
  price: num("السعر"),
  services: z.string().trim().min(1, "اكتب الخدمات اللي تقدمها").max(1000, "النص طويل"),
  images: z.array(z.any()).min(3, "ارفع ٣ صور على الأقل"),
  whatsapp: z
    .string()
    .trim()
    .transform(toLatinDigits)
    .refine((v) => v.length > 0, "اكتب رقم الواتساب")
    .refine((v) => v.length === 0 || /^05\d{8}$/.test(v), "الرقم لازم يبدأ بـ05 ويكون ١٠ أرقام"),
});
export type AddHallInput = z.input<typeof addHallSchema>;
