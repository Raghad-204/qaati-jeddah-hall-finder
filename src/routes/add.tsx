import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Plus, X } from "lucide-react";
import { AREAS, EVENTS, HALLS, HALL_TYPES } from "@/lib/halls";
import { addHallSchema } from "@/lib/add-hall-schema";
import { submitHall } from "@/lib/submit-hall";
import { SiteFooter, SiteHeader } from "@/components/site/SiteHeader";
import { PillGroup } from "@/components/site/Pill";
import { btnPrimary, cardBase, inputBase } from "@/components/site/ui";

export const Route = createFileRoute("/add")({
  head: () => ({
    meta: [
      { title: "أضف قاعتك — قاعتي" },
      { name: "description", content: "عبّ بيانات قاعتك مرة وحدة، ونراجعها وننشرها مجانًا على قاعتي." },
      { property: "og:title", content: "أضف قاعتك — قاعتي" },
      { property: "og:description", content: "أضف قاعتك على قاعتي مجانًا." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AddHall,
});

type Form = {
  name: string; type: string; events: string[]; area: string; district: string;
  capacity: string; price: string; services: string; images: File[]; whatsapp: string;
};
const EMPTY: Form = { name: "", type: "", events: [], area: "", district: "", capacity: "", price: "", services: "", images: [], whatsapp: "" };
type Errors = Partial<Record<keyof Form, string>>;

function Field({ label, error, hint, children, id }: { label: string; error?: string | undefined; hint?: string; children: ReactNode; id?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-semibold">
        {label} {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
      </label>
      {children}
      {error && <p role="alert" className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function AddHall() {
  const navigate = useNavigate();
  const desktop = useIsDesktop();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const previews = useMemo(() => form.images.map((f) => URL.createObjectURL(f)), [form.images]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => { const n = { ...e }; delete n[k]; return n; });
  };
  const err = (k: keyof Form) => errors[k];
  const cls = (k: keyof Form) => `${inputBase} ${errors[k] ? "border-destructive" : ""}`;


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = addHallSchema.safeParse(form);
    if (!r.success) {
      const next: Errors = {};
      for (const issue of r.error.issues) {
        const k = issue.path[0] as keyof Form;
        if (!next[k]) next[k] = issue.message;
      }
      setErrors(next);
      document.querySelector<HTMLElement>("[aria-invalid='true'], [role='alert']")?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (sending) return;
    setSending(true);
    setSendError("");
    try {
      await submitHall(form);
      navigate({ to: "/submitted" });
    } catch (x) {
      console.error(x);
      setSendError("ما قدرنا نرسل قاعتك، جرّب مرة ثانية.");
      setSending(false);
    }
  };

  const formEl = (
    <form id="add-hall" noValidate onSubmit={submit} className="space-y-5">
      <Field label="اسم القاعة" error={err("name")} id="f-name">
        <input id="f-name" className={cls("name")} placeholder="مثال: قاعة الياسمين" maxLength={100} value={form.name} aria-invalid={!!err("name")} onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="نوع القاعة" error={err("type")}>
        <PillGroup name="نوع القاعة" options={HALL_TYPES} value={form.type} onChange={(v) => set("type", v)} />
      </Field>
      <Field label="المناسبات اللي تناسبها" hint="(اختر أكثر من وحدة)" error={err("events")}>
        <PillGroup multi name="المناسبات" options={EVENTS} value={form.events} onChange={(v) => set("events", form.events.includes(v) ? form.events.filter((x) => x !== v) : [...form.events, v])} />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="المنطقة في جدة" error={err("area")} id="f-area">
          <div className="md:hidden">
            <PillGroup name="المنطقة" options={AREAS} value={form.area} onChange={(v) => set("area", v)} />
          </div>
          <div className="relative hidden md:block">
            <select id="f-area" className={`${cls("area")} appearance-none pe-10`} value={form.area} aria-invalid={!!err("area")} onChange={(e) => set("area", e.target.value)}>
              <option value="">اختر المنطقة</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{a.label} جدة</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </Field>
        <Field label="الحي" error={err("district")} id="f-district">
          <input id="f-district" className={cls("district")} placeholder="مثال: الروضة" maxLength={100} value={form.district} aria-invalid={!!err("district")} onChange={(e) => set("district", e.target.value)} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="السعة (ضيف)" error={err("capacity")} id="f-cap">
          <input id="f-cap" inputMode="numeric" className={cls("capacity")} placeholder="مثال: ٢٠٠" maxLength={6} value={form.capacity} aria-invalid={!!err("capacity")} onChange={(e) => set("capacity", e.target.value)} />
        </Field>
        <Field label="يبدأ السعر من (ريال)" error={err("price")} id="f-price">
          <input id="f-price" inputMode="numeric" className={cls("price")} placeholder="مثال: ١٠٬٠٠٠" maxLength={9} value={form.price} aria-invalid={!!err("price")} onChange={(e) => set("price", e.target.value)} />
        </Field>
      </div>
      <Field label="الخدمات" error={err("services")} id="f-services">
        <textarea id="f-services" rows={3} maxLength={1000} className={`${cls("services")} h-auto py-3`} placeholder="مثال: ضيافة، كوشة، غرفة تجهيز للعروس، مواقف" value={form.services} aria-invalid={!!err("services")} onChange={(e) => set("services", e.target.value)} />
      </Field>
      <Field label="صور القاعة" hint="(٣ صور على الأقل)" error={err("images")} id="f-images">
        <label htmlFor="f-images" className={`flex h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-[14px] border border-dashed bg-background text-xs text-muted-foreground hover:border-accent ${err("images") ? "border-destructive" : "border-input"}`}>
          <Plus className="h-5 w-5 text-primary" />
          أضف صور القاعة
        </label>
        <input id="f-images" type="file" accept="image/*" multiple className="sr-only" aria-invalid={!!err("images")} onChange={(e) => { const files = Array.from(e.target.files ?? []); set("images", [...form.images, ...files].slice(0, 20)); e.target.value = ""; }} />
        {previews.length > 0 && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {previews.map((src, i) => (
              <div key={src} className="relative">
                <img src={src} alt={`صورة ${i + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                <button type="button" aria-label="شيل الصورة" onClick={() => set("images", form.images.filter((_, j) => j !== i))} className="absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-card text-foreground">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Field>
      <Field label="رقم الواتساب" error={err("whatsapp")} id="f-wa">
        <input id="f-wa" dir="ltr" inputMode="numeric" className={`${cls("whatsapp")} text-right`} placeholder="05XXXXXXXX" maxLength={10} value={form.whatsapp} aria-invalid={!!err("whatsapp")} onChange={(e) => set("whatsapp", e.target.value)} />
      </Field>
      {sendError && <p role="alert" className="text-sm text-destructive">{sendError}</p>}
      {desktop && (
        <button type="submit" disabled={sending} className={`${btnPrimary} w-full disabled:opacity-60`}>
          {sending ? "جاري الإرسال..." : "أرسل قاعتك"}
        </button>
      )}
    </form>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile 06 */}
      <div className="px-5 pt-6 md:hidden">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="رجوع" className="flex h-9 w-9 items-center justify-center rounded-full bg-card shadow-card">
            <ChevronRight className="h-4 w-4" />
          </Link>
          <h1 className="text-3xl font-bold">أضف قاعتك</h1>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">عبّ بياناتها مرة وحدة، ونراجعها وننشرها مجانًا.</p>
        <div className={`${cardBase} mt-5 p-4`}>{!desktop && formEl}</div>
        <div className="sticky bottom-0 z-40 -mx-5 mt-5 bg-background px-5 py-4">
          <button type="submit" form="add-hall" disabled={sending} className={`${btnPrimary} w-full disabled:opacity-60`}>{sending ? "جاري الإرسال..." : "أرسل قاعتك"}</button>
        </div>
      </div>

      {/* Desktop W03 */}
      <div className="hidden md:block">
        <SiteHeader variant="back" />
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_1.15fr] items-start gap-12 px-8 pt-6">
          <div>
            <h1 className="text-5xl leading-snug font-bold">
              عندك قاعة؟
              <br />
              <span className="text-primary">خلّ الناس تلقاها</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
              عبّ بيانات قاعتك مرة وحدة، ونراجعها وننشرها مجانًا، ويوصلك الناس على واتساب مباشرة.
            </p>
            <img src={HALLS[0]!.images[1]} alt="طاولات قاعة مجهزة لمناسبة" className="mt-8 aspect-[4/3] w-full max-w-md rounded-t-[200px] rounded-b-2xl object-cover" />
          </div>
          <div className={`${cardBase} p-8`}>{desktop && formEl}</div>
        </div>
        <SiteFooter />
      </div>
    </div>
  );
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}
