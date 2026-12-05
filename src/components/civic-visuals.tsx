const ink = "#173c32";
export function AgendaStatus({ status }: { status: string }) {
  const kind = status === "Gathering views" ? "people" : status === "Preparing a townhall" ? "calendar" : status === "Open for discussion" ? "conversation" : "new";
  const tone = status === "Gathering views" ? "bg-[#eaf1ec] text-[#315644]" : status === "Preparing a townhall" ? "bg-[#f5eee3] text-[#795c31]" : "bg-[#eef0f4] text-[#47566d]";
  return (
    <span className={`inline-flex min-h-8 w-fit items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
        {kind === "people" && <><circle cx="7" cy="7" r="2.2"/><path d="M2.8 15c.3-2.4 1.7-3.7 4.2-3.7s3.9 1.3 4.2 3.7M13 5.3a2 2 0 0 1 0 3.8M13.2 11.5c1.9.1 3.1 1.2 3.5 3.2"/></>}
        {kind === "conversation" && <><path d="M3 4.5h10.5v8H7L3 15z"/><path d="M8 15.5h5.5l3.5 2v-9H15"/><path d="M5.5 7.5H11M5.5 9.8H10"/></>}
        {kind === "calendar" && <><rect x="3" y="4.5" width="14" height="12" rx="1.5"/><path d="M6.5 2.8v3.4M13.5 2.8v3.4M3.5 8h13M6.5 11h2M11 11h2M6.5 14h2"/></>}
        {kind === "new" && <><circle cx="10" cy="10" r="7"/><path d="M10 6.5v7M6.5 10h7"/></>}
      </svg>
      <span>{status}</span>
    </span>
  );
}

export function JourneyIcon({ kind }: { kind: "agenda" | "townhall" | "vote" | "mandate" }) {
  const common = { fill: "none", stroke: ink, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 1.8 };
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="size-10">
      <circle cx="20" cy="20" r="19" fill="#f0f3ed" />
      {kind === "agenda" && <g {...common}><path d="M13 12.5h14M13 19.5h9M13 26.5h7" /><path d="m24 25 3 3 5-6" /></g>}
      {kind === "townhall" && <g {...common}><path d="M11 14.5h18v12H18l-5 4v-4h-2z" /><path d="M15.5 19h9M15.5 22.5h6" /></g>}
      {kind === "vote" && <g {...common}><path d="M12 13h16v15H12zM16 18l2.5 2.5L24 15" /><path d="M15 10h10" /></g>}
      {kind === "mandate" && <g {...common}><path d="M12 12.5h16v17H12zM16 18h8M16 22h8M16 26h5" /><path d="m24 27 2 2 4-5" /></g>}
    </svg>
  );
}

export function ParticipationTrend() {
  const bars = [
    { week: "W1", value: 18, height: 26 },
    { week: "W2", value: 31, height: 40 },
    { week: "W3", value: 47, height: 58 },
    { week: "W4", value: 64, height: 78 },
  ];
  return (
    <section aria-labelledby="participation-chart-title" className="border border-[#d6ddd5] bg-[#f0f3ed] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#5b6d60]">Demo data · cumulative</p><h2 id="participation-chart-title" className="mt-1 text-lg font-semibold tracking-tight">Participation over four weeks</h2></div>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#315644]">64 / 180</span>
      </div>
      <div className="mt-5 flex h-32 items-end gap-3 border-b border-[#bdc9bd] px-1 sm:gap-5" role="img" aria-label="Synthetic cumulative participation rises from 18 in week one to 64 in week four">
        {bars.map((bar) => <div key={bar.week} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"><span className="text-[10px] tabular-nums text-[#53645a]">{bar.value}</span><div className="w-full max-w-12 rounded-t-sm bg-[#5d8068]" style={{ height: `${bar.height}px` }} /><span className="pb-1 text-[10px] font-medium text-[#53645a]">{bar.week}</span></div>)}
      </div>
      <p className="mt-3 text-xs text-[#58655c]">Illustrative sign-ups only · not collected from voters</p>
    </section>
  );
}

export function ScenarioTargets() {
  const targets = [
    { label: "Candidate crossings mapped", target: "12", width: "100%" },
    { label: "Priority locations published", target: "4", width: "34%" },
    { label: "Public progress updates", target: "3", width: "25%" },
  ];
  return (
    <section aria-labelledby="target-chart-title" className="border border-[#d8d2c8] bg-[#fbf8f1] p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8a5a42]">90-day scenario · targets</p><h2 id="target-chart-title" className="mt-1 text-xl font-semibold tracking-tight">A useful outcome is a visible paper trail</h2></div>
        <span className="border border-[#d8c6b4] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#82553f]">Simulated</span>
      </div>
      <div className="mt-6 space-y-5">
        {targets.map((item) => <div key={item.label}>
          <div className="mb-2 flex items-baseline justify-between gap-3"><span className="text-sm font-medium text-neutral-800">{item.label}</span><span className="shrink-0 text-sm font-semibold tabular-nums text-[#173c32]">{item.target}</span></div>
          <div className="h-2.5 bg-white"><div className="h-full bg-[#c66c4d]" style={{ width: item.width }} /></div>
        </div>)}
      </div>
      <p className="mt-5 text-xs leading-5 text-neutral-600">Example targets for demonstrating the workflow, not an approved plan, forecast, or real-world result.</p>
    </section>
  );
}
