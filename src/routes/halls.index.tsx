import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { approvedHallsQuery } from "@/lib/halls-query";
import { arNum, arPrice, filterHalls } from "@/lib/halls";
import { filterSearch, hallsWord, parseSearch, summaryChips } from "@/lib/search";
import { useFavorites } from "@/lib/favorites";
import { SiteFooter, SiteHeader } from "@/components/site/SiteHeader";
import { MobileNav } from "@/components/site/MobileNav";
import { FavButton, HallCard, HallRow } from "@/components/site/HallCard";
import { ArchArt } from "@/components/site/ArchArt";
import { btnPrimary } from "@/components/site/ui";
import { CATEGORIES } from "@/lib/categories";

export const Route = createFileRoute("/halls/")({
  validateSearch: (s: Record<string, unknown>) => parseSearch(s),
  loader: ({ context }) => context.queryClient.ensureQueryData(approvedHallsQuery),
  head: () => ({
    meta: [
      { title: "القاعات — قاعتي" },
      { name: "description", content: "قاعات المناسبات في جدة اللي تناسب مناسبتك وعدد ضيوفك وميزانيتك." },
      { property: "og:title", content: "القاعات — قاعتي" },
      { property: "og:description", content: "قاعات المناسبات في جدة بأسعارها وسعتها." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HallsPage,
});

function HallsPage() {
  const search = Route.useSearch();
  const favs = useFavorites();
  const isFav = search.fav === "1";
  const { data: halls } = useSuspenseQuery(approvedHallsQuery);
  const base = filterHalls(halls, filterSearch(search));
  const typed = search.type ? base.filter((h) => h.type === search.type) : base;
  const results = isFav ? typed.filter((h) => favs.has(h.id)) : typed;
  const category = CATEGORIES.find((c) => c.type === search.type);
  const chips = summaryChips(search);
  const { fav: _f, ...editSearch } = search;
  const title = isFav
    ? "المفضلة"
    : category
      ? category.label
    : results.length
      ? `لقينا لك ${arNum(results.length)} ${hallsWord(results.length)}`
      : "نتائج البحث";
  const [first, ...rest] = results;

  const empty = (
    <div className="flex flex-col items-center px-6 pt-16 text-center">
      <div className="flex h-44 w-44 items-end justify-center rounded-t-full bg-secondary text-accent">
        <ArchArt className="w-32" />
      </div>
      <h2 className="mt-6 text-2xl font-bold text-primary">
        {isFav ? "ما عندك قاعات بالمفضلة" : "ما لقينا قاعة بهالمواصفات"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {isFav ? "اضغط على القلب في أي قاعة عشان تحفظها هنا." : "جرّب توسّع الميزانية أو تختار منطقة ثانية."}
      </p>
      <Link to="/" search={editSearch} hash="filters" className={`${btnPrimary} mt-6`}>
        {isFav ? "تصفح القاعات" : "عدّل البحث"}
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile 03 / 04 */}
      <div className="px-5 pt-6 md:hidden">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          {category ? (
            <Link to="/categories" aria-label="رجوع" className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card shadow-card">
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link to="/" search={editSearch} aria-label="رجوع" className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card shadow-card">
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
          <h1 className="min-w-0 text-2xl leading-normal font-bold">{results.length || isFav || category ? title : "نتائج البحث"}</h1>
        </div>
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {chips.map((c, i) => (
              <span key={c} className={`rounded-full px-3 py-1 text-xs ${i === 0 ? "bg-primary text-primary-foreground" : "bg-card text-foreground"}`}>
                {c}
              </span>
            ))}
            <Link to="/" search={editSearch} className="text-xs font-semibold text-primary underline underline-offset-4">
              تعديل
            </Link>
          </div>
        )}
        {first ? (
          <>
            <Link to="/halls/$id" params={{ id: first.id }} search={editSearch} className="mt-4 block overflow-hidden rounded-2xl bg-card shadow-card">
              <div className="relative">
                <img src={first.images[0]} alt={first.name} className="aspect-[16/9] w-full object-cover" />
                <span className="absolute top-3 right-3 rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground">الأقرب لك</span>
                <FavButton on={favs.has(first.id)} onToggle={() => favs.toggle(first.id)} className="absolute top-3 left-3" />
              </div>
              <div className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold">{first.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    {first.district} · حتى {arNum(first.capacity)} ضيف
                  </p>
                </div>
                <p className="shrink-0 text-sm text-muted-foreground">من {arPrice(first.price)}</p>
              </div>
            </Link>
            {rest.length > 0 && (
              <>
                <h2 className="mt-6 text-xl font-bold">قاعات ثانية تناسبك</h2>
                <div className="mt-3 space-y-3">
                  {rest.map((h) => (
                    <HallRow key={h.id} hall={h} search={editSearch} />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          empty
        )}
        <MobileNav />
      </div>

      {/* Desktop */}
      <div className="hidden md:block">
        <SiteHeader />
        <section className="mx-auto max-w-6xl px-8 pt-6">
          <div className="flex items-end justify-between gap-6">
            <h1 className="text-4xl font-bold">{title}</h1>
            <p className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>{chips.length ? chips.join(" · ") : "كل القاعات"}</span>
              <Link to="/" search={editSearch} hash="filters" className="font-semibold text-primary underline underline-offset-4">
                تعديل
              </Link>
            </p>
          </div>
          {results.length ? (
            <div className="mt-8 grid grid-cols-3 gap-x-6 gap-y-10">
              {results.map((h) => (
                <HallCard key={h.id} hall={h} search={editSearch} fav={favs.has(h.id)} onFav={() => favs.toggle(h.id)} />
              ))}
            </div>
          ) : (
            empty
          )}
        </section>
        <SiteFooter />
      </div>
    </div>
  );
}
