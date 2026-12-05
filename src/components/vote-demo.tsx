"use client";

import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { useState, type FormEvent } from "react";

const choices = [
  { id: "visibility", icon: "eye", color: "amber", votes: 54, title: "Improve lighting and crossing visibility", detail: "Explore whether better lighting and clearer markings could help people cross safely." },
  { id: "conditions", icon: "route", color: "teal", votes: 42, title: "Review crossing locations and traffic", detail: "Gather evidence on where people cross and how traffic moves nearby." },
  { id: "evidence", icon: "clipboard", color: "violet", votes: 30, title: "Gather more information first", detail: "Identify what residents and relevant experts need before comparing options." },
] as const;
type ChoiceId = (typeof choices)[number]["id"];
const demoVoterPool = 180;
const startingDemoVotes = choices.reduce((total, option) => total + option.votes, 0);

function ChoiceIcon({ kind }: { kind: (typeof choices)[number]["icon"] }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {kind === "eye" && <><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>}
    {kind === "route" && <><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h3a3 3 0 0 0 3-3v-3a3 3 0 0 1 3-3h1"/></>}
    {kind === "clipboard" && <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 14h7M8.5 18h4"/></>}
  </svg>;
}

export default function VoteDemo() {
  const [choice, setChoice] = useState<ChoiceId | null>(null);
  const [savedChoice, setSavedChoice] = useState<ChoiceId | null>(null);
  const [notice, setNotice] = useState("");

  const demoVoteTotal = startingDemoVotes + (savedChoice ? 1 : 0);
  const demoTurnout = Math.round((demoVoteTotal / demoVoterPool) * 100);
  const results = choices.map((option) => ({ ...option, total: option.votes + (savedChoice === option.id ? 1 : 0) }));

  function submitChoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!choice) {
      setNotice("Choose one option to continue the demonstration.");
      return;
    }
    setSavedChoice(choice);
    setNotice("");
  }

  function resetDemoVote() {
    setChoice(null);
    setSavedChoice(null);
    setNotice("");
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <SiteHeader current="votes" />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
          <Link className="underline decoration-neutral-300 underline-offset-4" href="/">Overview</Link><span aria-hidden="true">/</span>
          <Link className="underline decoration-neutral-300 underline-offset-4" href="/townhalls">Townhall</Link><span aria-hidden="true">/</span>
          <span className="font-semibold text-neutral-800">People’s Vote</span>
        </div>

        <section aria-labelledby="vote-title" className="grid gap-8 border-b border-neutral-300 pb-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">Simulated decision · P195</p>
            <h1 id="vote-title" className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">Turn discussion into a considered choice.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">Review balanced options that follow the example Padungan discussion, then make a demo choice.</p>
          </div>
          <aside aria-label="Decision context" className="border border-neutral-300 bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">Discussion context</p>
            <h2 className="mt-3 text-lg font-semibold tracking-tight">Safer crossings near community facilities</h2>
            <p className="mt-2 text-sm text-neutral-600">N.09 Padungan · synthetic scenario</p>
            <Link href="/townhalls" className="mt-4 inline-flex text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">Review the discussion plan <span aria-hidden="true" className="ml-2">→</span></Link>
          </aside>
        </section>

        <section aria-label="Illustrative voter participation" className="my-6 grid gap-4 border border-neutral-300 bg-white p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:p-5">
          <div className="flex items-center gap-3"><span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-[#e8eff1] text-[#315b68]"><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20M16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.5V20"/></svg></span><div><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">Sample participation</p><p className="mt-1 text-lg font-semibold tabular-nums">{demoVoteTotal} <span className="text-sm font-normal text-neutral-500">of {demoVoterPool} demo voters</span></p></div></div>
          <div><div className="h-2 overflow-hidden rounded-full bg-neutral-200" role="progressbar" aria-label="Synthetic demo participation" aria-valuemin={0} aria-valuemax={demoVoterPool} aria-valuenow={demoVoteTotal}><div className="h-full rounded-full bg-[#47765b] transition-[width]" style={{ width: `${demoTurnout}%` }}/></div><p className="mt-2 text-xs text-neutral-600">{demoTurnout}% illustrative participation · fictional counts; your choice stays in this page only and is not sent or saved.</p></div>
        </section>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <section aria-labelledby="question-title">
            <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">One decision · one choice</p><h2 id="question-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">What should the next discussion step explore?</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">Choose one next step from the Padungan discussion. These options are synthetic examples, not public recommendations.</p></div>

            {!savedChoice ? <form onSubmit={submitChoice} className="border border-neutral-300 bg-white p-4 sm:p-5">
              <fieldset className="space-y-3">
                <legend className="mb-3 text-sm font-semibold text-neutral-800">Select exactly one option</legend>
                {choices.map((option) => {
                  const selected = choice === option.id;
                  const tone = option.color === "amber" ? { icon: "bg-[#f7eee5] text-[#9a572e]", selected: "border-[#a45b32] bg-[#fbf5ef]", radio: "accent-[#a45b32]" } : option.color === "teal" ? { icon: "bg-[#e8f1ef] text-[#34685f]", selected: "border-[#34685f] bg-[#f1f7f5]", radio: "accent-[#34685f]" } : { icon: "bg-[#efedf6] text-[#62578b]", selected: "border-[#62578b] bg-[#f5f3fa]", radio: "accent-[#62578b]" };
                  return <label key={option.id} className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors sm:p-5 ${selected ? `${tone.selected} ring-1 ring-current` : "border-neutral-300 bg-white hover:border-neutral-500"}`}>
                    <input type="radio" name="demo-choice" value={option.id} checked={selected} onChange={() => { setChoice(option.id); setNotice(""); }} className={`mt-1 size-4 shrink-0 ${tone.radio} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900`} />
                    <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone.icon}`}><ChoiceIcon kind={option.icon}/></span>
                    <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold leading-5 sm:text-base">{option.title}</span>{selected && <span className="text-xs font-semibold">Selected</span>}</span><span className="mt-1 block text-sm leading-5 text-neutral-600">{option.detail}</span></span>
                  </label>;
                })}
              </fieldset>
              <div className="mt-5 flex flex-wrap items-center gap-4"><button type="submit" disabled={!choice} className="min-h-11 bg-neutral-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:bg-neutral-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">Cast my one demo vote</button><p role="status" aria-live="polite" className="min-h-6 text-sm text-neutral-700">{notice}</p></div>
            </form> : <section aria-labelledby="results-title" aria-live="polite" className="border border-neutral-300 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#315644]">Your demo choice is recorded locally</p><h3 id="results-title" className="mt-1 text-xl font-semibold tracking-tight">Simulated results</h3></div><span className="inline-flex items-center gap-2 bg-[#eaf1ec] px-3 py-2 text-xs font-semibold text-[#315644]"><span aria-hidden="true">✓</span> One choice cast</span></div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3"><div className="bg-[#f5f6f4] p-3"><p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500">Demo votes</p><p className="mt-1 text-lg font-semibold tabular-nums">{demoVoteTotal}</p></div><div className="bg-[#f5f6f4] p-3"><p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500">Participation</p><p className="mt-1 text-lg font-semibold tabular-nums">{demoTurnout}%</p></div><div className="col-span-2 bg-[#f5f6f4] p-3 sm:col-span-1"><p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500">Your selection</p><p className="mt-1 text-sm font-semibold leading-5">{choices.find((option) => option.id === savedChoice)?.title}</p></div></div>
              <ol aria-label="Simulated choice results" className="mt-5 space-y-4">{results.map((option) => { const share = Math.round((option.total / demoVoteTotal) * 100); const leader = option.total === Math.max(...results.map((item) => item.total)); return <li key={option.id}><div className="flex items-center justify-between gap-3 text-xs"><span className="font-medium text-neutral-800">{option.title}{leader && <span className="ml-2 text-[#315644]">Leading</span>}</span><span className="shrink-0 tabular-nums text-neutral-600">{option.total} · {share}%</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200"><div className={`h-full rounded-full ${option.color === "amber" ? "bg-[#c27a4f]" : option.color === "teal" ? "bg-[#477f76]" : "bg-[#8175aa]"}`} style={{ width: `${share}%` }}/></div></li>; })}</ol>
              <p className="mt-4 text-xs leading-5 text-neutral-500">Results combine a fictional baseline with your single local demo choice. They are not a real count or public mandate.</p><button type="button" onClick={resetDemoVote} className="mt-3 text-xs font-medium underline underline-offset-2">Reset this demo</button>
            </section>}
          </section>

          <aside className="space-y-6 lg:mt-[8.5rem]">
            <section aria-labelledby="integrity-title" className={`border border-neutral-300 bg-white p-5 sm:p-6 ${savedChoice ? "sm:min-h-[26rem]" : "sm:min-h-[34.5rem]"}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Decision integrity</p>
              <h2 id="integrity-title" className="mt-2 text-xl font-semibold tracking-tight">What a real vote would require</h2>
              <ul className="mt-4 space-y-3 text-sm leading-5 text-neutral-600"><li className="border-t border-neutral-200 pt-3">Published rules and a clear eligibility process.</li><li className="border-t border-neutral-200 pt-3">Independent security and ballot-privacy review.</li><li className="border-t border-neutral-200 pt-3">A transparent count, audit trail and challenge process.</li></ul>
              <p className="mt-4 text-xs leading-5 text-neutral-500">This prototype implements none of these voting safeguards.</p>
            </section>
            <section aria-labelledby="next-step-title" className="border border-neutral-300 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Next in the example journey</p>
              <h2 id="next-step-title" className="mt-2 text-xl font-semibold tracking-tight">Make follow-up visible</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-600">The next demonstration step connects a simulated decision to a public progress record, with updates clearly separated from real office activity.</p>
              <Link href="/mandates" className="mt-5 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">View the sample accountability record <span aria-hidden="true">→</span></Link>
            </section>
          </aside>
        </div>

        <p className="mt-10 border-t border-neutral-300 pt-5 text-xs leading-5 text-neutral-500">Independent · Non-partisan · Synthetic activity only · Not an official government service</p>
      </div>
    </main>
  );
}
