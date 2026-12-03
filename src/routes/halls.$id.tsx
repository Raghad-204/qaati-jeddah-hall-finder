import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronRight, Heart, MapPin, MessageCircle } from "lucide-react";
import { EVENTS, GUESTS, arNum, arPrice, areaLabel, labelOf, toLatinDigits, typeLabel, whatsappLink } from "@/lib/halls";
import { parseSearch } from "@/lib/search";
import { approvedHallQuery } from "@/lib/halls-query";
import { useFavorites } from "@/lib/favorites";
import { SiteFooter, SiteHeader } from "@/components/site/SiteHeader";
import { btnPrimary, cardBase, inputBase } from "@/components/site/ui";

export const Route = createFileRoute("/halls/$id")({
  validateSearch: (s: Record<string, unknown>) => parseSearch(s),
  loader: async ({ context, params }) => {
    const hall = await context.queryClient.ensureQueryData(approvedHallQuery(params.id));
    if (!hall) throw notFound();
    return { hall };
  },
  head: ({ loaderData }) => {
    const h = loaderData?.hall;
    if (!h) return { meta: [{ title: "قاعة غير موجودة — قاعتي" }, { name: "robots", content: "noindex" }] };
    const d = `${h.name}، ${typeLabel(h.type)} في ${h.district} بجدة، حتى ${arNum(h.capacity)} ضيف، يبدأ من ${arPrice(h.price)}.`;
    return {
      meta: [
        { title: `${h.name} — قاعتي` },
        { name: "description", content: d },
        { property: "og:title", content: `${h.name} — قاعتي` },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  errorComponent: HallError,
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-bold">ما لقينا هالقاعة</h1>
      <Link to="/halls" className={btnPrimary}>
        رجوع للقاعات
      </Link>
    </div>
  ),
  component: HallPage,
});

function HallError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">ما قدرنا نفتح صفحة القاعة</h1>
      <button type="button" className={btnPrimary} onClick={() => { router.invalidate(); reset(); }}>
        جرّب مرة ثانية
      </button>
    </div>
  );
}

