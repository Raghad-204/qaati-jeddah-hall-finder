import yasmin1 from "@/assets/halls/yasmin-1-hall.jpg.asset.json";
import yasmin2 from "@/assets/halls/yasmin-2-table.jpg.asset.json";
import yasmin3 from "@/assets/halls/yasmin-3-entry.jpg.asset.json";
import lulua1 from "@/assets/halls/lulua-1-hall.jpg.asset.json";
import lulua2 from "@/assets/halls/lulua-2-table.jpg.asset.json";
import lulua3 from "@/assets/halls/lulua-3-entry.jpg.asset.json";
import marjan1 from "@/assets/halls/marjan-1-hall.jpg.asset.json";
import marjan2 from "@/assets/halls/marjan-2-table.jpg.asset.json";
import marjan3 from "@/assets/halls/marjan-3-entry.jpg.asset.json";
import nakheel1 from "@/assets/halls/nakheel-1-hall.jpg.asset.json";
import nakheel2 from "@/assets/halls/nakheel-2-table.jpg.asset.json";
import nakheel3 from "@/assets/halls/nakheel-3-entry.jpg.asset.json";
import sawsan1 from "@/assets/halls/sawsan-1-hall.jpg.asset.json";
import sawsan2 from "@/assets/halls/sawsan-2-table.jpg.asset.json";
import sawsan3 from "@/assets/halls/sawsan-3-entry.jpg.asset.json";
import reem1 from "@/assets/halls/reem-1-hall.jpg.asset.json";
import reem2 from "@/assets/halls/reem-2-table.jpg.asset.json";
import reem3 from "@/assets/halls/reem-3-entry.jpg.asset.json";

export type Option = { id: string; label: string };

export const EVENTS: Option[] = [
  { id: "wedding", label: "زواج" },
  { id: "engagement", label: "خطوبة" },
  { id: "graduation", label: "تخرج" },
  { id: "birthday", label: "عيد ميلاد" },
  { id: "other", label: "أخرى" },
];
export const GUESTS: Option[] = [
  { id: "lt50", label: "أقل من ٥٠" },
  { id: "50-150", label: "٥٠–١٥٠" },
  { id: "150-300", label: "١٥٠–٣٠٠" },
  { id: "gt300", label: "أكثر من ٣٠٠" },
];
export const BUDGETS: Option[] = [
  { id: "lt5", label: "أقل من ٥ آلاف" },
  { id: "5-15", label: "٥–١٥ ألف" },
  { id: "gt15", label: "أكثر من ١٥ ألف" },
];
export const AREAS: Option[] = [
  { id: "north", label: "شمال" },
  { id: "center", label: "وسط" },
  { id: "south", label: "جنوب" },
  { id: "east", label: "شرق" },
];
export const HALL_TYPES: Option[] = [
  { id: "standalone", label: "مستقلة" },
  { id: "hotel", label: "فندق" },
  { id: "resthouse", label: "استراحة" },
];

export type HallType = "standalone" | "hotel" | "resthouse";
export type Hall = {
  id: string;
  name: string;
  type: HallType;
  district: string;
  area: string;
  capacity: number;
  price: number;
  sections: string;
  parking: number;
  events: string[];
  about: string;
  services: string[];
  location: string;
  whatsapp: string;
  images: string[];
};

const ALL_EVENTS = ["wedding", "engagement", "graduation", "birthday", "other"];

