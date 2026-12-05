"use client";

import Link from "next/link";
import Image from "next/image";
import SiteHeader from "@/components/site-header";
import { AgendaStatus } from "@/components/civic-visuals";
import { useEffect, useMemo, useState, type FormEvent, type MouseEvent, type KeyboardEvent, type ChangeEvent } from "react";
import boundaries from "@/data/bandar-kuching-boundaries.json";
import outlineData from "@/data/bandar-kuching-outline.json";

type Position = [number, number];
type SeatCode = "N.09" | "N.10" | "N.11";
type SeatFilter = "All areas" | SeatCode;
type Location = { seat: SeatCode; point: Position; method: "map pin" | "area marker" };
type Issue = { id: number; title: string; description: string; category: Category; supporters: number; status: string; location: Location };
type Category = "Mobility" | "Neighbourhoods" | "Environment" | "Public services";
type BoundaryFeature = {
  properties: { parlimen: string; code_parlimen: string; dun?: string; code_dun?: SeatCode };
  geometry: { type: "MultiPolygon"; coordinates: Position[][][] };
};
type OutlineFeature = { properties: { name: string }; geometry: { type: "Polygon"; coordinates: Position[][] } };

const categories: Category[] = ["Mobility", "Neighbourhoods", "Environment", "Public services"];
const filters: ("All topics" | Category)[] = ["All topics", ...categories];
const demoPopulation = 180;
const mapWidth = 720;
const mapHeight = 500;
const mapPadding = 38;
const allBoundaries = boundaries.features as unknown as BoundaryFeature[];
const parliamentBoundary = outlineData.features[0] as unknown as OutlineFeature;
const seatBoundaries = allBoundaries.filter((feature) => feature.properties.code_dun) as (BoundaryFeature & { properties: { code_dun: SeatCode; dun: string } })[];
const seatDetails: Record<SeatCode, { name: string; code: string; areaPoint: Position; labelOffset: Position; fill: string }> = {
  "N.09": { name: "Padungan", code: "N.09", areaPoint: [110.346695, 1.547995], labelOffset: [-34, -32], fill: "#f3f3f1" },
  "N.10": { name: "Pending", code: "N.10", areaPoint: [110.37094, 1.55298], labelOffset: [30, -28], fill: "#e9e9e6" },
  "N.11": { name: "Batu Lintang", code: "N.11", areaPoint: [110.347905, 1.529345], labelOffset: [-30, 40], fill: "#dededb" },
};
const seatCodes = Object.keys(seatDetails) as SeatCode[];
const mapPoints = allBoundaries.flatMap((feature) => feature.geometry.coordinates.flat(2));
const tileZoom = 13;
const worldPixels = 256 * 2 ** tileZoom;
const basemapShiftX = -48;
function toWorld([longitude, latitude]: Position): Position {
  const clampedLatitude = Math.max(-85.05112878, Math.min(85.05112878, latitude));
  const sin = Math.sin(clampedLatitude * Math.PI / 180);
  return [((longitude + 180) / 360) * worldPixels, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * worldPixels];
}
const worldPoints = mapPoints.map(toWorld);
const minWorldX = Math.min(...worldPoints.map((point) => point[0]));
const maxWorldX = Math.max(...worldPoints.map((point) => point[0]));
const minWorldY = Math.min(...worldPoints.map((point) => point[1]));
const maxWorldY = Math.max(...worldPoints.map((point) => point[1]));
const scale = Math.min((mapWidth - mapPadding * 2) / (maxWorldX - minWorldX), (mapHeight - mapPadding * 2) / (maxWorldY - minWorldY));
const offsetX = (mapWidth - (maxWorldX - minWorldX) * scale) / 2;
const offsetY = (mapHeight - (maxWorldY - minWorldY) * scale) / 2;

function project(point: Position): Position {
  const [x, y] = toWorld(point);
  return [offsetX + (x - minWorldX) * scale, offsetY + (y - minWorldY) * scale];
}

function unproject([x, y]: Position): Position {
  const worldX = (x - offsetX) / scale + minWorldX;
  const worldY = (y - offsetY) / scale + minWorldY;
  const n = Math.PI - 2 * Math.PI * worldY / worldPixels;
  return [worldX / worldPixels * 360 - 180, 180 / Math.PI * Math.atan(Math.sinh(n))];
}

