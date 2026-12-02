import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { arNum, arPrice, areaLabel, typeLabel, type Hall } from "@/lib/halls";
import type { Search } from "@/lib/search";

function FavButton({ on, onToggle, className = "" }: { on: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label={on ? "شيل من المفضلة" : "أضف للمفضلة"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-primary ${className}`}
    >
      <Heart className="h-4 w-4" fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export { FavButton };

type Props = { hall: Hall; search: Search; fav: boolean; onFav: () => void };

export function HallCard({ hall, search, fav, onFav }: Props) {
  return (
    <Link to="/halls/$id" params={{ id: hall.id }} search={search} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
        <img src={hall.images[0]} alt={hall.name} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        <span className="absolute top-3 right-3 rounded-full bg-card px-3 py-1 text-xs font-medium text-foreground">
          {typeLabel(hall.type)}
        </span>
        <FavButton on={fav} onToggle={onFav} className="absolute top-3 left-3" />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-xl font-bold">{hall.name}</h3>
          <p className="text-xs text-muted-foreground">
            {hall.district}، {areaLabel(hall.area)} · حتى {arNum(hall.capacity)} ضيف
          </p>
        </div>
        <p className="shrink-0 pt-1 text-sm text-muted-foreground">من {arPrice(hall.price)}</p>
      </div>
    </Link>
  );
}

export function HallRow({ hall, search }: { hall: Hall; search: Search }) {
  return (
    <Link
      to="/halls/$id"
      params={{ id: hall.id }}
      search={search}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-card p-3 shadow-card"
    >
      <img src={hall.images[0]} alt={hall.name} loading="lazy" className="h-20 w-20 rounded-xl object-cover" />
      <div className="min-w-0">
        <h3 className="truncate text-lg font-bold">{hall.name}</h3>
        <p className="truncate text-xs text-muted-foreground">
          {hall.district} · حتى {arNum(hall.capacity)} ضيف
        </p>
        <p className="mt-1 text-xs text-muted-foreground">من {arPrice(hall.price)}</p>
      </div>
      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">التفاصيل</span>
    </Link>
  );
}