export const HALLS: Hall[] = [
  {
    id: "yasmin",
    name: "قاعة الياسمين",
    type: "standalone",
    district: "حي الروضة",
    area: "north",
    capacity: 150,
    price: 8000,
    sections: "رجال ونساء",
    parking: 60,
    events: ["wedding", "engagement", "graduation"],
    about:
      "قاعة مستقلة في حي الروضة بصالة بستائر خضراء وسقف من الأقمشة المعلّقة، وممر دخول مغطى بالورد الأبيض تمشي فيه العروس قبل الزفة. تناسب حفلات الزواج والخطوبة والتخرج.",
    services: ["ضيافة وقهوة عربية", "كوشة وتنسيق ورد", "إضاءة وصوت", "غرفة تجهيز للعروس", "مواقف خاصة"],
    location: "حي الروضة، شارع الأمير سلطان",
    whatsapp: "0551234567",
    images: [yasmin1.url, yasmin2.url, yasmin3.url],
  },
  {
    id: "lulua",
    name: "قصر اللؤلؤة",
    type: "hotel",
    district: "حي الشاطئ",
    area: "north",
    capacity: 500,
    price: 25000,
    sections: "رجال ونساء",
    parking: 200,
    events: ALL_EVENTS,
    about:
      "قاعة فندقية على الكورنيش بسقف عالي وثريات، ومساحة واسعة تستوعب المناسبات الكبيرة مع خدمة فندقية كاملة.",
    services: ["بوفيه فندقي", "كوشة وتنسيق ورد", "إضاءة وصوت", "غرفة تجهيز للعروس", "خدمة صف السيارات"],
    location: "حي الشاطئ، طريق الكورنيش",
    whatsapp: "0552345678",
    images: [lulua1.url, lulua2.url, lulua3.url],
  },
  {
    id: "marjan",
    name: "قاعة المرجان",
    type: "standalone",
    district: "حي السلامة",
    area: "north",
    capacity: 120,
    price: 14500,
    sections: "نساء",
    parking: 40,
    events: ["wedding", "engagement", "birthday"],
    about: "قاعة دافية بلمسات ذهبية تناسب المناسبات المتوسطة، بتنسيق ورد فاخر وإضاءة هادية.",
    services: ["ضيافة وقهوة عربية", "كوشة وتنسيق ورد", "إضاءة وصوت", "غرفة تجهيز للعروس"],
    location: "حي السلامة، شارع صاري",
    whatsapp: "0553456789",
    images: [marjan1.url, marjan2.url, marjan3.url],
  },
  {
    id: "nakheel",
    name: "دار النخيل",
    type: "standalone",
    district: "حي الخالدية",
    area: "center",
    capacity: 250,
    price: 12000,
    sections: "رجال ونساء",
    parking: 80,
    events: ALL_EVENTS,
    about: "قاعة بألوان خضراء هادية ونباتات طبيعية، تناسب الزواجات وحفلات التخرج والمناسبات العائلية.",
    services: ["ضيافة وقهوة عربية", "تنسيق ورد", "إضاءة وصوت", "شاشات عرض", "مواقف خاصة"],
    location: "حي الخالدية، شارع الأمير محمد بن عبدالعزيز",
    whatsapp: "0554567890",
    images: [nakheel1.url, nakheel2.url, nakheel3.url],
  },
  {
    id: "sawsan",
    name: "قاعة السوسن",
    type: "resthouse",
    district: "أبحر الشمالية",
    area: "north",
    capacity: 100,
    price: 6000,
    sections: "نساء",
    parking: 30,
    events: ["wedding", "engagement", "birthday", "other"],
    about: "استراحة بقاعة صغيرة وجلسة خارجية قريبة من البحر، مناسبة للمناسبات العائلية والخطوبات.",
    services: ["ضيافة وقهوة عربية", "تنسيق ورد", "جلسة خارجية", "إضاءة وصوت"],
    location: "أبحر الشمالية، طريق الملك عبدالعزيز",
    whatsapp: "0555678901",
    images: [sawsan1.url, sawsan2.url, sawsan3.url],
  },
  {
    id: "reem",
    name: "قصر الريم",
    type: "hotel",
    district: "حي الجامعة",
    area: "south",
    capacity: 400,
    price: 20000,
    sections: "رجال ونساء",
    parking: 150,
    events: ["wedding", "engagement", "graduation", "other"],
    about: "قاعة فندقية فخمة بلمسات ذهبية وثريات كبيرة، تستقبل المناسبات الكبيرة بخدمة متكاملة.",
    services: ["بوفيه فندقي", "كوشة وتنسيق ورد", "إضاءة وصوت", "غرفة تجهيز للعروس", "خدمة صف السيارات"],
    location: "حي الجامعة، شارع الجامعة",
    whatsapp: "0556789012",
    images: [reem1.url, reem2.url, reem3.url],
  },
];

export type Filters = { event?: string; guests?: string; budget?: string; area?: string; q?: string };

export function matchesGuests(hall: Hall, guests?: string) {
  switch (guests) {
    case "50-150":
      return hall.capacity >= 50;
    case "150-300":
      return hall.capacity >= 150;
    case "gt300":
      return hall.capacity > 300;
    default:
      return true;
  }
}
export function matchesBudget(hall: Hall, budget?: string) {
  switch (budget) {
    case "lt5":
      return hall.price < 5000;
    case "5-15":
      return hall.price >= 5000 && hall.price <= 15000;
    case "gt15":
      return hall.price > 15000;
    default:
      return true;
  }
}
export function filterHalls(halls: Hall[], f: Filters) {
  const q = f.q?.trim();
  return halls.filter(
    (h) =>
      (!f.event || h.events.includes(f.event)) &&
      matchesGuests(h, f.guests) &&
      matchesBudget(h, f.budget) &&
      (!f.area || h.area === f.area) &&
      (!q || h.name.includes(q) || h.district.includes(q)),
  );
}

export const labelOf = (list: Option[], id?: string) => list.find((o) => o.id === id)?.label;
export const typeLabel = (t: HallType) => labelOf(HALL_TYPES, t) ?? "";
export const areaLabel = (a: string) => labelOf(AREAS, a) ?? "";

const nf = new Intl.NumberFormat("ar-SA", { useGrouping: true });
export const arNum = (n: number) => nf.format(n);
export const arPrice = (n: number) => `${arNum(n)} ر.س`;
export const toLatinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

export const PLACEHOLDER_WHATSAPP = "0500000000";

export function whatsappLink(opts: { phone: string; hallName: string; event: string; date: string; guests: string }) {
  const digits = toLatinDigits(opts.phone).replace(/\D/g, "");
  if (digits === PLACEHOLDER_WHATSAPP) {
    return `https://wa.me/?text=${encodeURIComponent(`السلام عليكم، شفت ${opts.hallName} في قاعتي وأبغا أستفسر عن الحجز.`)}`;
  }
  const intl = digits.startsWith("0") ? `966${digits.slice(1)}` : digits;
  const msg = `السلام عليكم، أبي أستفسر عن ${opts.hallName} لمناسبة ${opts.event} بتاريخ ${opts.date} لعدد ${opts.guests} ضيف. (من موقع قاعتي)`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
}
