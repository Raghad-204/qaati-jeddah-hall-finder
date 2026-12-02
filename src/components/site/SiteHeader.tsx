import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

export function SiteHeader({ variant = "full" }: { variant?: "full" | "back" | "logo" }) {
  return (
    <header className="hidden md:block">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-8">
        <Logo />
        {variant === "full" && (
          <nav className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <Link to="/halls" className="hover:text-primary" activeProps={{ className: "text-primary" }}>
              القاعات
            </Link>
            <Link to="/" hash="steps" className="hover:text-primary">
              كيف تشتغل
            </Link>
            <Link
              to="/add"
              className="inline-flex h-10 items-center rounded-full border border-primary/40 px-5 font-semibold text-primary hover:bg-secondary"
            >
              أضف قاعتك
            </Link>
          </nav>
        )}
        {variant === "back" && (
          <Link to="/halls" className="text-sm font-medium text-muted-foreground hover:text-primary">
            رجوع للقاعات
          </Link>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 hidden bg-footer text-footer-foreground md:block">
      <div className="mx-auto flex h-24 max-w-6xl items-center justify-between px-8 text-sm">
        <span className="font-heading text-2xl font-bold">قاعتي</span>
        <span className="opacity-80">دليل قاعات المناسبات في جدة</span>
        <span className="opacity-80">© ٢٠٢٦ قاعتي</span>
      </div>
    </footer>
  );
}
