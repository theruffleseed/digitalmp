"use client";

import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { useState, type FormEvent } from "react";

type Contribution = { id: number; kind: string; text: string };

const openingContributions: Contribution[] = [
  { id: 1, kind: "What residents notice", text: "Drivers can be hard to see when people are crossing near busy community destinations." },
  { id: 2, kind: "An option to explore", text: "Could better lighting and clearer crossing markings be assessed together?" },
];

const conversationRounds = [
  { number: "01", title: "Describe the situation", detail: "What happens today, and who is most affected?" },
  { number: "02", title: "Explore options", detail: "What changes could help? What trade-offs should be considered?" },
  { number: "03", title: "Agree on evidence", detail: "What information would help compare the options fairly?" },
];

const townhallStages = [
  { status: "Active", title: "Safer crossings near community facilities", seat: "N.09 Padungan", snippets: ["Drivers can be hard to see near busy crossings.", "Could clearer markings and lighting help?"], kind: "active" },
  { status: "Being prepared", title: "Improving access to shared public spaces", seat: "N.10 Pending", support: 72, note: "72% of the illustrative support target reached", kind: "ready" },
  { status: "Pending", title: "Safer routes to local bus stops", seat: "N.11 Batu Lintang", support: 43, note: "57 more supporters to reach the demo target", kind: "pending" },
  { status: "Expired", title: "Exploring better waste sorting", seat: "N.11 Batu Lintang", note: "Example discussion closed · 30 November 2026", kind: "expired" },
] as const;

