import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MapPin, Search as SearchIcon } from "lucide-react";
import { HALLS, filterHalls, arNum } from "@/lib/halls";
import { filterSearch, hallsWord, parseSearch, summaryChips, type Search } from "@/lib/search";
import { useFavorites } from "@/lib/favorites";
import { SiteFooter, SiteHeader } from "@/components/site/SiteHeader";
import { MobileNav } from "@/components/site/MobileNav";
import { FilterBar, FilterStack } from "@/components/site/Filters";
import { HallCard } from "@/components/site/HallCard";
import { LogoMark, Logo } from "@/components/site/Logo";
import { DomeArt } from "@/components/site/ArchArt";
import { btnPrimary } from "@/components/site/ui";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>) => parseSearch(s),
  head: () => ({
    meta: [
      { title: "قاعتي — قاعتك أقرب مما تتوقع" },
      { name: "description", content: "قارن قاعات جدة بأسعارها وسعتها ومكانها في مكان واحد، وتواصل مع صاحب القاعة على واتساب." },
      { property: "og:title", content: "قاعتي — قاعتك أقرب مما تتوقع" },
      { property: "og:description", content: "قارن قاعات جدة بأسعارها وسعتها ومكانها في مكان واحد." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  { n: "١", title: "اختار مناسبتك", text: "النوع، وعدد الضيوف، والميزانية، والمنطقة." },
  { n: "٢", title: "قارن القاعات", text: "الصور والأسعار والسعة والخدمات بدون اتصالات." },
  { n: "٣", title: "تواصل واتساب", text: "رسالة جاهزة فيها اسم القاعة وتاريخك وعدد ضيوفك." },
];

function greeting() {
  return new Date().getHours() < 12 ? "صباح الخير" : "مساء الخير";
}

function Index() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Search>(search);
  const [welcome, setWelcome] = useState(true);
  const [hello, setHello] = useState("مساء الخير");
  const favs = useFavorites();
  const results = filterHalls(HALLS, filterSearch(search));
  const chips = summaryChips(search);

  useEffect(() => setDraft(search), [search]);
  useEffect(() => {
    setHello(greeting());
    if (sessionStorage.getItem("qaati-welcomed") === "1" || Object.keys(search).length > 0) setWelcome(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startApp = () => {
    sessionStorage.setItem("qaati-welcomed", "1");
    setWelcome(false);
  };
  const submitDesktop = () => {
    navigate({ to: "/", search: draft, hash: "results", resetScroll: false });
  };
  const submitMobile = () => navigate({ to: "/halls", search: draft });

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile 01: welcome */}
      {welcome && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background px-6 pt-6 pb-8 md:hidden">
          <Logo size={30} textClass="text-xl text-primary" />
          <div className="mt-6 flex flex-1 items-end justify-center rounded-t-[140px] bg-secondary px-6 pb-4 text-accent">
            <DomeArt className="w-full max-w-[260px]" />
          </div>
          <h1 className="mt-8 text-4xl leading-tight font-bold">
            قاعتك أقرب
            <br />
            <span className="text-primary">مما تتوقع</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            قاعات جدة بأسعارها وسعتها ومكانها، في مكان واحد.
          </p>
          <div className="mt-6 flex justify-center gap-1.5" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-border" />
            <span className="h-1.5 w-1.5 rounded-full bg-border" />
            <span className="h-1.5 w-5 rounded-full bg-primary" />
          </div>
          <button type="button" onClick={startApp} className={`${btnPrimary} mt-5 w-full`}>
            ابدأ
          </button>
          <Link to="/add" onClick={startApp} className="mt-4 text-center text-sm font-semibold text-primary">
            عندك قاعة؟ أضفها هنا
          </Link>
        </div>
      )}

      {/* Mobile 02: home */}
      <div className="px-5 pt-6 md:hidden">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{hello}</h1>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> جدة
            </p>
          </div>
          <LogoMark size={36} />
        </div>
        <form
          className="relative mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            submitMobile();
          }}
        >
          <SearchIcon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="ابحث باسم القاعة أو الحي"
            placeholder="ابحث باسم القاعة أو الحي"
            value={draft.q ?? ""}
            maxLength={80}
            onChange={(e) => {
              const next = { ...draft };
              if (e.target.value) next.q = e.target.value;
              else delete next.q;
              setDraft(next);
            }}
            className="h-[52px] w-full rounded-[14px] bg-card ps-11 pe-4 text-sm shadow-card outline-hidden placeholder:text-muted-foreground/70"
          />
        </form>
        <div className="mt-4">
          <FilterStack value={draft} onChange={setDraft} onSubmit={submitMobile} />
        </div>
        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">مختارة لك هالأسبوع</h2>
          <Link to="/halls" className="text-xs font-semibold text-muted-foreground">
            الكل
          </Link>
        </div>
        <div className="-mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
          {HALLS.slice(0, 4).map((h) => (
            <div key={h.id} className="w-[72%] shrink-0 snap-start">
              <HallCard hall={h} search={{}} fav={favs.has(h.id)} onFav={() => favs.toggle(h.id)} />
            </div>
          ))}
        </div>
        <MobileNav />
      </div>

      {/* Desktop W01 */}
      <div className="hidden md:block">
        <SiteHeader />
        <section className="mx-auto grid max-w-6xl grid-cols-2 items-center gap-12 px-8 pt-6">
          <div>
            <p className="text-sm text-muted-foreground">لكل مناسبة مكانها في جدة</p>
            <h1 className="mt-3 text-6xl leading-[1.25] font-bold">
              قاعتك أقرب
              <br />
              <span className="text-primary">مما تتوقع</span>
            </h1>
            <p className="mt-5 max-w-md leading-8 text-muted-foreground">
              قارن قاعات جدة بالسعر والسعة والموقع في مكان واحد، وتواصل مع صاحب القاعة مباشرة بدون مشاوير.
            </p>
          </div>
          <div className="overflow-hidden rounded-t-[220px] rounded-b-2xl">
            <img src={HALLS[0]!.images[2]} alt="ممر دخول قاعة الياسمين بالورد" fetchPriority="high" className="aspect-[5/4] w-full object-cover" />
          </div>
        </section>
        <div className="mx-auto -mt-10 max-w-6xl px-8 relative">
          <FilterBar value={draft} onChange={setDraft} onSubmit={submitDesktop} />
        </div>

        <section id="results" className="mx-auto mt-16 max-w-6xl scroll-mt-6 px-8">
          <div className="flex items-end justify-between gap-6">
            <h2 className="text-3xl font-bold">
              {results.length > 0
                ? `لقينا لك ${arNum(results.length)} ${hallsWord(results.length)}`
                : "ما لقينا قاعة بهالمواصفات"}
            </h2>
            <p className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>{chips.length ? chips.join(" · ") : "كل القاعات"}</span>
              <a href="#filters" className="font-semibold text-primary underline underline-offset-4">
                تعديل
              </a>
            </p>
          </div>
          {results.length > 0 ? (
            <div className="mt-6 grid grid-cols-3 gap-x-6 gap-y-10">
              {results.map((h) => (
                <HallCard key={h.id} hall={h} search={search} fav={favs.has(h.id)} onFav={() => favs.toggle(h.id)} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-card p-12 text-center shadow-card">
              <p className="text-muted-foreground">جرّب توسّع الميزانية أو تختار منطقة ثانية.</p>
              <a href="#filters" className={`${btnPrimary} mt-6`}>
                عدّل البحث
              </a>
            </div>
          )}
        </section>

        <section id="steps" className="mx-auto mt-24 grid max-w-6xl scroll-mt-6 grid-cols-[1fr_3fr] gap-10 px-8">
          <h2 className="text-3xl leading-snug font-bold">
            ثلاث خطوات
            <br />
            وتلقى قاعتك
          </h2>
          <ol className="grid grid-cols-3 gap-8">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t border-foreground/20 pt-4">
                <p className="font-semibold">
                  {s.n}. {s.title}
                </p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto mt-24 max-w-6xl px-8">
          <div className="grid grid-cols-2 overflow-hidden rounded-3xl bg-primary">
            <div className="flex flex-col justify-center p-12 text-primary-foreground">
              <h2 className="text-3xl font-bold">عندك قاعة؟ خلّ الناس تلقاها</h2>
              <p className="mt-3 text-sm leading-7 opacity-85">أضف قاعتك ببياناتها وصورها، نراجعها وننشرها مجانًا.</p>
              <Link to="/add" className="mt-6 inline-flex h-11 w-fit items-center rounded-[14px] bg-card px-6 text-sm font-semibold text-primary">
                أضف قاعتك
              </Link>
            </div>
            <img src={HALLS[0]!.images[0]} alt="صالة قاعة الياسمين" loading="lazy" className="h-full min-h-80 w-full object-cover" />
          </div>
        </section>
        <SiteFooter />
      </div>
    </div>
  );
}