const firstTileX = Math.floor((minWorldX - offsetX / scale) / 256) - 1;
const lastTileX = Math.floor((minWorldX + (mapWidth - offsetX) / scale) / 256) + 1;
const firstTileY = Math.floor((minWorldY - offsetY / scale) / 256);
const lastTileY = Math.floor((minWorldY + (mapHeight - offsetY) / scale) / 256);
const mapTiles = Array.from({ length: lastTileY - firstTileY + 1 }, (_, row) =>
  Array.from({ length: lastTileX - firstTileX + 1 }, (_, column) => {
    const x = firstTileX + column;
    const y = firstTileY + row;
    return { key: `${tileZoom}/${x}/${y}`, href: `https://tile.openstreetmap.org/${tileZoom}/${x}/${y}.png`, x: offsetX + (x * 256 - minWorldX) * scale + basemapShiftX, y: offsetY + (y * 256 - minWorldY) * scale, size: 256 * scale };
  }),
).flat();

function featurePath(feature: BoundaryFeature | OutlineFeature): string {
  const polygons: Position[][][] = feature.geometry.type === "MultiPolygon" ? feature.geometry.coordinates : [feature.geometry.coordinates];
  return polygons.flatMap((polygon) => polygon.map((ring) =>
    ring.map((point, index) => {
      const [x, y] = project(point);
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(" ") + " Z",
  )).join(" ");
}

function insideRing([longitude, latitude]: Position, ring: Position[]): boolean {
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const currentPoint = ring[index];
    const previousPoint = ring[previous];
    if (((currentPoint[1] > latitude) !== (previousPoint[1] > latitude)) &&
      longitude < ((previousPoint[0] - currentPoint[0]) * (latitude - currentPoint[1])) / (previousPoint[1] - currentPoint[1]) + currentPoint[0]) {
      inside = !inside;
    }
  }
  return inside;
}

function seatAtPoint(point: Position): SeatCode | null {
  const found = seatBoundaries.find((feature) => feature.geometry.coordinates.some((polygon) =>
    insideRing(point, polygon[0]) && !polygon.slice(1).some((hole) => insideRing(point, hole)),
  ));
  return found?.properties.code_dun ?? null;
}

const initialIssues: Issue[] = [
  { id: 1, title: "Safer pedestrian crossings near community facilities", description: "A demonstration proposal to explore safer pedestrian access around shared neighbourhood destinations.", category: "Mobility", supporters: 14, status: "Gathering views", location: { seat: "N.09", point: [110.346695, 1.547995], method: "area marker" } },
  { id: 2, title: "Improving access to shared public spaces", description: "A synthetic example about making community spaces easier for residents to reach and use.", category: "Neighbourhoods", supporters: 8, status: "Open for discussion", location: { seat: "N.10", point: [110.37094, 1.55298], method: "area marker" } },
  { id: 3, title: "Exploring better waste sorting in residential areas", description: "An illustrative topic for discussing practical ways to sort household waste.", category: "Environment", supporters: 24, status: "Preparing a townhall", location: { seat: "N.11", point: [110.347905, 1.529345], method: "area marker" } },
  { id: 4, title: "Making public service information easier to find", description: "A sample issue exploring clearer access to useful local service information.", category: "Public services", supporters: 11, status: "Gathering views", location: { seat: "N.11", point: [110.356438, 1.521826], method: "area marker" } },
];

function seatLabel(code: SeatCode): string {
  return `${code} ${seatDetails[code].name}`;
}

export default function AgendaDemo() {
  const [issues, setIssues] = useState(initialIssues);
  const [selectedFilter, setSelectedFilter] = useState<(typeof filters)[number]>("All topics");
  const [selectedArea, setSelectedArea] = useState<SeatFilter>("All areas");
  const [supported, setSupported] = useState<number[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null);
  const [draftLocation, setDraftLocation] = useState<Location>({ seat: "N.09", point: seatDetails["N.09"].areaPoint, method: "area marker" });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Mobility");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [nextId, setNextId] = useState(5);

  useEffect(() => () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);

  const visibleIssues = useMemo(() => issues.filter((issue) =>
    (selectedFilter === "All topics" || issue.category === selectedFilter) &&
    (selectedArea === "All areas" || issue.location.seat === selectedArea),
  ), [issues, selectedArea, selectedFilter]);

  function placeMapPin(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = unproject([
      ((event.clientX - rect.left) / rect.width) * mapWidth,
      ((event.clientY - rect.top) / rect.height) * mapHeight,
    ]);
    const seat = seatAtPoint(point);
    if (!seat) {
      setNotice("Choose a point inside P195 and one of its three shaded state seats.");
      return;
    }
    setDraftLocation({ seat, point, method: "map pin" });
    setNotice(`Demo pin set in ${seatLabel(seat)}. It is only in this page’s memory.`);
  }

  function chooseSeat(code: SeatCode) {
    setDraftLocation({ seat: code, point: seatDetails[code].areaPoint, method: "area marker" });
    setNotice(`Area-level demo marker set for ${seatLabel(code)}. Click the map to choose a more specific demo point.`);
  }

  function submitIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (cleanTitle.length < 8 || cleanDescription.length < 20) {
      setNotice("Add a title of at least 8 characters and a description of at least 20 characters.");
      return;
    }
    setIssues((current) => [{ id: nextId, title: cleanTitle, description: cleanDescription, category, supporters: 0, status: "New demo topic", location: draftLocation }, ...current]);
    setNextId((current) => current + 1);
    setSelectedFilter("All topics");
    setSelectedArea("All areas");
    setSelectedIssueId(nextId);
    setTitle("");
    setDescription("");
    const photoInput = event.currentTarget.elements.namedItem("photo");
    if (photoInput instanceof HTMLInputElement) photoInput.value = "";
    setPhotoPreview(null);
    setNotice("Your example topic was added at the selected demo location. The photo was previewed only; it was not uploaded, attached, or saved.");
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  }

  function clearPhoto() {
    const photoInput = document.getElementById("issue-photo");
    if (photoInput instanceof HTMLInputElement) photoInput.value = "";
    setPhotoPreview(null);
  }

  function toggleSupport(issueId: number) {
    const wasSupported = supported.includes(issueId);
    setSupported((current) => wasSupported ? current.filter((id) => id !== issueId) : [...current, issueId]);
    setIssues((current) => current.map((issue) => issue.id === issueId ? { ...issue, supporters: issue.supporters + (wasSupported ? -1 : 1) } : issue));
    setNotice(wasSupported ? "Demo support removed." : "Demo support added locally.");
  }

  function activateIssuePin(event: KeyboardEvent<SVGGElement>, issueId: number) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedIssueId(issueId);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <SiteHeader current="agenda" />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-neutral-500"><Link className="underline decoration-neutral-300 underline-offset-4" href="/">Overview</Link><span aria-hidden="true">/</span><span>Sarawak</span><span aria-hidden="true">/</span><span className="font-semibold text-neutral-800">P195 Bandar Kuching</span></div>
        <section className="grid gap-8 border-b border-neutral-300 pb-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div><p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">People’s Agenda · P195</p><h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">Community priorities, in the open.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">Browse sample topics or add an example to see how an issue can enter a shared agenda.</p></div>
          <aside className="border border-neutral-300 bg-white p-5" aria-label="Elected representative"><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-500">MP for Bandar Kuching</p><h2 className="mt-3 text-lg font-semibold tracking-tight">Dr Kelvin Yii</h2><p className="mt-1 text-sm text-neutral-600">P195 · Sarawak</p><a className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900" href="https://www.parlimen.gov.my/portal/profile-ahli.html?id=4234&amp;lang=en&amp;uweb=dr" target="_blank" rel="noreferrer">Parliament member profile <span aria-hidden="true">↗</span></a></aside>
        </section>

        <div className="my-6 border border-neutral-300 bg-white px-4 py-4 sm:px-5"><p className="font-medium">Local demonstration only</p><p className="mt-1 text-sm leading-6 text-neutral-600">All listed topics and supporter counts are synthetic. Form entries and support clicks stay in this page’s memory; they are not sent to a server or saved. Leaving or refreshing clears them. Please don’t enter personal or sensitive information.</p></div>

        <section aria-labelledby="map-title" className="mb-10 border border-neutral-300 bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">P195 boundary map</p><h2 id="map-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Where agenda topics are located</h2><p className="mt-2 text-sm text-neutral-600">Real streets and landmarks with constituency boundaries. Click inside a shaded seat to place a demo pin.</p></div><span className="text-xs text-neutral-500">Boundary overlay is approximate</span></div>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_250px] xl:items-start">
            <div>
              <div className="overflow-hidden border border-neutral-200 bg-[#fafaf9]">
                <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} role="group" aria-label="Interactive P195 Bandar Kuching boundary map showing N9 Padungan, N10 Pending, and N11 Batu Lintang" onClick={placeMapPin} className="block w-full cursor-crosshair">
                  <title>Bandar Kuching electoral boundary and its three state seats</title>
                  <desc>OpenStreetMap streets and landmarks with DOSM constituency boundaries layered above. Numbered dark markers are synthetic agenda locations. Click inside a state seat to set a demo location.</desc>
                  {mapTiles.map((tile) => <image key={tile.key} href={tile.href} x={tile.x} y={tile.y} width={tile.size} height={tile.size} preserveAspectRatio="none" style={{ filter: "grayscale(1)" }} pointerEvents="none" />)}
                  {seatBoundaries.map((feature) => {
                    const code = feature.properties.code_dun;
                    const detail = seatDetails[code];
                    return <path key={code} d={featurePath(feature)} fill={selectedArea === code ? "#40745d" : detail.fill} fillOpacity={selectedArea === code ? "0.35" : "0.25"} stroke="#185640" strokeWidth="1.1" fillRule="evenodd" className="transition-colors"/>;
                  })}
                  <path d={featurePath(parliamentBoundary)} fill="none" stroke="#123f32" strokeWidth="2" strokeLinejoin="round" strokeDasharray="5 3" pointerEvents="none"/>
                  {seatBoundaries.map((feature) => {
                    const code = feature.properties.code_dun;
                    const detail = seatDetails[code];
                    const isActive = selectedArea === code || draftLocation.seat === code;
                    const [anchorX, anchorY] = project(detail.areaPoint);
                    const labelX = anchorX + detail.labelOffset[0];
                    const labelY = anchorY + detail.labelOffset[1];
                    const labelWidth = code === "N.11" ? 112 : 92;
                    return <g key={`${code}-label`} pointerEvents="none"><rect x={labelX - labelWidth / 2} y={labelY - 23} width={labelWidth} height="36" rx="4" fill="#fff" fillOpacity="0.97" stroke="#d7d7d2" strokeWidth="0.5"/><text x={labelX} y={labelY - 8} textAnchor="middle" className="fill-neutral-700 text-[13px] font-semibold">{detail.code}</text><text x={labelX} y={labelY + 6} textAnchor="middle" className="fill-neutral-600 text-[11px]">{detail.name}</text>{isActive && <circle cx={anchorX} cy={anchorY} r="20" fill="none" stroke="#171717" strokeDasharray="3 3" strokeWidth="1"/>}</g>;
                  })}
                  {visibleIssues.map((issue) => {
                    const [x, y] = project(issue.location.point);
                    const number = issues.findIndex((entry) => entry.id === issue.id) + 1;
                    return <g key={issue.id} role="button" tabIndex={0} aria-label={`Agenda ${number}: ${issue.title}, ${seatLabel(issue.location.seat)}`} onClick={(event) => { event.stopPropagation(); setSelectedIssueId(issue.id); }} onKeyDown={(event) => activateIssuePin(event, issue.id)} className="cursor-pointer"><circle cx={x} cy={y} r={selectedIssueId === issue.id ? 15 : 12} fill="#171717" stroke="white" strokeWidth="2"/><text x={x} y={y + 4} textAnchor="middle" className="pointer-events-none fill-white text-[10px] font-bold">{number}</text></g>;
                  })}
                  {(() => { const [x, y] = project(draftLocation.point); return <g pointerEvents="none"><circle cx={x} cy={y} r="17" fill="none" stroke="#171717" strokeDasharray="3 3" strokeWidth="2"/><circle cx={x} cy={y} r="4" fill="#171717"/></g>; })()}
                </svg>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-600"><span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-[#185640]"/>P195 / DUN boundaries</span><span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-neutral-900 ring-2 ring-white"/>Synthetic agenda pin</span><span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full border border-dashed border-neutral-900"/>New demo pin</span><a className="underline underline-offset-2" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></div>
            </div>
            <aside className="space-y-4">
              <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Show topics in</p><div className="mt-2 flex flex-wrap gap-2"><button type="button" onClick={() => setSelectedArea("All areas")} aria-pressed={selectedArea === "All areas"} className={`min-h-9 border px-3 text-xs ${selectedArea === "All areas" ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 bg-white"}`}>All seats</button>{seatCodes.map((code) => <button type="button" key={code} onClick={() => setSelectedArea(code)} aria-pressed={selectedArea === code} className={`min-h-9 border px-3 text-xs ${selectedArea === code ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 bg-white"}`}>{seatLabel(code)}</button>)}</div></div>
              <div className="border-l-2 border-neutral-300 pl-4"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500">Selected demo location</p><p className="mt-1 text-sm font-semibold">{seatLabel(draftLocation.seat)}</p><p className="mt-1 text-xs leading-5 text-neutral-600">{draftLocation.method === "map pin" ? "Map pin selected; approximate demonstration point." : "Seat-level demonstration marker; not a specific address."}</p></div>
              <p className="text-xs leading-5 text-neutral-500">The shared P195 outline is dissolved from its three DOSM state-seat polygons to keep edges aligned. Boundaries and demo pins are approximate, not for navigation or surveying. Constituency source: <a className="underline underline-offset-2" href="https://github.com/dosm-malaysia/data-open/tree/main/datasets/geodata" target="_blank" rel="noreferrer">DOSM electoral GeoJSON</a>; seat grouping cross-checked against the <a className="underline underline-offset-2" href="https://www.spr.gov.my/wp-content/uploads/2026/11/LAMPIRAN-D_SENARAI-PARLIMEN-DUN-SARAWAK.pdf" target="_blank" rel="noreferrer">SPR Sarawak list</a>.</p>
            </aside>
          </div>
        </section>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <section aria-labelledby="issues-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Browse issues</p><h2 id="issues-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Topics in the community</h2></div><span className="text-xs text-neutral-500">{visibleIssues.length} demo topics</span></div>
            <div className="mb-4 flex flex-wrap gap-2" aria-label="Filter topics by category">{filters.map((filter) => <button key={filter} type="button" aria-pressed={selectedFilter === filter} onClick={() => setSelectedFilter(filter)} className={`min-h-10 border px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${selectedFilter === filter ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-600"}`}>{filter}</button>)}</div>
            <div className="space-y-3">{visibleIssues.map((issue) => { const hasSupported = supported.includes(issue.id); return <details key={issue.id} open={selectedIssueId === issue.id} className={`group border bg-white transition-colors ${selectedIssueId === issue.id ? "border-neutral-900" : "border-neutral-300"}`}><summary onClick={() => setSelectedIssueId((current) => current === issue.id ? null : issue.id)} className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-neutral-900 sm:px-5 [&::-webkit-details-marker]:hidden"><h3 className="text-base font-semibold leading-6 tracking-tight sm:text-lg">{issue.title}</h3><svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0 text-neutral-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"><path d="m5 7.5 5 5 5-5"/></svg></summary><div className="border-t border-neutral-200 px-4 pb-4 pt-3 sm:px-5"><div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500"><span>{issue.category}</span><AgendaStatus status={issue.status}/></div><p className="mt-3 text-sm leading-6 text-neutral-600">{issue.description}</p><p className="mt-3 text-xs text-neutral-500">Located in <span className="font-semibold text-neutral-800">{seatLabel(issue.location.seat)}</span> · illustrative map point</p>{issue.id === 1 && <Link href="/townhalls" className="mt-3 inline-flex text-sm font-medium underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900">See the discussion plan <span aria-hidden="true" className="ml-2">→</span></Link>}<div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3"><p className="text-xs text-neutral-500"><span className="font-semibold text-neutral-800">{issue.supporters} / {demoPopulation}</span> synthetic demo residents</p><button type="button" aria-pressed={hasSupported} onClick={() => toggleSupport(issue.id)} className={`min-h-10 border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${hasSupported ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-400 bg-white text-neutral-900 hover:border-neutral-900"}`}>{hasSupported ? "Supported · demo" : "Support · demo"}</button></div></div></details>; })}{visibleIssues.length === 0 && <p className="border border-dashed border-neutral-400 bg-white p-6 text-sm text-neutral-600">No sample topics in this category or state seat yet.</p>}</div>
          </section>

          <aside className="border border-neutral-300 bg-white p-5 sm:p-6 lg:mt-[8.5rem]"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">Try the demo</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Add an example topic</h2><p className="mt-2 text-sm leading-6 text-neutral-600">This form demonstrates the flow only. Nothing is stored or submitted to the representative’s office.</p>
            <form className="mt-6 space-y-5" onSubmit={submitIssue}>
              <div><label htmlFor="issue-title" className="mb-2 block text-sm font-medium">Topic title</label><input id="issue-title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={8} maxLength={100} placeholder="Summarise the issue" className="min-h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"/><p className="mt-1 text-xs text-neutral-500">8–100 characters</p></div>
              <div><label htmlFor="issue-category" className="mb-2 block text-sm font-medium">Category</label><select id="issue-category" name="category" value={category} onChange={(event) => setCategory(event.target.value as Category)} className="min-h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900">{categories.map((option) => <option key={option}>{option}</option>)}</select></div>
              <div><label htmlFor="issue-location" className="mb-2 block text-sm font-medium">State constituency location</label><select id="issue-location" value={draftLocation.seat} onChange={(event) => chooseSeat(event.target.value as SeatCode)} className="min-h-11 w-full border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900">{seatCodes.map((code) => <option key={code} value={code}>{seatLabel(code)}</option>)}</select><p className="mt-1 text-xs leading-5 text-neutral-500">This sets an area-level marker. Click inside the map for a more specific demo pin.</p></div>
              <div><label htmlFor="issue-description" className="mb-2 block text-sm font-medium">What would you like to discuss?</label><textarea id="issue-description" name="description" value={description} onChange={(event) => setDescription(event.target.value)} required minLength={20} maxLength={500} rows={5} placeholder="Describe the issue and the change you would like to explore." className="w-full resize-y border border-neutral-300 bg-white px-3 py-2.5 text-sm leading-6 outline-none placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"/><p className="mt-1 text-xs text-neutral-500">20–500 characters</p></div>
              <div><label htmlFor="issue-photo" className="mb-2 block text-sm font-medium">Add a photo (optional)</label><input id="issue-photo" name="photo" type="file" accept="image/*" onChange={choosePhoto} className="block min-h-11 w-full border border-neutral-300 bg-white text-sm text-neutral-700 file:mr-3 file:min-h-11 file:border-0 file:border-r file:border-neutral-300 file:px-3 file:text-sm file:font-medium"/>{photoPreview && <div className="mt-3 flex items-start gap-3 border border-neutral-200 bg-neutral-50 p-2"><Image unoptimized src={photoPreview} alt="Preview of selected photo" width={80} height={80} className="size-20 rounded-sm object-cover"/><div className="min-w-0 flex-1"><p className="text-xs font-medium text-neutral-700">Photo preview</p><p className="mt-1 text-xs leading-5 text-neutral-500">Visible only in this browser. It won’t be attached or saved.</p><button type="button" onClick={clearPhoto} className="mt-2 text-xs font-medium underline underline-offset-2">Remove photo</button></div></div>}<p className="mt-1 text-xs leading-5 text-neutral-500">For this preview, the photo stays on your device and is not uploaded or saved.</p></div>
              <button type="submit" className="min-h-11 w-full bg-neutral-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">Add to this demo</button><p role="status" aria-live="polite" className="min-h-6 text-sm text-neutral-700">{notice}</p>
            </form>
          </aside>
        </div>
        <p className="mt-10 border-t border-neutral-300 pt-5 text-xs leading-5 text-neutral-500">Boundary geometry from public DOSM data; constituency grouping verified against SPR. Agenda locations and counts are synthetic. Map pins are approximate demo points, not surveyed addresses. Qualification thresholds have not been set; this page does not qualify issues or create a real mandate.</p>
      </div>
    </main>
  );
}