export default function TownhallDemo() {
  const [contributions, setContributions] = useState(openingContributions);
  const [kind, setKind] = useState("What residents notice");
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");

  function addContribution(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contribution = text.trim();
    if (contribution.length < 12) return;
    setContributions((current) => [{ id: Date.now(), kind, text: contribution }, ...current]);
    setText("");
    setNotice("Your example point of view has been added to this page. It is not sent or saved.");
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <SiteHeader current="townhalls" />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
          <Link className="underline decoration-neutral-300 underline-offset-4" href="/">Overview</Link><span aria-hidden="true">/</span>
          <Link className="underline decoration-neutral-300 underline-offset-4" href="/agenda">People’s Agenda</Link><span aria-hidden="true">/</span>
          <span className="font-semibold text-neutral-800">Townhall</span>
        </div>

        <section aria-labelledby="townhall-title" className="grid gap-8 border-b border-neutral-300 pb-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Structured conversation · P195</p>
            <h1 id="townhall-title" className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">Listen first. Explore options together.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">A guided discussion connects community experiences to options and evidence that can inform the next step.</p>
          </div>
          <aside aria-label="Session summary" className="border border-neutral-300 bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">Illustrative session plan</p>
            <h2 className="mt-3 text-lg font-semibold tracking-tight">Safer crossings near community facilities</h2>
            <p className="mt-2 text-sm text-neutral-600">N.09 Padungan · Example date: 16 December 2026</p>
            <p className="mt-3 border-t border-neutral-200 pt-3 text-xs leading-5 text-neutral-500">Synthetic scenario · not a real or scheduled meeting</p>
          </aside>
        </section>

        <section aria-labelledby="townhall-stages-title" className="my-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Townhall stages</p><h2 id="townhall-stages-title" className="mt-1 text-lg font-semibold tracking-tight">Where each conversation stands</h2></div><span className="text-xs text-neutral-500">Illustrative activity</span></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {townhallStages.map((stage) => <article key={stage.status} className={`flex min-h-40 flex-col border p-4 ${stage.kind === "active" ? "border-2 border-[#315644] bg-[#f1f5f1]" : "border-neutral-300 bg-white"}`}>
              <div className="flex items-center justify-between gap-2"><span className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${stage.kind === "active" ? "text-[#315644]" : "text-neutral-500"}`}>{stage.status}</span>{stage.kind === "ready" && <span aria-label="Support progress" className="flex size-6 items-center justify-center rounded-full bg-[#eaf1ec] text-sm font-bold text-[#315644]">✓</span>}</div>
              <h3 className="mt-2 text-sm font-semibold leading-5">{stage.title}</h3>
              <p className="mt-1 text-xs text-neutral-500">{stage.seat}</p>
              {"snippets" in stage && <div className="mt-3 space-y-1.5 border-l-2 border-[#8aa391] pl-2.5">{stage.snippets.map((snippet) => <p key={snippet} className="text-xs italic leading-4 text-neutral-700">“{snippet}”</p>)}</div>}
              {"support" in stage && <div className="mt-3" role="progressbar" aria-label={`${stage.status} support target`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={stage.support}><div className="h-1.5 overflow-hidden rounded-full bg-neutral-200"><div className={`h-full ${stage.kind === "ready" ? "bg-[#47765b]" : "bg-[#c27a4f]"}`} style={{ width: `${stage.support}%` }}/></div><p className="mt-2 text-xs font-medium text-neutral-700">{stage.note}</p></div>}
              {!("support" in stage) && !("snippets" in stage) && <p className="mt-auto pt-3 text-xs leading-5 text-neutral-600">{stage.note}</p>}
              {"snippets" in stage && <Link href="#discussion-title" className="mt-3 inline-flex w-fit items-center gap-1 text-xs font-semibold text-[#315644] underline underline-offset-2 hover:text-[#173c32]">Open the discussion room <span aria-hidden="true">→</span></Link>}
            </article>)}
          </div>
          <p className="mt-2 text-[11px] leading-5 text-neutral-500">All statuses and figures are synthetic. The 100-person support target is a visual example, not an approved townhall rule. Contributions remain in this page’s memory and are not sent or saved.</p>
        </section>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <section aria-labelledby="discussion-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Discussion room · example</p><h2 id="discussion-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Share a point of view</h2></div>
              <span className="text-xs text-neutral-500">{contributions.length} synthetic contributions</span>
            </div>

            <form onSubmit={addContribution} className="mb-5 border border-neutral-300 bg-white p-5 sm:p-6">
              <label htmlFor="contribution-kind" className="mb-2 block text-sm font-medium">What kind of contribution is this?</label>
              <select id="contribution-kind" value={kind} onChange={(event) => setKind(event.target.value)} className="min-h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900">
                <option>What residents notice</option><option>An option to explore</option><option>A question or concern</option>
              </select>
              <label htmlFor="contribution-text" className="mb-2 mt-4 block text-sm font-medium">Your example contribution</label>
              <textarea id="contribution-text" value={text} onChange={(event) => setText(event.target.value)} required minLength={12} maxLength={400} rows={4} placeholder="Describe an experience, idea or question…" className="w-full resize-y border border-neutral-300 bg-white px-3 py-2.5 text-sm leading-6 outline-none placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-neutral-500">12–400 characters · no personal details</p><button type="submit" className="min-h-11 bg-neutral-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">Add to this demo</button></div>
              <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-neutral-700">{notice}</p>
            </form>

            <div className="space-y-3" aria-label="Example discussion contributions">
              {contributions.map((contribution) => <article key={contribution.id} className="border border-neutral-300 bg-white p-5 sm:p-6"><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{contribution.kind} · synthetic example</p><p className="mt-3 text-sm leading-6 text-neutral-800">{contribution.text}</p></article>)}
            </div>
          </section>

          <aside className="space-y-6 lg:mt-[4.75rem]">
            <section aria-labelledby="rounds-title" className="border border-neutral-300 bg-white p-5 sm:p-6 lg:min-h-[23.5rem]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">A fair discussion has structure</p>
              <h2 id="rounds-title" className="mt-2 text-xl font-semibold tracking-tight">Three conversation rounds</h2>
              <ol className="mt-5 space-y-5">
                {conversationRounds.map((round) => <li key={round.number} className="flex gap-4"><span className="pt-0.5 text-xs font-semibold tabular-nums text-neutral-400">{round.number}</span><div><h3 className="text-sm font-semibold">{round.title}</h3><p className="mt-1 text-sm leading-5 text-neutral-600">{round.detail}</p></div></li>)}
              </ol>
            </section>
            <section aria-labelledby="next-step-title" className="border border-neutral-300 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">From discussion to decision</p>
              <h2 id="next-step-title" className="mt-2 text-xl font-semibold tracking-tight">Keep the next step visible</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-600">The next demonstration step is a clearly labelled simulated vote. It never represents a secure or binding election.</p>
              <Link href="/votes" className="mt-5 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">Continue to the simulated vote <span aria-hidden="true">→</span></Link>
            </section>
          </aside>
        </div>

        <p className="mt-10 border-t border-neutral-300 pt-5 text-xs leading-5 text-neutral-500">Independent · Non-partisan · Synthetic activity only · Not an official government service</p>
      </div>
    </main>
  );
}
