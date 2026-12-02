import type { Option } from "@/lib/halls";

export function PillGroup({
  options,
  value,
  onChange,
  multi = false,
  name,
}: {
  options: Option[];
  value: string | string[];
  onChange: (v: string) => void;
  multi?: boolean;
  name: string;
}) {
  const isOn = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id);
  return (
    <div role={multi ? "group" : "radiogroup"} aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role={multi ? "checkbox" : "radio"}
          aria-checked={isOn(o.id)}
          onClick={() => onChange(o.id)}
          className={`h-9 rounded-full border px-4 text-sm font-medium transition-colors ${
            isOn(o.id)
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:border-accent"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
