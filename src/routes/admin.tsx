import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { rowToHall, type HallRow } from "@/lib/hall-row";
import { EVENTS, arNum, arPrice, areaLabel, labelOf, typeLabel } from "@/lib/halls";
import { SiteHeader } from "@/components/site/SiteHeader";
import { btnOutline, btnPrimary, cardBase, inputBase } from "@/components/site/ui";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "لوحة الإدارة — قاعتي" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function useUser() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

function AdminPage() {
  const user = useUser();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader variant="logo" />
      <main className="mx-auto max-w-4xl px-5 pt-6 pb-16 md:px-8">
        {user === undefined ? (
          <p className="text-center text-sm text-muted-foreground">جاري التحميل...</p>
        ) : user ? (
          <AdminGate user={user} />
        ) : (
          <SignIn />
        )}
      </main>
    </div>
  );
}

function SignIn() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setMsg("الإيميل أو كلمة المرور غلط، أو الإيميل ما تأكد للحين.");
    } else {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      setMsg(error ? "ما قدرنا ننشئ الحساب. تأكد من الإيميل وخل كلمة المرور ٦ خانات أو أكثر." : "أرسلنا لك رابط تأكيد على إيميلك. افتحه وبعدها سجّل دخول.");
    }
    setBusy(false);
  };
  return (
    <div className={`${cardBase} mx-auto max-w-md p-6 md:p-8`}>
      <h1 className="text-3xl font-bold text-primary">{mode === "in" ? "دخول الإدارة" : "إنشاء حساب"}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="a-email" className="mb-2 block text-xs font-semibold">الإيميل</label>
          <input id="a-email" type="email" dir="ltr" required className={`${inputBase} text-right`} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="a-pass" className="mb-2 block text-xs font-semibold">كلمة المرور</label>
          <input id="a-pass" type="password" dir="ltr" required minLength={6} className={`${inputBase} text-right`} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
        <button type="submit" disabled={busy} className={`${btnPrimary} w-full disabled:opacity-60`}>
          {mode === "in" ? "دخول" : "إنشاء حساب"}
        </button>
      </form>
      <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="mt-4 w-full text-center text-sm font-semibold text-primary underline underline-offset-4">
        {mode === "in" ? "ما عندك حساب؟ أنشئ حساب" : "عندك حساب؟ سجّل دخول"}
      </button>
    </div>
  );
}

function SignOut() {
  const qc = useQueryClient();
  return (
    <button type="button" className={`${btnOutline} h-11 text-sm`} onClick={async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); }}>
      تسجيل خروج
    </button>
  );
}

function AdminGate({ user }: { user: User }) {
  const role = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return data === true;
    },
  });
  if (role.isPending) return <p className="text-center text-sm text-muted-foreground">جاري التحميل...</p>;
  if (!role.data)
    return (
      <div className="flex flex-col items-center gap-4 pt-16 text-center">
        <h1 className="text-4xl font-bold text-primary">غير مصرح</h1>
        <p className="text-sm text-muted-foreground">هالصفحة لإدارة قاعتي بس.</p>
        <SignOut />
      </div>
    );
  return <PendingList />;
}

function PendingList() {
  const qc = useQueryClient();
  const pending = useQuery({
    queryKey: ["halls", "pending"],
    queryFn: async () => {
      const { data, error } = await supabase.from("halls").select("*").eq("status", "pending").order("created_at", { ascending: false });
      if (error) throw error;
      return (data as HallRow[]).map((r) => ({ ...rowToHall(r), createdAt: r.created_at }));
    },
  });
  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "rejected" }) => {
      const { error } = await supabase.from("halls").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["halls"] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold md:text-4xl">قاعات تنتظر المراجعة</h1>
        <SignOut />
      </div>
      {setStatus.isError && <p role="alert" className="mt-4 text-sm text-destructive">ما قدرنا نحدّث القاعة، جرّب مرة ثانية.</p>}
      {pending.isPending ? (
        <p className="mt-8 text-sm text-muted-foreground">جاري التحميل...</p>
      ) : pending.isError ? (
        <p className="mt-8 text-sm text-destructive">ما قدرنا نجيب القاعات.</p>
      ) : pending.data.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">ما فيه قاعات تنتظر المراجعة.</p>
      ) : (
        <div className="mt-6 space-y-5">
          {pending.data.map((h) => (
            <article key={h.id} className={`${cardBase} p-5`}>
              <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
                {h.images.map((src, i) => (
                  <img key={src} src={src} alt={`${h.name} صورة ${arNum(i + 1)}`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
                ))}
              </div>
              <h2 className="mt-4 text-2xl font-bold">{h.name}</h2>
              <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                <Row k="النوع" v={typeLabel(h.type)} />
                <Row k="المكان" v={`${areaLabel(h.area)} جدة · ${h.district}`} />
                <Row k="السعة" v={`${arNum(h.capacity)} ضيف`} />
                <Row k="يبدأ من" v={arPrice(h.price)} />
                <Row k="المناسبات" v={h.events.map((e) => labelOf(EVENTS, e) ?? e).join("، ")} />
                <Row k="واتساب" v={h.whatsapp} />
              </dl>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{h.about}</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button type="button" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: h.id, status: "approved" })} className={`${btnPrimary} disabled:opacity-60`}>قبول</button>
                <button type="button" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: h.id, status: "rejected" })} className={`${btnOutline} disabled:opacity-60`}>رفض</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 font-semibold">{k}:</dt>
      <dd className="min-w-0 text-muted-foreground">{v}</dd>
    </div>
  );
}
