import Link from "next/link";

type Page = "overview" | "agenda" | "townhalls" | "votes" | "mandates" | "transparency";

const links: { id: Page; label: string; href: string }[] = [
  { id: "overview", label: "Overview", href: "/#overview" },
  { id: "agenda", label: "Agenda", href: "/agenda" },
  { id: "townhalls", label: "Townhalls", href: "/townhalls" },
  { id: "votes", label: "People’s Vote", href: "/votes" },
  { id: "mandates", label: "Mandates", href: "/mandates" },
  { id: "transparency", label: "Transparency", href: "/transparency" },
];

function linkClass(active: boolean) {
  return active
    ? "font-semibold text-neutral-950"
    : "text-neutral-600 transition-colors hover:text-neutral-950";
}

export default function SiteHeader({ current }: { current: Page }) {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:gap-6 sm:px-8">
        <Link href="/" className="shrink-0 text-sm font-bold tracking-tight sm:text-base" aria-label="Digital Constituency, Bandar Kuching home">Digital Constituency</Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-3 text-sm text-neutral-600 xl:flex 2xl:gap-5">
          {links.map((item) => <Link key={item.id} aria-current={current === item.id ? "page" : undefined} className={linkClass(current === item.id)} href={item.href}>{item.label}</Link>)}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 xl:ml-0">
          <span className="rounded-full border border-neutral-300 px-2 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-neutral-600 sm:px-3 sm:text-[10px] sm:tracking-[0.12em]">Private preview</span>
          <details className="group relative xl:hidden">
            <summary aria-label="Open site navigation" className="flex min-h-9 cursor-pointer list-none items-center border border-neutral-400 bg-white px-3 text-sm font-medium text-neutral-800 hover:border-neutral-900 [&::-webkit-details-marker]:hidden">Menu</summary>
            <nav aria-label="Mobile navigation" className="absolute right-0 top-full z-50 mt-2 flex w-56 flex-col border border-neutral-300 bg-white p-2 shadow-lg">
              {links.map((item) => <Link key={item.id} aria-current={current === item.id ? "page" : undefined} className={`flex min-h-11 items-center px-3 text-sm hover:bg-neutral-100 ${linkClass(current === item.id)}`} href={item.href}>{item.label}</Link>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
