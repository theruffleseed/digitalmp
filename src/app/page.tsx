import SiteHeader from "@/components/site-header";
import { AgendaStatus, JourneyIcon, ParticipationTrend } from "@/components/civic-visuals";

const pillars = [
  { number: "01", kind: "agenda" as const, title: "People’s Agenda", summary: "Raise a local issue", activity: "4 synthetic topics", href: "/agenda" },
  { number: "02", kind: "townhall" as const, title: "Townhalls", summary: "Discuss possible responses", activity: "4 illustrative stages", href: "/townhalls" },
  { number: "03", kind: "vote" as const, title: "People’s Vote", summary: "Choose a next step", activity: "1 simulated choice", href: "/votes" },
  { number: "04", kind: "mandate" as const, title: "Mandates", summary: "Track public follow-up", activity: "1 synthetic record", href: "/mandates" },
];
const agendaItems = [
  { category: "Mobility", title: "Safer pedestrian crossings near community facilities", detail: "Example issue · simulated support", status: "Gathering views" },
  { category: "Neighbourhoods", title: "Improving access to shared public spaces", detail: "Example issue · simulated support", status: "Open for discussion" },
  { category: "Environment", title: "Exploring better waste sorting in residential areas", detail: "Example issue · simulated support", status: "Preparing a townhall" },
];
const activityStats = [
  { label: "Demo participation", value: "64 / 180", note: "synthetic accounts" },
  { label: "Agenda topics", value: "4", note: "illustrative records" },
  { label: "Townhalls", value: "4", note: "illustrative stages" },
  { label: "Mandate records", value: "1", note: "synthetic record" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <SiteHeader current="overview" />
      <div id="top" className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-neutral-500"><span>Malaysia</span><span aria-hidden="true">/</span><span>Sarawak</span><span aria-hidden="true">/</span><span className="font-semibold text-neutral-800">P195 Bandar Kuching</span></div>
        <section id="overview" aria-labelledby="page-title" className="grid gap-8 border-b border-neutral-300 pb-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div><p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Constituency overview</p><h1 id="page-title" className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">A clearer view of what matters in Bandar Kuching.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">Follow community priorities, take part in structured conversations, and see how public commitments move forward.</p></div>
          <div className="space-y-5">
            <aside aria-label="Elected representative" className="border border-neutral-300 bg-white p-5"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">Elected representative</p><div className="mt-4 flex items-center gap-4"><div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 text-sm font-semibold">KY</div><div><h2 className="text-lg font-semibold tracking-tight">Dr Kelvin Yii</h2><p className="mt-0.5 text-sm text-neutral-600">MP for Bandar Kuching · P195</p></div></div><a className="mt-5 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900" href="https://www.parlimen.gov.my/portal/profile-ahli.html?id=4234&amp;lang=en&amp;uweb=dr" target="_blank" rel="noreferrer">Parliament member profile <span aria-hidden="true">↗</span></a></aside>
            <section aria-labelledby="state-seats-title">
              <h2 id="state-seats-title" className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">State constituencies in P195</h2>
              <div className="grid grid-cols-3 gap-2">
                <article className="min-w-0 border border-neutral-300 bg-white px-2.5 py-3"><p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-neutral-500">N.09</p><p className="mt-1 text-xs font-semibold leading-4">Padungan</p></article>
                <article className="min-w-0 border border-neutral-300 bg-white px-2.5 py-3"><p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-neutral-500">N.10</p><p className="mt-1 text-xs font-semibold leading-4">Pending</p></article>
                <article className="min-w-0 border border-neutral-300 bg-white px-2.5 py-3"><p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-neutral-500">N.11</p><p className="mt-1 text-xs font-semibold leading-4">Batu Lintang</p></article>
              </div>
            </section>
          </div>
        </section>
        <div className="my-6 flex flex-col gap-2 border border-neutral-300 bg-white px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"><p className="font-medium">Demonstration content only</p><p className="text-neutral-600">All participation, issues, sessions, counts and commitments below are synthetic examples.</p></div>
        <section aria-label="Illustrative participation statistics" className="grid grid-cols-2 border-l border-t border-neutral-300 sm:grid-cols-4">{activityStats.map((stat) => <div key={stat.label} className="border-b border-r border-neutral-300 bg-white px-4 py-4 sm:px-5 sm:py-5"><p className="text-xs text-neutral-500">{stat.label}</p><p className="mt-2 text-2xl font-semibold tracking-tight">{stat.value}</p><p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-neutral-500">{stat.note}</p></div>)}</section>
        <div className="mt-6"><ParticipationTrend /></div>
        <section className="mt-12" aria-labelledby="pillars-title">
          <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">How participation works</p><h2 id="pillars-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Four steps, one civic journey</h2></div><span className="hidden text-xs text-neutral-500 sm:block">Illustrative activity · 2026</span></div>
          <ol aria-label="The civic journey from agenda topic to public follow-up" className="relative flex flex-col divide-y divide-neutral-200 border border-neutral-300 bg-white before:absolute before:bottom-10 before:left-[2.625rem] before:top-[2.625rem] before:border-l before:border-neutral-300 lg:grid lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:before:bottom-auto lg:before:left-[12.5%] lg:before:right-[12.5%] lg:before:top-[2.625rem] lg:before:border-l-0 lg:before:border-t">
            {pillars.map((pillar) => <li key={pillar.number} className="relative min-w-0"><a href={pillar.href} className="group flex min-h-32 items-start gap-5 p-5 transition-colors hover:bg-neutral-50 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-neutral-900 sm:p-6 lg:min-h-44 lg:flex-col lg:gap-3 lg:p-4">
              <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-400 bg-white text-xs font-semibold tabular-nums transition-colors group-hover:border-neutral-900 group-hover:bg-neutral-900 group-hover:text-white">{pillar.number}</span>
              <span className="block min-w-0"><span className="mb-3 block"><JourneyIcon kind={pillar.kind} /></span><span className="block text-lg font-semibold tracking-tight">{pillar.title}<span aria-hidden="true" className="ml-2 inline-block text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-neutral-900">→</span></span><span className="mt-2 block text-sm leading-5 text-neutral-600">{pillar.summary}</span><span className="mt-3 block text-xs font-medium text-neutral-500">{pillar.activity}</span></span>
            </a></li>)}
          </ol>
        </section>
        <section id="agenda" className="mt-12 grid gap-8 border-t border-neutral-300 pt-8 lg:grid-cols-[minmax(0,1fr)_300px]"><div><div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">People’s Agenda</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Topics in the community</h2></div><a href="/agenda" className="text-xs font-medium underline decoration-neutral-400 underline-offset-4">Browse agenda →</a></div><div className="divide-y divide-neutral-200 border border-neutral-300 bg-white">{agendaItems.map((item) => <article key={item.title} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5"><div><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{item.category}</p><h3 className="mt-1 text-sm font-semibold leading-5 sm:text-base">{item.title}</h3><p className="mt-1 text-xs text-neutral-500">{item.detail}</p></div><AgendaStatus status={item.status} /></article>)}</div></div>
          <aside id="mandates" className="border border-neutral-300 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Accountability</p><h2 className="mt-2 text-xl font-semibold tracking-tight">Commitments, made visible</h2><p className="mt-3 text-sm leading-6 text-neutral-600">The showcase demonstrates how an issue can be linked to a response, evidence and the next public update.</p><div className="mt-6 border-l-2 border-neutral-300 pl-4"><p className="text-xs text-neutral-500">Example milestone</p><p className="mt-1 text-sm font-medium">Office response not provided</p><p className="mt-1 text-xs text-neutral-500">Synthetic record · no real office action</p></div><a href="/mandates" className="mt-6 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">View the sample accountability record <span aria-hidden="true">→</span></a></aside>
        </section>
        <footer className="mt-14 flex flex-col gap-2 border-t border-neutral-300 pt-5 text-xs leading-5 text-neutral-500 sm:flex-row sm:justify-between"><p>Independent · Non-partisan · Privacy-conscious</p><p>Private stakeholder showcase · Synthetic activity · Not an official government service</p></footer>
      </div>
    </main>
  );
}
