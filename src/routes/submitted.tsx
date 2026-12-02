import { createFileRoute, Link } from "@tanstack/react-router";
import { HALLS } from "@/lib/halls";
import { SiteHeader } from "@/components/site/SiteHeader";
import { DomeArt } from "@/components/site/ArchArt";
import { btnOutline } from "@/components/site/ui";

export const Route = createFileRoute("/submitted")({
  head: () => ({
    meta: [
      { title: "وصلتنا قاعتك — قاعتي" },
      { name: "description", content: "بنراجع بيانات قاعتك وصورها ونرسل لك على واتساب أول ما تنشر." },
      { property: "og:title", content: "وصلتنا قاعتك — قاعتي" },
      { property: "og:description", content: "بنراجع بيانات قاعتك وصورها خلال يومين." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Submitted,
});

const MESSAGE = "بنراجع البيانات والصور خلال يومين، ونرسل لك على واتساب أول ما تنشر.";

function Submitted() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen flex-col px-6 pt-24 pb-8 text-center md:hidden">
        <div className="mx-auto flex h-48 w-44 items-end justify-center rounded-t-full bg-secondary px-4 pb-3 text-accent">
          <DomeArt className="w-full" />
        </div>
        <h1 className="mt-8 text-4xl font-bold text-primary">وصلتنا قاعتك</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">{MESSAGE}</p>
        <Link to="/" className={`${btnOutline} mt-auto w-full`}>رجوع للرئيسية</Link>
      </div>
      <div className="hidden md:block">
        <SiteHeader variant="logo" />
        <div className="mx-auto flex max-w-xl flex-col items-center px-8 pt-16 pb-24 text-center">
          <img src={HALLS[0]!.images[2]} alt="مدخل قاعة مزين بالورد" className="h-56 w-48 rounded-t-full rounded-b-2xl object-cover" />
          <h1 className="mt-6 text-4xl font-bold text-primary">وصلتنا قاعتك</h1>
          <p className="mt-3 text-sm text-muted-foreground">{MESSAGE}</p>
          <Link to="/halls" className={`${btnOutline} mt-6 h-11 text-sm`}>رجوع للقاعات</Link>
        </div>
      </div>
    </div>
  );
}