function HallPage() {
  const { hall } = Route.useLoaderData();
  const search = Route.useSearch();
  const favs = useFavorites();
  const [active, setActive] = useState(0);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState("");
  const [errors, setErrors] = useState<{ date?: string; guests?: string }>({});

  const eventLabel = labelOf(EVENTS, search.event) ?? labelOf(EVENTS, hall.events[0]) ?? "زواج";
  const typeText = `${hall.type === "hotel" ? "قاعة فندق" : hall.type === "resthouse" ? "استراحة" : "قاعة مستقلة"} · ${hall.district}، ${areaLabel(hall.area)} جدة`;
  const mobileLink = whatsappLink({
    phone: hall.whatsapp,
    hallName: hall.name,
    event: eventLabel,
    date: "قريب",
    guests: labelOf(GUESTS, search.guests) ?? `حتى ${arNum(hall.capacity)}`,
  });

  const openDesktop = () => {
    const g = toLatinDigits(guests.trim());
    const next: typeof errors = {};
    if (!date) next.date = "اختر تاريخ المناسبة";
    if (!g) next.guests = "اكتب عدد الضيوف";
    else if (!/^\d+$/.test(g) || Number(g) < 1) next.guests = "عدد الضيوف لازم يكون رقم";
    setErrors(next);
    if (Object.keys(next).length) return;
    const dateText = new Intl.DateTimeFormat("ar-SA-u-ca-gregory", { day: "numeric", month: "long", year: "numeric" }).format(new Date(date));
    window.open(whatsappLink({ phone: hall.whatsapp, hallName: hall.name, event: eventLabel, date: dateText, guests: arNum(Number(g)) }), "_blank", "noopener");
  };

  const stats = [
    { label: "السعة", value: `حتى ${arNum(hall.capacity)} ضيف` },
    { label: "السعر", value: `من ${arPrice(hall.price)}` },
    { label: "الأقسام", value: hall.sections || "—" },
    { label: "المواقف", value: hall.parking ? `${arNum(hall.parking)} سيارة` : "—" },
  ];
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hall.name} ${hall.location} جدة`)}`;

  const details = (
    <>
      <section>
        <h2 className="text-2xl font-bold">عن القاعة</h2>
        <p className="mt-2 text-sm leading-8 text-muted-foreground">{hall.about}</p>
      </section>
      <section>
        <h2 className="text-2xl font-bold">الخدمات</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
          {hall.services.map((s) => (
            <li key={s} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 shrink-0 text-primary" /> {s}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-bold">الموقع</h2>
        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 flex h-48 flex-col items-center justify-center gap-2 rounded-2xl bg-secondary text-sm text-muted-foreground md:h-64">
          <MapPin className="h-5 w-5 text-primary" />
          <span>{hall.location} · افتح في خرائط Google</span>
        </a>
      </section>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile 05 */}
      <div className="md:hidden">
        <div className="relative">
          <img src={hall.images[active]} alt={hall.name} fetchPriority="high" className="aspect-[4/3.4] w-full object-cover" />
          <Link to="/halls" search={search} aria-label="رجوع" className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-card/90">
            <ChevronRight className="h-4 w-4" />
          </Link>
          <button type="button" aria-label="أضف للمفضلة" aria-pressed={favs.has(hall.id)} onClick={() => favs.toggle(hall.id)} className="absolute top-5 left-5 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-primary">
            <Heart className="h-4 w-4" fill={favs.has(hall.id) ? "currentColor" : "none"} />
          </button>
          <span className="absolute bottom-10 left-5 rounded-full bg-card/90 px-3 py-1 text-xs">
            {arNum(active + 1)} من {arNum(hall.images.length)}
          </span>
        </div>
        <div className="relative -mt-6 space-y-6 rounded-t-3xl bg-background px-5 pt-6 pb-32">
          <div>
            <h1 className="text-3xl font-bold">{hall.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> {typeLabel(hall.type)} · {hall.district}، {areaLabel(hall.area)} جدة
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {hall.images.map((src, i) => (
              <button key={src} type="button" aria-label={`صورة ${arNum(i + 1)}`} onClick={() => setActive(i)} className={`overflow-hidden rounded-xl border-2 ${i === active ? "border-primary" : "border-transparent"}`}>
                <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[stats[0]!, stats[2]!, stats[3]!].map((s) => (
              <div key={s.label} className={`${cardBase} p-3`}>
                <p className="text-[11px] text-muted-foreground">{s.label}</p>
                <p className="mt-1 text-sm font-semibold">{s.value}</p>
              </div>
            ))}
          </div>
          {details}
        </div>
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 bg-card px-5 py-4 shadow-card">
          <div>
            <p className="text-[11px] text-muted-foreground">يبدأ من</p>
            <p className="font-heading text-2xl font-bold">{arPrice(hall.price)}</p>
          </div>
          <a href={mobileLink} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} flex-1`}>
            <MessageCircle className="h-4 w-4" /> تواصل واتساب
          </a>
        </div>
      </div>

      {/* Desktop W02 */}
      <div className="hidden md:block">
        <SiteHeader />
        <div className="mx-auto max-w-6xl px-8">
          <nav aria-label="مسار التنقل" className="text-xs text-muted-foreground">
            <Link to="/halls" search={search} className="hover:text-primary">القاعات</Link> / {hall.name}
          </nav>
          <div className="mt-3 flex items-end justify-between gap-6">
            <div>
              <h1 className="text-5xl font-bold">{hall.name}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{typeText}</p>
            </div>
            <div className="flex gap-2">
              {hall.events.map((e) => (
                <span key={e} className="rounded-full bg-secondary px-3 py-1 text-xs text-primary">{labelOf(EVENTS, e)}</span>
              ))}
            </div>
          </div>
          <div className="mt-6 grid h-[420px] grid-cols-[2fr_1fr] grid-rows-2 gap-3">
            <img src={hall.images[0]} alt={`صالة ${hall.name}`} fetchPriority="high" className="row-span-2 h-full w-full rounded-2xl object-cover" />
            <img src={hall.images[1]} alt={`طاولة في ${hall.name}`} className="h-full w-full rounded-2xl object-cover" />
            <img src={hall.images[2]} alt={`مدخل ${hall.name}`} className="h-full w-full rounded-2xl object-cover" />
          </div>
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)_320px] items-start gap-8">
            <div className="space-y-10">
              <div className="grid grid-cols-4 gap-3">
                {stats.map((s) => (
                  <div key={s.label} className={`${cardBase} p-4`}>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                    <p className="mt-1 font-semibold">{s.value}</p>
                  </div>
                ))}
              </div>
              {details}
            </div>
            <aside className={`${cardBase} sticky top-6 space-y-4 p-6`}>
              <div>
                <p className="text-xs text-muted-foreground">يبدأ من</p>
                <p className="font-heading text-4xl font-bold">{arPrice(hall.price)}</p>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold">تاريخ المناسبة</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputBase} aria-invalid={!!errors.date} />
                {errors.date && <span className="mt-1 block text-xs text-destructive">{errors.date}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold">عدد الضيوف</span>
                <input inputMode="numeric" placeholder="مثال: ١٢٠" value={guests} maxLength={5} onChange={(e) => setGuests(e.target.value)} className={inputBase} aria-invalid={!!errors.guests} />
                {errors.guests && <span className="mt-1 block text-xs text-destructive">{errors.guests}</span>}
              </label>
              <button type="button" onClick={openDesktop} className={`${btnPrimary} w-full`}>
                <MessageCircle className="h-4 w-4" /> تواصل واتساب
              </button>
              <p className="text-xs leading-6 text-muted-foreground">يفتح واتساب برسالة جاهزة فيها اسم القاعة وتاريخك وعدد ضيوفك.</p>
            </aside>
          </div>
        </div>
        <SiteFooter />
      </div>
    </div>
  );
}
