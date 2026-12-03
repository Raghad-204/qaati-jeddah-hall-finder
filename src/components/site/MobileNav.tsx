import { Link, useLocation } from "@tanstack/react-router";
import { CirclePlus, Heart, Home, LayoutGrid } from "lucide-react";

export function MobileNav() {
  const loc = useLocation();
  const fav = (loc.search as Record<string, unknown>)["fav"] === "1";
  const items = [
    { key: "home", label: "الرئيسية", Icon: Home, active: loc.pathname === "/", to: "/" as const, search: {} },
    { key: "categories", label: "الأقسام", Icon: LayoutGrid, active: loc.pathname === "/categories" || (loc.pathname === "/halls" && !fav), to: "/categories" as const, search: {} },
    { key: "fav", label: "المفضلة", Icon: Heart, active: loc.pathname === "/halls" && fav, to: "/halls" as const, search: { fav: "1" } },
    { key: "add", label: "أضف قاعتك", Icon: CirclePlus, active: loc.pathname === "/add", to: "/add" as const, search: {} },
  ];
  return (
    <>
      <div className="h-28 md:hidden" aria-hidden />
      <nav
        aria-label="التنقل"
        className="fixed inset-x-4 bottom-4 z-40 flex h-16 items-center justify-around rounded-full bg-card shadow-card md:hidden"
      >
        {items.map(({ key, label, Icon, active, to, search }) => (
          <Link
            key={key}
            to={to}
            search={search}
            aria-label={label}
            className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </Link>
        ))}
      </nav>
    </>
  );
}
