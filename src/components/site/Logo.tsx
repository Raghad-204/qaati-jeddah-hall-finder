import { Link } from "@tanstack/react-router";
import logo from "@/assets/qaati-logo.png.asset.json";

export function Logo({ size = 32, textClass = "text-2xl text-primary" }: { size?: number; textClass?: string }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2" aria-label="قاعتي — الرئيسية">
      <img src={logo.url} alt="" width={size} height={size} className="rounded-lg" style={{ width: size, height: size }} />
      <span className={`font-heading font-bold leading-none ${textClass}`}>قاعتي</span>
    </Link>
  );
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return <img src={logo.url} alt="قاعتي" width={size} height={size} className="rounded-xl" style={{ width: size, height: size }} />;
}
