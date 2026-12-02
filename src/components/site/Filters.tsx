import { ChevronDown } from "lucide-react";
import { AREAS, BUDGETS, EVENTS, GUESTS, type Option } from "@/lib/halls";
import type { Search } from "@/lib/search";
import { PillGroup } from "./Pill";
import { btnPrimary } from "./ui";

type Key = "event" | "guests" | "budget" | "area";
const FIELDS: { key: Key; label: string; options: Option[] }[] = [
  { key: "event", label: "نوع المناسبة", options: EVENTS },
  { key: "guests", label: "عدد الضيوف", options: GUESTS },
  { key: "budget", label: "الميزانية (ريال)", options: BUDGETS },
  { key: "area", label: "المنطقة", options: AREAS },
];

type Props = { value: Search; onChange: (v: Search) => void; onSubmit: () => void };

function setKey(value: Search, key: Key, v: string | undefined): Search {
  const next = { ...value };
  if (v) next[key] = v;
  else delete next[key];
  return next;
}

export function FilterBar({ value, onChange, onSubmit }: Props) {
  return (
    <form
      id="filters"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="grid scroll-mt-24 grid-cols-[repeat(4,minmax(0,1fr))_auto] items-end gap-4 rounded-2xl bg-card p-5 shadow-card"
    >
      {FIELDS.map((f) => (
        <label key={f.key} className="block">
          <span className="mb-2 block text-xs font-semibold text-foreground">{f.label}</span>
          <span className="relative block">
            <select
              value={value[f.key] ?? ""}
              onChange={(e) => onChange(setKey(value, f.key, e.target.value || undefined))}
              className="h-[52px] w-full appearance-none rounded-[14px] border border-input bg-background pe-10 ps-4 text-sm text-foreground outline-hidden focus:border-accent"
            >
              <option value="">الكل</option>
              {f.options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </span>
        </label>
      ))}
      <button type="submit" className={btnPrimary}>
        اعرض القاعات
      </button>
    </form>
  );
}

export function FilterStack({ value, onChange, onSubmit }: Props) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-5 rounded-2xl bg-card p-4 shadow-card"
    >
      {FIELDS.map((f) => (
        <div key={f.key}>
          <p className="mb-2 text-xs font-semibold text-foreground">{f.label}</p>
          <PillGroup
            name={f.label}
            options={f.options}
            value={value[f.key] ?? ""}
            onChange={(id) => onChange(setKey(value, f.key, value[f.key] === id ? undefined : id))}
          />
        </div>
      ))}
      <button type="submit" className={`${btnPrimary} w-full`}>
        اعرض القاعات
      </button>
    </form>
  );
}
