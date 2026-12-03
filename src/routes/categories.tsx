import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { MobileNav } from "@/components/site/MobileNav";
import { ArchArt } from "@/components/site/ArchArt";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "الأقسام — قاعتي" },
      { name: "description", content: "تصفح قاعات جدة حسب نوعها: مستقلة، فندقية، واستراحات." },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <div className="min-h-screen bg-background px-5 pt-6">
      <div className="flex items-center gap-3">
        <Link to="/" aria-label="رجوع" className="flex h-9 w-9 items-center justify-center rounded-full bg-card shadow-card">
          <ChevronRight className="h-4 w-4" />
        </Link>
        <h1 className="text-2xl font-bold">الأقسام</h1>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {CATEGORIES.map((c) => {
          const inner = (
            <>
              <div className="flex h-24 items-end justify-center rounded-t-full bg-secondary text-accent">
                <ArchArt className="w-16" />
              </div>
              <p className="mt-3 text-center text-sm font-semibold">{c.label}</p>
            </>
          );
          return c.type ? (
            <Link key={c.label} to="/halls" search={{ type: c.type }} className="block rounded-2xl bg-card p-4 shadow-card">
              {inner}
            </Link>
          ) : (
            <div key={c.label} aria-disabled="true" className="relative rounded-2xl bg-card p-4 opacity-60 shadow-card">
              <span className="absolute top-3 right-3 z-10 rounded-full bg-primary px-2.5 py-0.5 text-xs text-primary-foreground">قريبًا</span>
              {inner}
            </div>
          );
        })}
      </div>
      <MobileNav />
    </div>
  );
}
