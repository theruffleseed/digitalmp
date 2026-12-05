import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { JourneyIcon, ScenarioTargets } from "@/components/civic-visuals";

export const metadata: Metadata = {
  title: "Mandates and progress — Bandar Kuching | Digital Constituency",
  description: "A private, synthetic accountability record demonstration for P195 Bandar Kuching.",
};

const milestones = [
  { number: "01", title: "Community topic linked", status: "Complete", state: "complete", progress: 0, detail: "A sample agenda topic is connected to this illustrative follow-up." },
  { number: "02", title: "Discussion context prepared", status: "In progress", state: "active", progress: 68, detail: "Example discussion points are being organized. No real townhall took place." },
  { number: "03", title: "Office response", status: "Awaiting response", state: "waiting", progress: 0, detail: "No response from Dr Kelvin Yii or his office is represented here." },
  { number: "04", title: "Public progress update", status: "Next step", state: "upcoming", progress: 0, detail: "A real record would identify who is responsible, what changed and when the next update is due." },
];

const recordDetails = [
  { label: "Record status", value: "Illustrative workflow" },
  { label: "Responsible office", value: "Not assigned" },
  { label: "Last verified", value: "Not applicable" },
  { label: "Next update", value: "Not scheduled" },
];

export default function MandatesPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <SiteHeader current="mandates" />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
          <Link className="underline decoration-neutral-300 underline-offset-4" href="/">Overview</Link><span aria-hidden="true">/</span>
          <Link className="underline decoration-neutral-300 underline-offset-4" href="/votes">People’s Vote</Link><span aria-hidden="true">/</span>
          <span className="font-semibold text-neutral-800">Mandate record</span>
        </div>

        <section aria-labelledby="mandate-title" className="grid gap-8 border-b border-neutral-300 pb-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Accountability record · P195 Bandar Kuching</p>
            <h1 id="mandate-title" className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">Show what happens after a decision.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">A clear record should connect a community topic to a response, evidence and the next public update.</p>
          </div>
          <aside aria-label="Example topic" className="border border-neutral-300 bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">Synthetic example topic</p>
            <h2 className="mt-3 text-lg font-semibold tracking-tight">Safer pedestrian crossings near community facilities</h2>
            <p className="mt-2 text-sm text-neutral-600">N.09 Padungan · illustrative location</p>
            <Link href="/agenda" className="mt-4 inline-flex text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">View it on the boundary map <span aria-hidden="true" className="ml-2">→</span></Link>
          </aside>
        </section>


        <section aria-labelledby="scenario-title" className="my-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-stretch">
          <div className="border border-[#d8d2c8] bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a5a42]">Example mandate · safer crossings</p><h2 id="scenario-title" className="mt-1 text-2xl font-semibold tracking-tight">What follow-through could look like</h2></div><span className="border border-[#d8c6b4] bg-[#fbf8f1] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#82553f]">All figures simulated</span></div>
            <ol className="mt-7 grid gap-0 sm:grid-cols-4">
              {[
                { step: "01", time: "Weeks 1–2", title: "Collect", metric: "27 example reports", kind: "agenda" as const },
                { step: "02", time: "Weeks 3–4", title: "Map", metric: "12 candidate sites", kind: "townhall" as const },
                { step: "03", time: "Weeks 5–8", title: "Prioritize", metric: "4 sites for review", kind: "vote" as const },
                { step: "04", time: "Weeks 9–12", title: "Report back", metric: "1 public status log", kind: "mandate" as const },
              ].map((phase, index) => <li key={phase.step} className={`relative border-[#d8d2c8] pb-5 sm:pb-0 ${index < 3 ? "border-b sm:border-b-0" : ""} ${index > 0 ? "pt-4 sm:pt-0" : ""} sm:px-3 sm:first:pl-0 sm:last:pr-0 ${index < 3 ? "sm:border-r" : ""}`}>
                <div className="flex items-center gap-3 sm:block"><JourneyIcon kind={phase.kind} /><span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{phase.time}</span></div>
                <p className="mt-2 text-base font-semibold">{phase.title}</p><p className="mt-1 text-xs leading-5 text-neutral-600">{phase.metric}</p>
              </li>)}
            </ol>
            <div className="mt-7 border-t border-neutral-200 pt-5"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">Expected deliverable in this scenario</p><p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-700">A published shortlist of four crossings, each with a location, evidence pack, responsible agency, reply status and next update date. The example tracks transparent follow-up; it does not promise that construction will be approved or completed.</p></div>
          </div>
          <ScenarioTargets />
        </section>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <section aria-labelledby="timeline-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Follow-through · illustrative workflow</p><h2 id="timeline-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Every task, owner and open question</h2></div><span className="inline-flex items-center gap-2 bg-[#fff1e8] px-3 py-2 text-xs font-semibold text-[#a64e31]"><span aria-hidden="true" className="size-2 rounded-full bg-[#c96d4d]"></span> Stage 2 of 4 · in progress</span></div>
            <ol className="space-y-3">
              {milestones.map((milestone) => {
                const complete = milestone.state === "complete";
                const active = milestone.state === "active";
                const tone = complete ? "border-[#bfd4c7] bg-[#f1f7f3]" : active ? "border-[#d6a27e] bg-[#fff8f2] shadow-sm" : "border-neutral-300 bg-white";
                const iconTone = complete ? "bg-[#dcebe1] text-[#35664d]" : active ? "bg-[#f4dfd1] text-[#9b4f32]" : "bg-[#edf0ef] text-[#64716d]";
                return <li key={milestone.number} className={`grid gap-3 border p-4 transition-colors sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-4 sm:p-5 ${tone}`}>
                  <span aria-hidden="true" className={`flex size-10 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${iconTone}`}>{complete ? "✓" : active ? <span className="size-3 rounded-full border-2 border-current bg-current/20"></span> : milestone.number}</span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">Step {milestone.number} · 04</p><h3 className="mt-1 text-base font-semibold">{milestone.title}</h3></div><span className={`w-fit px-2.5 py-1 text-xs font-semibold ${complete ? "bg-[#dcebe1] text-[#35664d]" : active ? "bg-[#f4dfd1] text-[#9b4f32]" : "bg-[#edf0ef] text-[#64716d]"}`}>{milestone.status}</span></div>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">{milestone.detail}</p>
                    {active && <div className="mt-3"><div role="progressbar" aria-label="Illustrative progress for discussion preparation" aria-valuemin={0} aria-valuemax={100} aria-valuenow={milestone.progress} className="h-2 overflow-hidden rounded-full bg-[#f0dfd4]"><div className="h-full rounded-full bg-[#c96d4d]" style={{ width: `${milestone.progress}%` }}></div></div><p className="mt-1.5 text-xs font-medium text-[#8d5139]">{milestone.progress}% through this illustrative preparation stage</p></div>}
                  </div>
                </li>;
              })}
            </ol>
            <p className="mt-3 text-xs leading-5 text-neutral-500">All progress, statuses and figures shown here are synthetic. No office or agency action is represented.</p>
          </section>

          <aside className="space-y-6">
            <section aria-labelledby="record-details-title" className="border border-neutral-300 bg-white p-5 lg:mt-[7.5rem] lg:min-h-[35rem] sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Record details</p>
              <h2 id="record-details-title" className="mt-2 text-xl font-semibold tracking-tight">Make the gaps visible too</h2>
              <div className="mt-5 border border-[#ead4c5] bg-[#fff8f2] p-4">
                <div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8d5139]">Current stage</p><p className="mt-1 font-semibold">Discussion context</p></div><span className="text-lg font-semibold tabular-nums text-[#8d5139]">02 <span className="text-xs font-medium text-neutral-500">/ 04</span></span></div>
                <div role="progressbar" aria-label="Overall illustrative workflow progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={42} className="mt-4 flex h-2 gap-1">
                  <span className="flex-1 rounded-full bg-[#47765b]"></span><span className="flex-1 overflow-hidden rounded-full bg-neutral-200"><span className="block h-full w-[68%] rounded-full bg-[#c96d4d]"></span></span><span className="flex-1 rounded-full bg-neutral-200"></span><span className="flex-1 rounded-full bg-neutral-200"></span>
                </div>
                <p className="mt-2 text-xs text-neutral-600">1 complete · 1 in progress · 2 steps ahead</p>
              </div>
              <dl className="mt-4 divide-y divide-neutral-200">{recordDetails.map((detail) => <div key={detail.label} className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-sm text-neutral-500">{detail.label}</dt><dd className="text-right text-sm font-medium">{detail.value}</dd></div>)}</dl>
            </section>
            <section aria-labelledby="journey-title" className="border border-neutral-300 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Journey complete · demo only</p>
              <h2 id="journey-title" className="mt-2 text-xl font-semibold tracking-tight">From topic to follow-up</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-600">The showcase now connects an illustrative topic, structured discussion, a non-binding demo choice and this sample accountability record.</p>
              <div className="mt-5 flex flex-wrap gap-4"><Link href="/votes" className="inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">Review the demo choice <span aria-hidden="true">→</span></Link><Link href="/" className="inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">Back to overview</Link></div>
            </section>
          </aside>
        </div>

        <p className="mt-10 border-t border-neutral-300 pt-5 text-xs leading-5 text-neutral-500">Independent · Non-partisan · Synthetic activity only · Not an official government service</p>
      </div>
    </main>
  );
}
