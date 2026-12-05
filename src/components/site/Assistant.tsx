import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart, MessageCircle, Send, X } from "lucide-react";
import { chatAssistant } from "@/lib/assistant.functions";
import { arNum, arPrice, type Hall } from "@/lib/halls";
import { useFavorites } from "@/lib/favorites";
import type { AssistantAction } from "@/lib/assistant-tools";

type Msg = { role: "user" | "assistant"; text: string; halls?: Hall[]; action?: AssistantAction | undefined };
const CHIPS = ["زواج ٣٠٠ شخص", "قاعة فندقية", "استراحة لعزيمة"];

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const ask = useServerFn(chatAssistant);
  const favs = useFavorites();
  const end = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const m = useMutation({
    mutationFn: (turns: Msg[]) => ask({ data: { turns: turns.map(({ role, text }) => ({ role, text })) } }),
    onSuccess: (r) => {
      const a = r.action;
      if (a?.kind === "favorite") (a.op === "add" ? favs.add : favs.remove)(a.hallId);
      setMsgs((p) => [...p, { role: "assistant", text: r.reply, halls: r.halls, action: a }]);
    },
    onError: () => setMsgs((p) => [...p, { role: "assistant", text: "صار خطأ بسيط، جرّب مرة ثانية." }]),
  });
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, m.isPending]);
  useEffect(() => { if (open && !m.isPending) inputRef.current?.focus(); }, [open, m.isPending]);

  const send = (t: string) => {
    const v = t.trim().slice(0, 600);
    if (!v || m.isPending) return;
    const next = [...msgs, { role: "user" as const, text: v }];
    setMsgs(next);
    setText("");
    m.mutate(next.slice(-20));
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          aria-label="مساعد قاعتي"
          onClick={() => setOpen(true)}
          className="fixed bottom-24 left-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#5B3A70] text-[#F7F3EF] shadow-card md:bottom-6 md:left-6"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-label="مساعد قاعتي"
          className="fixed inset-x-3 bottom-24 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-3xl bg-background shadow-card md:inset-x-auto md:bottom-6 md:left-6 md:h-[560px] md:max-h-[80vh] md:w-[380px]"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div className="min-w-0">
              <p className="truncate text-lg font-bold">مساعد قاعتي</p>
              <p className="text-xs opacity-85">قول لي وش مناسبتك وأقترح لك قاعات</p>
            </div>
            <button type="button" aria-label="إغلاق المساعد" onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-card/15">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.length === 0 && (
              <p className="text-sm leading-7 text-muted-foreground">هلا! وش نوع مناسبتك، وكم عدد ضيوفك، وأي منطقة في جدة؟</p>
            )}
            {msgs.map((msg, i) => (
              <div key={i} className={msg.role === "user" ? "flex justify-start" : ""}>
                {msg.role === "user" ? (
                  <p className="max-w-[85%] rounded-2xl bg-primary px-4 py-2 text-sm text-primary-foreground">{msg.text}</p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm leading-7 text-foreground">{msg.text}</p>
                    {msg.action?.kind === "favorite" && (
                      <p className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
                        <Heart className="h-3.5 w-3.5" fill={msg.action.op === "add" ? "currentColor" : "none"} />
                        {msg.action.op === "add" ? `انحفظت ${msg.action.hallName} في المفضلة` : `انشالت ${msg.action.hallName} من المفضلة`}
                      </p>
                    )}
                    {msg.action?.kind === "whatsapp" && (
                      <div className="space-y-3 rounded-2xl bg-card p-3 shadow-card">
                        <p className="text-xs font-semibold text-muted-foreground">رسالة جاهزة لـ {msg.action.draft.hallName}</p>
                        <p className="rounded-xl bg-secondary p-3 text-sm leading-7">{msg.action.draft.message}</p>
                        {msg.action.draft.overCapacity && (
                          <p className="text-xs font-medium text-destructive">تنبيه: عدد ضيوفك أكثر من سعة القاعة (حتى {arNum(msg.action.draft.capacity)} ضيف).</p>
                        )}
                        <a href={msg.action.draft.url} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-[14px] bg-primary text-sm font-semibold text-primary-foreground">
                          <MessageCircle className="h-4 w-4" /> أرسل على واتساب القاعة
                        </a>
                        <p className="text-[11px] text-muted-foreground">الحجز النهائي يكون مع صاحب القاعة.</p>
                      </div>
                    )}
                    {msg.halls?.map((h) => (
                      <Link
                        key={h.id}
                        to="/halls/$id"
                        params={{ id: h.id }}
                        onClick={() => setOpen(false)}
                        className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-card p-2 shadow-card"
                      >
                        <img src={h.images[0]} alt={h.name} loading="lazy" className="h-14 w-14 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-bold">{h.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{h.district} · حتى {arNum(h.capacity)} ضيف</p>
                          <p className="text-xs font-semibold text-primary">يبدأ من {arPrice(h.price)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {m.isPending && <p className="text-sm text-muted-foreground" aria-live="polite">يدور لك...</p>}
            <div ref={end} />
          </div>
          {msgs.length === 0 && (
            <div className="flex gap-2 overflow-x-auto px-4 pb-2">
              {CHIPS.map((c) => (
                <button key={c} type="button" disabled={m.isPending} onClick={() => send(c)} className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-primary disabled:opacity-50">
                  {c}
                </button>
              ))}
            </div>
          )}
          <form
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-foreground/10 p-3"
            onSubmit={(e) => { e.preventDefault(); send(text); }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              aria-label="اكتب طلبك"
              placeholder="مثلًا: قاعة لـ ٢٠٠ شخص وسط جدة"
              value={text}
              maxLength={600}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }}
              className="h-11 resize-none rounded-[14px] bg-card px-4 py-2.5 text-sm shadow-card outline-hidden"
            />
            <button type="submit" aria-label="إرسال" disabled={m.isPending || !text.trim()} className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-primary text-primary-foreground disabled:opacity-50">
              <Send className="h-4 w-4 -scale-x-100" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
