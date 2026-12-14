# Digital Constituency — UX Rework Plan

**Product:** A neutral, multi-office civic participation platform
**First adopter:** P195 Bandar Kuching constituency office (DAP-held; N.09 Padungan, N.10 Pending, N.11 Batu Lintang) — pilot tenant
**Audience:** Residents aged roughly 55–80 with low digital confidence, minimal exposure to online forms, and a preference for WhatsApp and spoken languages over English-only text.
**Status:** Proposal for review · 14 December 2026
**Scope:** Resident-facing UX, the adopting office console, and the platform-neutrality rules. No production voting, identity, or government integration is authorised by this plan.

> **Positioning in one line:** Any elected office can adopt the platform; no party owns it, and no resident needs to support the adopter to use it.

---

## 1. Executive summary

The current build is a convincing **civic showcase for reviewers**. It is not yet usable by the residents it is meant to serve, and it is hardcoded to one constituency.

The rework does two things at once:

1. **Changes the product model** from six editorial sections (Overview, Agenda, Townhalls, People's Vote, Mandates, Transparency) to **one four-verb journey**.
2. **Changes the business model** from a single-office service to a **neutral platform with adopting offices as tenants**, so it can be offered to any party, constituency, or elected office on the same terms.

The four verbs:

> **Report → Support → Discuss → Answer**
> **Lapor → Sokong → Bincang → Jawab**
> **反映 → 支持 → 商讨 → 回应**

The three facts every resident must learn:

1. **Anyone can raise an issue.** A photo and a location are enough. No long form, no password, no IC.
2. **Enough neighbours = a townhall.** At 50 verified supporters, a townhall is activated. More people discuss and agree a solution.
3. **The elected office answers in public.** The office publishes a verified response by a stated date, and everyone can see it.

The escalation model is **Community → DUN → Parliament** for a parliamentary tenant. It is **configurable per tenant**, so a DUN-only office can run **Community → DUN → Office**, and a future council or agency can use the same primitive without pretending to be a parliament.

### The five biggest UX wins

| # | Change | Why it matters |
|---|--------|----------------|
| 1 | Replace six nav items with a **three-tab shell** (Home, My reports, Help) and two giant home actions | Removes the "where do I start?" problem |
| 2 | Replace the map-first sidebar form with a **four-step report wizard** (photo → location → describe → send) | A report becomes a 2–3 minute task, not a form |
| 3 | Show **"37 of 50 neighbours"** and the next consequence on every issue | Makes support meaningful and explains the townhall trigger |
| 4 | Make **townhall** and **verified office response** first-class screens with dates, RSVP, resolution, and response status | Closes the loop the current demo leaves open |
| 5 | Design for **20px text, 56px targets, 7:1 contrast, three languages, voice/photo input, WhatsApp notifications** | Meets the actual audience, not a desktop reviewer |

### What we stop doing

- Stop leading with a boundary map. The map becomes an optional location aid inside the report flow.
- Stop calling sections "People's Agenda", "People's Vote", and "Mandates". Those are insider words.
- Stop the standalone "People's Vote" in v1. It adds legal and comprehension risk. Decisions are expressed as **proposals and an agreed solution** inside a townhall.
- Stop mixing review-only disclaimers into the primary task path. Keep one calm, plain-language trust notice and move the full detail to **About this service**.
- Stop using 9–10px uppercase labels, 60px editorial headlines, and hover-dependent interactions.
- Stop hardcoding one constituency, one MP, or one party into components, copy, and routes.

---

## 2. Platform neutrality and multi-office adoption

This section is the main change from the earlier single-constituency plan. Neutrality is not a tone-of-voice preference; it is a **product requirement** that affects branding, data, moderation, routing, and adoption.

### 2.1 The neutrality problem

The first adopter is a **DAP-held P195 office**. If the platform inherits DAP colours, party logos, candidate imagery, or a "DAP service" tone, three things happen:

1. Residents who do not support DAP will not use it, even for a broken drain.
2. Other parties will never adopt it, so it stays a one-party tool.
3. The platform's claims of independence become untrue in practice, whatever the footer says.

The platform must therefore be **visibly independent of every party**, while still letting a specific elected office operate its own space and respond to its own residents.

### 2.2 Operating model

```
┌───────────────────────────────────────────────────────┐
│              Neutral platform steward                 │
│  owns the software, brand, moderation standards,      │
│  adoption policy, funding disclosure, audit           │
└───────────────────────┬───────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
   P195 tenant      Future tenant   Future tenant
   (DAP-held)       (any party)     (any party)
   Office space     Office space    Office space
        │               │               │
   Residents       Residents       Residents
```

- **Steward:** an independent entity (non-profit, co-operative, or company with a published charter) — not a political party.
- **Tenant:** an elected office that adopts the platform for its area. The tenant gets a verified office space, a response channel, a moderation team, and a configuration profile.
- **Resident:** one account, usable across tenants. A resident can support issues in their own area; support is counted per tenant.
- **Platform brand:** "Digital Constituency" (working name). Neutral. No party marks. If the platform expands beyond parliamentary offices, test a more generic name (for example, "Suara Kawasan") because "constituency" reads as MP-only to some residents.
- **Tenant display:** the office name, area, and verified status. Example: **P195 Bandar Kuching Constituency Office**, not "DAP P195". The elected representative's name and official role may be shown as factual information; party logos, slogans, and campaign imagery are not.

### 2.3 What "neutral" means in practice

| Dimension | Rule |
|---|---|
| **Brand** | One neutral platform palette and mark for every tenant. No party colours, logos, slogans, or candidate campaign portraits. The office name is text; an official portrait may appear only on the office profile, without party branding. |
| **Adoption** | Any elected office can apply on the same published terms. No exclusivity, no paid ranking, no "preferred party" status. Publish the adopter list. |
| **Routing** | The resident's area decides the tenant. No partisan targeting, no redirection of issues to a favoured office, no hidden prioritisation. |
| **Sorting** | Default sort is "needs support" and "newest". No paid promotion, no algorithmic boost for the adopter. |
| **Response label** | Default: **"Verified response from [Office]"**. An office may call its own response "official" inside its tenant if it is the authoritative office; the platform-level label stays neutral. |
| **Right of reply** | Any office or agency named in an issue can publish a verified reply. The platform does not let one office delete another's reply. |
| **Moderation** | Platform code of conduct; tenant moderators trained to it; appeals go to the platform steward, not solely to the office being criticised. |
| **Funding** | Publish who funds the platform and whether tenants pay. No party funding, no undisclosed sponsor, no pay-to-play features. |
| **Elections** | No campaign use. During an election period, freeze new townhall activations and official responses; keep service information available. Publish the rule. |
| **Data** | Residents own their data; export and deletion are real. No sale, no party canvassing, no cross-tenant profiling. Tenant data is isolated. |
| **Exit** | If a tenant leaves, its civic record remains readable for residents; residents can export or delete their data. No hostage-taking. |
| **Editorial** | No party advertising, no "featured candidate", no get-out-the-vote messaging for a party. Service information only. |

### 2.4 Tenant types and the configurable ladder

The ladder is a configuration, not a hardcoded P195 model.

| Tenant type | Default ladder | Townhall owner | Response owner |
|---|---|---|---|
| **Parliament office (MP)** | Community → DUN → Parliament | DUN office or MP office by agreement | MP office |
| **DUN office (ADUN)** | Community → DUN → Office | DUN office | DUN office |
| **Joint P195 arrangement** | Community → DUN → Parliament | DUN office(s) with MP office coordination | MP office |
| **Local authority / agency** (future) | Community → Council/Agency | Council/agency | Council/agency |
| **Community organisation** (future) | Community → Partner | Partner | Partner |

Each level has:

- a public name (e.g., "[Area name] state area" not "N.11");
- a scope (neighbourhood, DUN, parliament);
- a support threshold;
- a response deadline;
- an owning office;
- whether a townhall is enabled.

For the P195 pilot, the default is **Community → DUN → Parliament** with a **50-supporter townhall gate**, **250-supporter or 30-day escalation gate**, and a **14-working-day response deadline**. If only the MP office adopts and the DUN offices do not, the MP office still operates the DUN-level townhall; the tenant configuration records that arrangement publicly.

### 2.5 First adopter: P195, without becoming "the DAP platform"

The P195 office is the pilot tenant. The following rules protect both the pilot and the platform's future:

1. **Name the tenant by area, not party.** "P195 Bandar Kuching Constituency Office" is the public name. The platform does not display "DAP" in the product chrome.
2. **No party visual identity.** No rocket, no party flag, no party colour. The office may use its official office name and address.
3. **Publish the independence statement** on the tenant home and About: "Digital Constituency is an independent platform. The P195 office operates this space. Participation does not mean support for any party."
4. **Publish the adoption policy** before launch: any elected office can apply; same terms; no exclusivity.
5. **Recruit a second tenant from a different party as soon as possible.** Until then, the platform should say plainly that it is independent but currently has one adopter. Do not overclaim cross-partisan adoption.
6. **Separate the steward from the tenant.** If the P195 office also runs the platform, say so and publish the conflict-of-interest policy; preferably, the steward is a separate legal entity or a cross-party advisory group.
7. **No campaign mode.** The platform is never used for rallies, candidate promotion, or vote appeals.

### 2.6 Adoption kit for other offices

A future office should be able to go live without a bespoke build:

- **Public adoption page** — what the platform does, the three facts, the four verbs, the service standards, the fee/funding model, and an application form.
- **Demo tenant** — a read-only sample with synthetic data, in three languages.
- **Onboarding checklist** — legal entity, office verification, boundary data, DUN/parliament mapping, languages, thresholds, response SLA, townhall venues, moderators, data-processing agreement, charter, training.
- **Configuration wizard** — tenant name, area, ladder levels, thresholds, languages, office hours, venues, moderation team, response templates.
- **Neutrality audit** — a launch gate that checks: no party logo/colour, equal-access policy published, right of reply enabled, moderation appeals to the steward, funding disclosed, election-period rule accepted.
- **Training** — 2 hours for office staff, 1 hour for moderators, a plain-language playbook.
- **Exit and portability** — data export, read-only archive, resident notification.

### 2.7 Adoption metrics (alongside resident metrics)

- Adopting offices, by party and by level (MP/DUN).
- Cross-party adoption count; time to second adopter.
- % of residents who correctly say "this is independent, not an election" after onboarding.
- % of issues with a response from the correct office.
- Moderation appeals upheld / overturned.
- Data export and deletion requests completed on time.
- Funding disclosure published (yes/no).

### 2.8 Incubation path (because only one office has adopted so far)

The ideal is a separate independent steward from day one. The realistic starting point may be that the P195 office incubates the platform. That is acceptable **only** with a published bridge plan and hard red lines.

**Phase 1 — Incubation (P195 pilot)**
- The platform keeps its own neutral brand and domain; it is not hosted under a party site.
- Public wording: "Digital Constituency is an independent platform, currently incubated by the P195 Bandar Kuching Constituency Office."
- Create a small **independent advisory panel** (3 people, at least one from outside the adopter's party) with a published role.
- Create an **appeals route** to that panel for moderation and right-of-reply disputes.
- Publish funding, office support, and any in-kind contribution.
- No party branding, no voter targeting, no campaign content, no data export for canvassing — even during incubation.

**Phase 2 — Independent steward (before the second tenant scales)**
- Incorporate or appoint an independent steward (non-profit, co-operative, or company with a public charter).
- Transfer or license the brand, code, data-processing agreements, and adoption policy to the steward.
- Form a cross-party advisory group with published minutes.
- Keep the P195 office as a tenant, not the owner.
- Publish the transition date and the governance documents.

**Red line:** do not describe the platform as "independent" in public while the adopter controls moderation appeals, funding disclosure, and adoption terms without any external check. Independence must be structural, not just a footer.

---

## 3. Product framing

### 3.1 The three facts, and where they are taught

| Fact | First taught | Reinforced by |
|------|--------------|---------------|
| **1. You can raise an issue** | First-run card 1; home primary card; printed flyer/QR poster | Report wizard; success screen; "My reports" |
| **2. 50 neighbours → townhall → discuss and agree a solution** | First-run card 2; home "How it works" strip | Progress bar on every issue; milestone WhatsApp messages; townhall activation banner |
| **3. Your elected office answers in public** | First-run card 3; home "Verified responses" section | Issue tracker step 4; response card; deadline/overdue badge |

The first-run explanation is three full-screen cards, skippable, with a 45–60 second subtitled video in the tenant's languages. The same three lines appear on the printed poster and in the WhatsApp welcome message.

### 3.2 The four-verb journey

```
  REPORT              SUPPORT             DISCUSS              ANSWER
  Lapor               Sokong              Bincang              Jawab
  ────────►           ────────►           ────────►            ────────►
  Photo + area        50 neighbours       Townhall called      Elected office
  + one sentence      in the area         Proposals agreed     responds in public
```

Resident-facing rule: **one screen, one decision**. The four verbs are the only progress model shown to residents. Internal states, moderation queues, tenant configuration, and escalation logic stay in the console.

### 3.3 The escalation ladder (default, configurable)

```
  COMMUNITY            DUN                      PARLIAMENT
  Taman / neighbourhood  State area               Parliamentary area
  Issue raised           Townhall + solution      Elected office answer
  Support collected      ADUN / DUN office        ~~~~~~~~~~~~~~~~~~
       │                     │                         │
       └── 50 supporters ────┘                         │
                             └── unresolved after 30 days ──┘
                                 or 250 supporters
```

- The resident never chooses a level. The issue is routed automatically from the address/area and can be reclassified by the office.
- The ladder is shown compactly on the issue detail screen: `Community (done) · DUN (now) · Parliament (if needed)`.
- Escalation is **not** a punishment. It is a service promise: "If this cannot be solved at this level, it moves up and you will see where it is."
- For a DUN-only tenant, the top rung is **Office**, not Parliament. For a future council tenant, the top rung is **Council**. The words come from tenant configuration; the UX pattern stays the same.

### 3.4 What changes from the current model

| Current | Rework |
|---------|--------|
| Six top-level nav items | Three-tab resident shell: Home, My reports, Help |
| "People's Agenda" | "Issues near you" + "Report a problem" |
| Map-first issue creation in a sidebar | Four-step report wizard, map optional |
| "People's Vote" | Townhall proposals + "what was agreed"; no standalone election-style vote |
| "Mandates" | Issue tracker + "Verified responses" |
| "Transparency" | "About this service" in plain language, sources secondary |
| Reviewer sign-in | Phone OTP for residents; separate office console sign-in |
| English-only, `lang="en"` | Tenant languages (default BM / English / 中文), persisted |
| 9–10px labels, 4xl–6xl headlines | 18–20px base, 28–36px headings, 56px targets |
| One hardcoded constituency | Tenant-scoped routes, copy, boundaries, and office |

---

## 4. Audience and context

### 4.1 Personas

Use tenant placeholders in content; the personas below are illustrative for P195.

**Mdm Tan, 68 — a DUN in P195**
Speaks Mandarin and some English. Uses WhatsApp daily, a browser rarely. Reading glasses, mild tremor. Worried about pressing the wrong thing and losing what she typed. Wants to report a blocked drain behind the shop row.
*Needs:* Chinese-first, big buttons, photo instead of typing, WhatsApp confirmation, a phone number to call.

**Pak Ali, 72 — another DUN in P195**
Speaks BM. Uses a low-end Android phone on prepaid data. His granddaughter usually helps him with forms. Distrusts anything asking for an IC number or bank details.
*Needs:* BM, no IC, no password, plain scam warning, save-and-resume, assisted help at the service centre.

**Uncle Lim, 61 — the same parliamentary area**
Speaks English and Chinese. Comfortable with WhatsApp but not with "portals". Has reported the same pothole to three different agencies with no visible result.
*Needs:* proof that something happened, a visible owner, a date, and a public answer he can forward to neighbours.

### 4.2 Constraints → design decisions

| Constraint | Design decision |
|------------|-----------------|
| Poor vision / presbyopia | 20px base text, 1.6 line height, 7:1 body contrast, 200% zoom, text-size control |
| Tremor / imprecise tap | 56px minimum targets, 64px primary buttons, 12px gaps, full-width actions |
| Low literacy or English confidence | Tenant languages, short sentences, voice notes, photo-first reporting |
| Fear of mistakes | Visible Back, draft autosave, plain confirmation, no destructive action without undo |
| Fear of scams | No IC, no bank details, no payment, explicit notice; verified office badge |
| Slow / expensive data | Server-rendered pages, no heavy map on home, lazy map, PWA/offline draft |
| WhatsApp is the real OS | WhatsApp notifications and intake; SMS fallback; no email requirement |
| Some residents have no smartphone | Assisted service-centre mode, phone hotline, paper-to-digital transcription |
| Distrust of politics | Neutral brand, no party visuals, all-party adoption policy, published rules and SLAs |
| One-party first adopter | Independent steward, right of reply, moderation appeals, second-adopter push |

### 4.3 Jobs to be done

1. "Something is broken or unsafe near me — I want someone responsible to know."
2. "My neighbour's issue matters to me — I want to add my name without a long form."
3. "I want to know what happened after all the talking."
4. "I need help doing this, and I don't want to be embarrassed."

---

## 5. Current UX audit

Evidence from the current codebase. This is the "why" behind the rework.

| # | Issue | Evidence | Impact | Fix |
|---|-------|----------|--------|-----|
| 1 | Built for reviewers, not residents | Hero "A clearer view of what matters"; six nav items; dense editorial layout in `src/app/page.tsx` | No clear first action; high cognitive load | Two giant home actions; four-verb model |
| 2 | Tiny typography | 9–10px uppercase labels throughout `page.tsx`, `site-header.tsx`, `agenda-demo.tsx` | Unreadable for older residents; fails WCAG expectations | 18px minimum, 20px body, no 9–10px text |
| 3 | Six primary nav items | `src/components/site-header.tsx` | Overload; mobile menu hides navigation | Three bottom tabs with icon + label |
| 4 | Issue creation buried | `agenda-demo.tsx`: sidebar form after a 720×500 map, category filters, 8-char title + 20-char description minimum | High abandonment; excludes voice/photo users | Four-step wizard; photo/voice; no character minimum |
| 5 | Map requires precision | Click inside a shaded seat; approximate pins; tiny labels | Hard on small screens and for tremor; excludes non-map users | "Use my location" primary; area picker fallback; map optional |
| 6 | Support has no consequence | "14 / 180 synthetic demo residents"; toggle support locally | Residents cannot tell what support achieves | "37 of 50 neighbours"; next step sentence; threshold |
| 7 | No townhall activation model | `townhall-demo.tsx` is an illustrative discussion room; no date/venue/RSVP/resolution | The core promise is missing | Activation state, schedule, RSVP, async input, minutes, resolution |
| 8 | No verified response object | `mandates/page.tsx` says "Office response not provided" | The accountability loop is missing | Response screen, statuses, deadline, attachments |
| 9 | "People's Vote" adds risk | `vote-demo.tsx` simulates a vote with fictional counts | Confuses support with voting; legal/trust risk | Remove in v1; fold into townhall proposals |
| 10 | No resident identity | Reviewer-only sign-in at `/auth/sign-in` | Cannot enforce one person, one support | Phone OTP; verified resident; no password |
| 11 | No multilingual support | Hardcoded English, `lang="en"` | Excludes BM/Chinese-first residents | Tenant languages, content per locale |
| 12 | Touch targets too small | `min-h-9` (36px), `min-h-10` (40px) buttons | Mis-taps | 56px minimum; 64px primary |
| 13 | Disclaimers compete with task | Multiple "synthetic / demo only" blocks above content | Residents may stop before acting | One calm trust line; detail in About |
| 14 | No confirmation or notification loop | In-memory only; no WhatsApp/SMS | Residents never learn what happened | Milestone notifications; "what happens next" copy |
| 15 | Hardcoded to one constituency | P195-specific names, DUNs, representative, copy | Cannot be adopted by another office | Tenant config + tenant-scoped routes |
| 16 | No neutrality guardrails | Party-adjacent framing; "official" language; no adoption policy | Perceived as a one-party tool | Neutral brand, right of reply, adoption policy, appeals |

---

## 6. Information architecture

### 6.1 Route map

Tenant-scoped routes keep one codebase while letting each office have its own space.

| Current route | New route | Notes |
|---------------|-----------|-------|
| `/` | `/` | Platform home: what it is, find your area, adopt for your office |
| — | `/[tenant]` | Resident home for a tenant (e.g., `/p195`) |
| `/agenda` | `/[tenant]/issues` + `/[tenant]/report` | Split browse from create; redirect old URL |
| `/agenda` map | `/[tenant]/report` step 2 | Map lazy-loaded, optional |
| `/townhalls` | `/[tenant]/townhalls` + `/[tenant]/townhalls/[id]` | List, detail, RSVP, discussion, minutes |
| `/votes` | Retire | Proposals live inside townhall detail; redirect to townhall |
| `/mandates` | `/[tenant]/issues/[id]` + `/[tenant]/responses` | Tracker and verified responses; redirect old URL |
| `/transparency` | `/[tenant]/about` | Plain-language service charter, privacy, sources |
| `/auth/sign-in` | `/[tenant]/verify` + `/office/sign-in` | Resident OTP vs office console |
| — | `/[tenant]/my` | My reports, notifications, language, area |
| — | `/[tenant]/help` | How it works, call/WhatsApp, service centre, assisted mode |
| — | `/office/[tenant]` | Office console (separate auth) |
| — | `/adopt` | Adoption kit and application |
| — | `/neutrality` | Public charter, funding, adoption list, appeals |

Short printed link: `dc.my/p195` → `/p195`. The resident never types the long URL; the QR code carries it. Tenant slug is stable and neutral (`p195`, not `dap-p195`).

### 6.2 Resident navigation

**Header (all screens):** tenant name + current area (compact), language switcher (`BM · EN · 中文`), text-size control (`A A+`).

**Bottom navigation (3 tabs, 72px high, icon + 16px label):**
1. **Home** — the two actions, how it works, nearby issues, verified responses.
2. **My reports** — issues raised/supported, notifications, status.
3. **Help** — how it works, call/WhatsApp, service centre, assisted help, About.

No "More" menu. No account settings buried in a drawer. If a screen is not in these three tabs, it is a sub-screen with a labelled **Back** button.

**Mobile width:** resident screens max 480px, centered on larger screens. Body text does not stretch beyond 60 characters.

### 6.3 Screen inventory and priority

| Priority | Screen | Purpose |
|----------|--------|---------|
| P0 | Platform home | Explain the neutral service; find your area; adopt for your office |
| P0 | Tenant first run | Language, area, three facts |
| P0 | Tenant home | Start a report, support an issue, see responses |
| P0 | Report wizard | Submit with photo/voice, 4 steps |
| P0 | Issues list | Browse issues in the area |
| P0 | Issue detail + tracker | Understand status and support |
| P0 | Support confirmation | Confirm and share |
| P0 | My reports | See own issues and notifications |
| P1 | Townhall list/detail | Date, venue, RSVP, proposals, minutes |
| P1 | Verified response | Office response, status, next update |
| P1 | Help | Human help and assisted mode |
| P1 | About | Trust, privacy, sources, service standards |
| P1 | Office console | Queue, response, townhall, escalation |
| P1 | Platform admin | Tenants, neutrality audit, appeals, funding |
| P2 | WhatsApp intake | Report/support via WhatsApp |
| P2 | Assisted/kiosk mode | Staff-supported submission |

---

## 7. Screen-by-screen specification

Wireframes are mobile-first (360–430px). Labels shown are English; BM and Chinese mirror the same structure. Use tenant placeholders in the build, not P195-specific names.

### 7.1 Platform home (`/`)

This page is for two audiences: residents who received a link, and offices considering adoption.

- **Resident path:** "Find your area" search or `Use my location` → tenant home.
- **Office path:** "Bring this to your area" → adoption kit, service standards, neutrality charter, demo tenant.
- **Neutral proof:** adopter list (even if one), "who runs this", funding disclosure, "not an election" notice.
- No party logos, no candidate hero, no political advertising.

### 7.2 Tenant first run (3 screens + area)

**Screen 1 — Language**
- "Please choose your language." / "Sila pilih bahasa." / "请选择语言。"
- Three full-width buttons: **Bahasa Melayu**, **English**, **中文**.
- No flags. Always allow change.

**Screen 2 — Your area**
- "Where do you live?"
- Large cards for the tenant's areas (for P195: its DUNs), each with 2–3 example neighbourhoods.
- Primary secondary action: **Use my location**.
- Escape: **I'm not sure** → area list by landmark, or "Call us and we will help".
- Confirmation: "You are in [area], [tenant]. Change."

**Screen 3 — How it works (3 cards)**
1. "Tell us what is wrong. A photo is enough."
2. "When 50 neighbours support it, we call a townhall. Everyone can discuss and agree a solution."
3. "Your elected office answers in public by a stated date. You can see the answer and what happens next."
- Big **Next** and **Skip**; a 45–60s subtitled video, not autoplay.
- Ends with **Report a problem** and **See issues near me**.

### 7.3 Tenant home

```
┌──────────────────────────────────┐
│ Digital Constituency   BM EN 中文 │
│ P195 · [Your area]    A  A+  ?   │
├──────────────────────────────────┤
│ Hello                            │
│ What do you want to do?          │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  [camera]                    │ │
│ │  REPORT A PROBLEM            │ │
│ │  Take a photo. About 2 min.  │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  [raised hand]               │ │
│ │  SUPPORT AN ISSUE            │ │
│ │  12 issues need neighbours   │ │
│ └──────────────────────────────┘ │
│                                  │
│ HOW IT WORKS                     │
│ ① Report ② Support ③ Discuss    │
│ ④ Answer                         │
│                                  │
│ TOWNHALL NEAR YOU                │
│ ┌──────────────────────────────┐ │
│ │ Sat 24 Jan · 9:00 am         │ │
│ │ Drain flooding, [area]       │ │
│ │ [See details]                │ │
│ └──────────────────────────────┘ │
│                                  │
│ VERIFIED RESPONSES               │
│ ┌──────────────────────────────┐ │
│ │ Street light fixed · [area]  │ │
│ │ Response from [Office]       │ │
│ │ Published 12 Dec             │ │
│ └──────────────────────────────┘ │
│                                  │
│ Need help? Call [office phone]   │
├──────────────────────────────────┤
│  Home      My reports     Help   │
└──────────────────────────────────┘
```

Rules:
- Two actions only. "Report" is visually primary; "Support" is equally large but secondary in colour.
- No map, no statistics wall, no carousel, no auto-advancing content.
- "Verified responses" must be visible above the fold on a 6.5" phone or one short scroll, because it proves fact 3.
- One calm trust line in the footer: "Independent platform. Operated with [Office]. Not an election."

### 7.4 Report wizard (4 steps)

**Step 1 of 4 — What is the problem?**
Six picture cards (2 columns), each with icon + label:
- Road / pothole
- Drain / flooding
- Street light
- Rubbish
- Safety
- Other

Large **Next**. No typing yet.

**Step 2 of 4 — Where is it?**
```
┌──────────────────────────────────┐
│ ← Back          Step 2 of 4      │
│ Where is the problem?            │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  USE MY CURRENT LOCATION     │ │
│ └──────────────────────────────┘ │
│                                  │
│ or choose your area              │
│ [ [Area]                   ▼ ]   │
│ [ Neighbourhood / landmark  ▼ ]  │
│                                  │
│ [ small map preview, optional ]  │
│                                  │
│           [ Next ]               │
└──────────────────────────────────┘
```
- Location is required, but "Use my location" is the primary path.
- Map pin is optional and lazy-loaded. Never require pixel precision.
- Show a plain confirmation: "Near [landmark], [area]. You can adjust this later."

**Step 3 of 4 — Tell us or show us**
Three equal options, not a wall of fields:
1. **Take a photo** (primary, large camera button).
2. **Speak** (hold to record a voice note; optional auto-transcription).
3. **Type** (optional, 3-line textarea; no character minimum).

Prompt cards to reduce blank-page anxiety:
- "What is wrong?"
- "How long has it been like this?"
- "Who does it affect?"

Require at least one of photo / voice / text. Do not require a title. Generate a short title from the category + location for the issue card, and let the office edit it.

**Step 4 of 4 — Check and send**
```
┌──────────────────────────────────┐
│ ← Back          Step 4 of 4      │
│ Check your report                │
│                                  │
│ [photo thumbnail]                │
│ Drain blocked                    │
│ Near [landmark], [area]          │
│ "Water cannot flow. 2 weeks."    │
│                                  │
│ Your phone number                │
│ [ 012-345 6789              ]    │
│ We send a 6-digit code.          │
│ We never ask for IC or money.    │
│                                  │
│        [ SEND REPORT ]           │
│                                  │
│ [ ] I am helping someone else    │
└──────────────────────────────────┘
```
- Phone + OTP only at send. Browsing needs no account.
- Offer **Call me instead** for residents who cannot receive SMS.
- Success screen: "Thank you. Your report is with your neighbours. We will WhatsApp you when 10 people support it." Then the four-step tracker and **Share on WhatsApp**.

Draft autosaves locally after step 1. If the app is closed, resume with "Continue your report".

### 7.5 Issues list

- Default: **Near me** (current DUN/area), with a simple toggle **My area / All [tenant]**.
- No category filter row above the list. A single **Filter** button opens a bottom sheet if needed.
- Sort: **Needs support** (closest to threshold) and **Newest**. Default "Needs support" to create momentum.
- Each card:
  - Photo (16:9 or 96×96 thumbnail)
  - Short title, max 2 lines, 22px
  - Area + tenant, 16px
  - **37 of 50 neighbours** + thick progress bar
  - One sentence: "13 more and we can call a townhall."
  - Status chip with icon + text, never colour only.
- Empty state: "No issues in [area] yet. Be the first to report one." + big report button.
- Pagination or "Show more", not infinite scroll.

### 7.6 Issue detail

```
┌──────────────────────────────────┐
│ ← Back                    Share  │
│ [            photo             ] │
│                                  │
│ Drain blocked behind shops       │
│ [Landmark] · [Area]              │
│ P195                             │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ NEIGHBOURS ARE SUPPORTING    │ │
│ │ 37 of 50                     │ │
│ │ ███████████████░░░░░         │ │
│ │ 13 more and a townhall is    │ │
│ │ called.                      │ │
│ └──────────────────────────────┘ │
│                                  │
│ ① Reported  ② Support  ③ Discuss │
│ ④ Answer                         │
│          ▲ you are here          │
│                                  │
│ What is the problem?             │
│ Water cannot flow after rain...  │
│                                  │
│ Where does it go next?           │
│ At 50, the office schedules a    │
│ townhall within 21 days.         │
│                                  │
│ Community  ●  DUN  ○  Parliament │
│                                  │
│ ┌──────────────────────────────┐ │
│ │      SUPPORT THIS ISSUE      │ │
│ └──────────────────────────────┘ │
│ [ Share on WhatsApp ]            │
├──────────────────────────────────┤
│  Home      My reports     Help   │
└──────────────────────────────────┘
```

Rules:
- Sticky support button above the bottom nav. It must never be hidden by the keyboard or safe area.
- The status banner is the first thing after the photo. It states the current fact and the next consequence in one sentence.
- The tracker is a vertical timeline on detail (more readable than four cramped columns).
- Show the escalation ladder only on detail, as three rungs with words, not codes. The top rung label comes from tenant config.
- Comments are hidden until the townhall stage. This reduces moderation load and noise.
- "Support" is one tap. If not verified, open a bottom sheet for phone + OTP without losing the issue.
- After supporting: "Thank you. You are neighbour 38." + **Share on WhatsApp** + **See what happens next**.

### 7.7 Townhall

**Activation banner (on issue and home):**
"Townhall activated. 50 neighbours supported this issue. The office will announce the date within 21 days."

**Townhall detail:**
```
┌──────────────────────────────────┐
│ ← Back                           │
│ TOWNHALL                         │
│ Drain flooding in [area]         │
│                                  │
│ Saturday, 24 January 2027        │
│ 9:00 am – 11:00 am               │
│ [Venue name]                     │
│ [ Open map ]  [ Get directions ] │
│                                  │
│ [ I WILL COME ]                  │
│ [ I can't come — send my view ]  │
│                                  │
│ WHAT WILL HAPPEN                 │
│ 1. Residents describe the issue  │
│ 2. We compare options            │
│ 3. We agree on a solution        │
│                                  │
│ PROPOSALS                        │
│ • Repair and widen the drain     │
│ • Clear the outlet monthly       │
│                                  │
│ Questions? Call [office phone]   │
└──────────────────────────────────┘
```
- Date/time written in words, not ISO.
- Venue accessibility: ground floor, parking, public transport, seating; note it.
- RSVP is one tap. Offer a WhatsApp reminder 1 day before.
- Async input for those who cannot attend: text or voice, structured prompt ("What should change?"), not a free-for-all feed.
- After the townhall: "What was agreed" card, minutes summary, attendance count, and next owner/date. Publish within 3 days.
- No live video requirement. A phone-in or WhatsApp voice submission is enough.

### 7.8 Verified office response

```
┌──────────────────────────────────┐
│ ← Back                           │
│ VERIFIED RESPONSE                │
│ [verified] [Office name]         │
│ Published 12 December 2026       │
│                                  │
│ Drain flooding in [area]         │
│ Status: Action being taken       │
│                                  │
│ WHAT WILL HAPPEN                 │
│ The Drainage Department will     │
│ clear the outlet by 15 January.  │
│ The office will check again on   │
│ 20 January.                      │
│                                  │
│ WHO IS RESPONSIBLE               │
│ [Responsible agency]             │
│                                  │
│ [ Read the full letter (PDF) ]   │
│                                  │
│ Was this answer helpful?         │
│ [ Yes ]            [ No ]        │
│                                  │
│ This is not resolved             │
│ [ Ask for another look ]         │
└──────────────────────────────────┘
```
- Plain-language summary always comes first, before any attachment.
- Statuses use words, not colours: **Received**, **Checking**, **Action being taken**, **Done**, **Cannot be done — here is why**.
- The verified badge includes office name, date, and verification seal. No party logo.
- If another office or agency is named, it can publish a verified right of reply on the same page.
- Append-only updates. Corrections are visible as new entries, not silent edits.
- If overdue, show a public **Overdue** banner with the due date and the office's published service standard.
- "Ask for another look" opens a short form and creates an appeal; the platform steward reviews the appeal process, and the office must respond within 7 days.

### 7.9 My reports

- Two sections: **Issues I reported** and **Issues I supported**.
- Each row: photo, title, status sentence, next date, unread notification dot (with text, not colour alone).
- Tapping opens the issue detail at the tracker.
- Below the lists: language, text size, phone number, notifications on/off, **export my data**, **delete my data**.
- "Delete my data" is a real, plain-language flow with confirmation, not a dead link.

### 7.10 Help

- **Call us:** big phone link, office hours in plain words.
- **WhatsApp us:** one tap to open a chat with a prefilled "Saya perlu bantuan" / "I need help".
- **Come to the service centre:** address, map, hours, accessibility note.
- **Someone can help me:** explains assisted mode; staff can submit on a resident's behalf with consent.
- **How it works:** the three facts and the four verbs, replayable.
- **Scam safety:** "We never ask for your IC, bank details, or money."
- **About this service:** who runs it, privacy, neutrality charter, rules, sources, service standards, funding.

### 7.11 About / neutrality page

Lead with resident questions, not governance jargon:

1. Who runs this? (independent steward + the adopting office; not a government system; not an election)
2. Which offices have adopted it? (full list, including parties)
3. What happens to my report?
4. Who can see my phone number?
5. How are supporters verified?
6. What are the thresholds and deadlines?
7. What happens if the office does not answer?
8. Can another office or agency reply?
9. Where does the boundary/map information come from?
10. How can I complain or appeal?

Then the source table, funding disclosure, and synthetic-data labels. During the private showcase, keep one persistent but calm banner: "Demonstration only — sample data."

### 7.12 Office console (separate surface)

Desktop-first, but still plain. Needed to make the promise real.

- **Queue:** New, Needs support, Townhall pending, Response due, Overdue, Closed.
- **Issue detail:** resident info (role-based), photos, voice note transcript, map, support count, duplicate detection, reclassify level, assign owner.
- **Response composer:** plain-language summary, status, responsible agency, next date, attachment, publish. Templates in tenant languages.
- **Townhall manager:** date, venue, capacity, agenda, RSVP list, attendance, minutes, resolution.
- **Escalation:** promote/demote with reason; deadline clock; overdue reasons.
- **Moderation:** report/comment queue, hide with reason, appeal.
- **Analytics:** volume by area/category, time to threshold, time to townhall, response deadline, resolution rate, assisted vs self-serve.
- **Audit log:** every status change, who did it, when.
- **Neutrality constraints:** the console cannot delete criticism without a logged reason; appeals go to the platform steward; no export of resident data for party canvassing.

Office staff should be able to complete the top three daily tasks in under 5 minutes each. Do not make them learn the resident UI to do their job.

### 7.13 Platform admin (steward)

- Tenant onboarding and neutrality audit.
- Adopter list, party/level distribution, public charter.
- Cross-tenant moderation appeals and right-of-reply disputes.
- Funding disclosure and service-fee records.
- Data export/deletion requests and audit.
- Platform-level analytics and incident response.

---

## 8. Issue lifecycle, thresholds, and escalation

### 8.1 Resident-facing states

| Resident label | Internal state | Trigger | What the resident sees | Who acts | Target |
|---|---|---|---|---|---|
| **Collecting support** | `collecting` | Report published | "37 of 50 neighbours" + next step | Residents | — |
| **Townhall being planned** | `threshold_met` | 50 verified supporters | "A townhall is being planned. Date within 21 days." | Office | 21 days |
| **Townhall on [date]** | `townhall_scheduled` | Date/venue published | Date, venue, RSVP, agenda | Office | 7 days before |
| **Discussing solutions** | `deliberating` | Townhall held or async input open | Proposals and how to contribute | Residents + office | 14 days |
| **Solution agreed** | `resolution_agreed` | Resolution recorded | "What was agreed", owner, date | Office | 3 days after |
| **Sent to Parliament / next level** | `sent_to_next_level` | Resolution needs higher-level action or escalation | "The office must answer by [date]." | Higher-level office | 14 working days |
| **Verified response published** | `answered` | Response published | Verified response + next update | Office | — |
| **Resolved** | `resolved` | Office marks done and resident feedback closes | "Done. Here is what changed." | Office | — |
| **Not resolved — escalated** | `escalated` | 30 days no resolution, 250 supporters, or resident appeal | "This has moved to [next level]. Due [date]." | Higher-level office | 14 working days |

Labels for the top level come from tenant config. For a DUN-only tenant, replace "Parliament" with "Office"; for a council tenant, "Council".

### 8.2 Recommended thresholds (per tenant, configurable)

| Gate | Recommended start | Rationale |
|---|---|---|
| Community → DUN townhall | **50 verified supporters in the area** | Achievable in a few weeks; high enough to show real concern; low enough for a first pilot |
| DUN → Parliament / next level (support route) | **250 verified supporters** | Signals area-wide concern; optional if the townhall already agrees to escalate |
| DUN → Parliament / next level (inaction route) | **30 days after an agreed solution without action** | Time to act, not indefinite waiting |
| Office response deadline | **14 working days** after the top level | Public, measurable, realistic |
| Resident appeal after closure | **7 days for review** | Prevents silent closure |
| Townhall scheduling | **21 days** after threshold | Enough time to book a venue and publish an agenda |

Start at 50/250. Review after the P195 pilot with real data. Do not promise a threshold the office cannot operationally service. Publish the numbers on **About** and on every issue.

### 8.3 Escalation rules

An issue escalates when any one of these is true:

1. The townhall agrees the solution needs higher-level action.
2. 30 days pass after an agreed solution with no recorded action.
3. Support reaches 250 in the area.
4. A resident asks for another look after closure, and the appeal is accepted.

The ladder is automatic from the resident's point of view. The office records the reason and the deadline. Every escalation is visible on the issue timeline. Nothing moves up silently.

### 8.4 Edge cases

- **Duplicate reports:** suggest existing issues after step 1 ("3 people already reported a drain here. Support theirs instead?"). Never silently merge; show the merge on the timeline.
- **Wrong area:** "Use my location" plus a confirmation; office can reclassify. Tell the resident: "We moved this to [area]. Your support still counts."
- **Same issue in two tenants:** link the issues; do not double-count support; show the cross-area link.
- **Already fixed:** office closes with "Done" and a photo/date; residents can still see the record.
- **Unsafe or urgent:** if category is Safety, show a red urgent banner with emergency numbers before submitting. Do not imply the platform is an emergency service.
- **Personal or sensitive content:** moderation notice and a private channel; do not publish names, ICs, or addresses.
- **Election period:** freeze new townhall activations and official responses during the campaign period; publish the rule. The platform must not become a campaign tool.
- **Office non-response:** public overdue badge; escalate to the office manager and the platform steward; publish the miss in the service dashboard.
- **Tenant leaves:** read-only archive; resident export/deletion; no removal of public civic records without a published retention rule.

---

## 9. Content and language

### 9.1 Writing rules

- One idea per sentence. Aim for 8–12 words.
- Active voice, second person: "You can..." / "We will..." / "The office will..."
- One idea per screen. No paragraph longer than 3 short lines.
- Numerals plus words for thresholds: "50 neighbours", not "50/180 demo residents".
- No acronyms without a plain explanation: DUN, ADUN, MP, P195.
- No insider words: agenda, mandate, resolution (explain once), constituency (use "your area"), synthetic (use "sample" or move to About).
- No blame, no party language, no urgency tricks.
- Errors say what went wrong and what to do next: "We could not send your photo. Check your internet and try again."
- Every screen has a visible way back and a human help option.
- All strings are tenant-configurable, but the three facts and four verbs stay consistent.

### 9.2 Term glossary (resident-facing)

| Internal term | Say instead |
|---|---|
| Tenant / constituency | Your area, [area name] |
| DUN | [Area name] state area |
| ADUN | Your state assemblyperson (ADUN) |
| MP | Your Member of Parliament (MP) |
| Townhall | Community meeting (townhall) |
| Resolution | The agreed solution |
| Escalation | Moving to the next level |
| Support / upvote | Support / neighbours |
| Mandate | Promise / follow-up |
| Synthetic | Sample (in showcase), or remove from primary path |

### 9.3 Critical microcopy

| Moment | English | Bahasa Melayu | 中文 |
|---|---|---|---|
| Home question | What do you want to do? | Apa yang anda mahu lakukan? | 您想做什么？ |
| Primary action | Report a problem | Laporkan masalah | 反映问题 |
| Secondary action | Support an issue | Sokong isu | 支持议题 |
| Report step 1 | What is the problem? | Apa masalahnya? | 是什么问题？ |
| Report step 2 | Where is it? | Di mana? | 在哪里？ |
| Report step 3 | Tell us or show us | Beritahu atau tunjukkan | 告诉我们或展示给我们 |
| Report step 4 | Check and send | Semak dan hantar | 检查并发送 |
| Send | Send report | Hantar laporan | 发送报告 |
| Threshold | 37 of 50 neighbours | 37 daripada 50 jiran | 50位邻居中的37位 |
| Next step | 13 more and we can call a townhall | Perlu 13 lagi untuk adakan mesyuarat komuniti | 还需13位即可召开社区对话会 |
| Townhall activated | Townhall activated | Mesyuarat komuniti diaktifkan | 社区对话会已启动 |
| RSVP | I will come | Saya akan hadir | 我会出席 |
| Cannot attend | I can't come — send my view | Tidak dapat hadir — hantar pandangan | 无法出席 — 提交意见 |
| Agreed solution | What was agreed | Apa yang dipersetujui | 达成的共识 |
| Office response | Verified response from [Office] | Jawapan disahkan daripada [Pejabat] | [办公室]的核实回应 |
| Helpful | Was this helpful? | Adakah ini membantu? | 这有帮助吗？ |
| Call to action | Need help? Call us | Perlu bantuan? Hubungi kami | 需要帮助？请致电我们 |

Native speakers must review every string, especially Chinese (use Simplified by default; test Traditional if demand exists) and BM (avoid bureaucratic forms). Do not ship machine translation without review. Do not let tenants write their own versions of the three facts or the threshold copy; those are platform-controlled.

### 9.4 Notification scripts (WhatsApp/SMS)

- **Report received:** "Thank you. Your report 'Drain blocked, [area]' is now with your neighbours. We will message you when 10 people support it. Reply STOP to stop messages."
- **10 supporters:** "Good news. 10 neighbours support your report. 40 more and we can call a townhall."
- **Threshold met:** "50 neighbours support 'Drain blocked'. A townhall will be announced within 21 days. We will send the date and place."
- **Townhall reminder:** "Townhall tomorrow, 9:00 am at [venue]. Tap to see the map. Reply 1 to confirm you are coming."
- **Response published:** "[Office] has answered 'Drain blocked'. Tap to read what will happen and when."
- **Overdue:** "The office response is overdue. We have reminded [Office]. You can see the status on the issue page."

Every message: who it is from, which issue, one action, and an opt-out. No more than milestone messages; no daily digests by default. No campaign or get-out-the-vote content.

---

## 10. Visual and interaction system

### 10.1 Neutral design tokens

One palette for every tenant. No party colour customisation.

| Token | Value | Use |
|---|---|---|
| Ink | `#111827` | Body text, headings |
| Muted ink | `#4B5563` | Secondary text (7.5:1 on white) |
| Primary | `#0B4F6C` | Header, primary actions |
| Primary hover | `#083D54` | Pressed/hover |
| Support | `#0F766E` | Support/progress (with text) |
| Success | `#166534` | Done |
| Warning | `#92400E` | Overdue, attention |
| Danger | `#991B1B` | Urgent safety |
| Background | `#F7F7F5` | Page background |
| Surface | `#FFFFFF` | Cards |
| Border | `#D1D5DB` | Dividers |
| Focus | `#0B4F6C` | 3px focus ring |

- Never use green/red alone to convey status; pair with icon and words.
- Body text contrast ≥ 7:1; large text ≥ 4.5:1; UI components ≥ 3:1.
- Avoid gradients, glass effects, and low-contrast gray-on-gray.

**Typography:**
- Headings: **Lexend** (600/700), fallback system sans.
- Body: **Source Sans 3** (400/600), fallback system sans.
- Chinese: **Noto Sans SC** (400/700).
- Base 20px; metadata 18px minimum; headings 28–36px; hero 40px max.
- Line height 1.6 body, 1.2 headings. Max 60 characters per line.
- Text-size control: **A / A+ / A++** → 100% / 115% / 130%, persisted. Respect OS text scaling.

**Spacing and shape:**
- 8px scale: 8, 16, 24, 32, 48.
- Cards: 20px padding, 16px radius, 1px border, no heavy shadows.
- Primary buttons: 64px high, 16px radius, full width, 20px semibold.
- Secondary buttons: 56px high.
- Sticky action bars reserve safe-area inset + 88px above bottom nav.

### 10.2 Tenant branding limits

- **Allowed:** office name, area name, office address, office hours, official portrait on the office profile, neutral service-centre photo.
- **Not allowed:** party logo, party flag, party colour, campaign slogan, candidate poster, "vote for" language, donation link, merchandise.
- **Platform mark:** always present in the header/footer; the tenant is a space within the platform, not a separate party site.
- **Verification badge:** "Verified office" with the office name, not a party seal.

This is deliberately strict. The moment one tenant looks like a party campaign site, the platform's neutrality claim dies.

### 10.3 Components to build

| Component | Rules |
|---|---|
| `PlatformHeader` | Platform mark, tenant name, language, text size, help |
| `BottomNav` | 3 tabs, 72px, icon + 16px label, active state with bar + bold |
| `BigActionCard` | 120px min height, 40px icon, 24px title, 18px subtitle |
| `StatusBanner` | Icon + 20px headline + 18px sentence + optional action |
| `StepTracker` | Vertical on detail, compact 4-dot on cards |
| `IssueCard` | Photo, 22px title, area, progress bar, threshold sentence |
| `SupportBar` | Sticky, 64px button, safe-area aware |
| `TownhallCard` | Date in words, venue, RSVP state |
| `ResponseCard` | Verified badge, office name, status, summary, attachment, feedback |
| `RightOfReply` | Verified reply from another office/agency, visually distinct from the primary response |
| `EscalationLadder` | Configurable rungs, words + state, not codes |
| `LanguageSwitcher` | Text labels, 48px targets, no flags |
| `TextSizeControl` | A / A+ / A++, persisted, no layout break |
| `HelpBar` | Phone + WhatsApp + service centre |
| `PhoneOtp` | Large keypad, paste support, "Call me instead" |
| `VoiceRecorder` | Hold to record, timer, playback, re-record |
| `PhotoCapture` | Camera-first, preview, retake, compression |
| `EmptyState` | Plain explanation + one action |
| `OfflineBanner` | "No internet. Your draft is saved." + retry |

### 10.4 Interaction rules

- Every tap gets visible feedback within 100ms.
- Animations 150–200ms, opacity/transform only; respect `prefers-reduced-motion`.
- No hover-only actions, no swipe-only actions, no carousels, no auto-advance.
- No modal for primary navigation. Use full screens or bottom sheets with a close button.
- Disable the send button while submitting, with a spinner and "Sending…"; never double-submit.
- Confirm before discarding a draft; autosave instead.
- Keep the bottom nav visible on sub-screens; Back is always labelled.

### 10.5 Accessibility and performance budgets

- WCAG 2.2 AA minimum; AAA body contrast where possible.
- Works at 320px width and 200% text zoom with no horizontal scroll.
- Screen reader labels for every icon-only control; logical reading order.
- Keyboard focus visible; skip link; focus moves to main content on route change.
- No text baked into images; alt text for issue photos; captions for video.
- Android 8+, Chrome 90+; test on a low-end 3G device.
- Initial JS ≤ 250KB gzipped; LCP ≤ 2.5s on 3G; no layout shift from fonts/map.
- Map is lazy-loaded and optional; provide a non-map location path.
- Offline: draft report saved locally; clear retry.
- Language and text-size choices do not cause layout breakage.

### 10.6 What not to build in v1

- No standalone "People's Vote", no election-style counts.
- No party branding, party colour themes, or tenant campaign pages.
- No passwords, email requirement, IC upload, or bank details.
- No native app; PWA first.
- No infinite feed, gamification, badges, or streak mechanics.
- No free-for-all comment section before a townhall.
- No real-time chat or AI-generated official answers.
- No dark mode in v1; light high-contrast first, dark mode after testing.
- No heavy 3D map, animation, or decorative video on the home screen.
- No paid promotion or ranking of issues/tenants.

---

## 11. Trust, privacy, and governance

### 11.1 The steward–tenant split

This is the core governance decision, and it is now clearer than in the single-constituency plan:

- **Steward:** independent entity that owns the platform, brand, code, moderation standards, and adoption policy. Not a party. Publishes funding and accounts.
- **Tenant:** the adopting elected office. Operates its space, responds to residents, configures thresholds within platform limits, and employs moderators trained to the platform code.
- **Residents:** use the platform; their data belongs to them; they can export or delete it.

If the P195 office also acts as steward, that must be disclosed, and a cross-party advisory group or independent appeals body should be created before scaling. The preferred structure is a separate steward from day one.

### 11.2 Neutrality charter (public, one page)

1. Who runs the platform, who funds it, and how tenants pay.
2. Who may adopt: any elected office, same terms, no exclusivity.
3. No party logos, colours, slogans, or campaign content.
4. No paid ranking, no algorithmic boost, no voter targeting.
5. One resident, one support per issue; support is not a vote.
6. Verified office responses; right of reply for other offices/agencies.
7. Moderation rules and an appeal route independent of the office being criticised.
8. Election-period freeze on activations and responses.
9. Data minimisation, export, deletion, and retention.
10. Exit and read-only archive rules.

Publish it at `/neutrality` and link it from every tenant's About page.

### 11.3 Privacy and data minimisation

- Phone number for verification and notifications; never shown publicly.
- Display name optional; default "A neighbour in [area]".
- No IC, date of birth, full address, or bank details. Ever.
- Location at neighbourhood/landmark level; exact coordinates stored only for the office and not shown publicly.
- Photos: strip EXIF location before publishing; let residents blur faces/plates if needed.
- Consent at first verification, in plain language, with a "what we collect and why" link.
- Retention: define and publish; delete or anonymise closed issues after a set period.
- PDPA 2010 alignment; tenant staff access limited by role; audit log.
- No identity data sent to external AI providers. Human review for translation/moderation.
- No cross-tenant profiling, no sale, no party canvassing, no export for campaign purposes. Tenant admins see only their tenant's data.

### 11.4 Participation integrity

- One verified phone = one support per issue.
- Support counts only verified residents in the relevant area.
- Rate limits and duplicate detection; no public exact supporter list.
- Support is **not** a vote and must never be described as one. It is a signal to convene a townhall.
- Office staff cannot create support. Assisted submissions are labelled "Submitted with help from the service centre" and count once.
- Public counters show "verified supporters, updated [date]" not an unqualified total.
- Moderation queue for new issues and townhall contributions; plain-language rules; hide with reason and appeal to the steward.

### 11.5 Scam and safety messaging

On the phone/OTP screen, the About page, and every WhatsApp welcome:

> "We will never ask for your IC, bank details, or money. This is not an election. If someone asks you to pay, stop and call the office."

For Safety category, show emergency numbers before submission. Never imply the platform is an emergency service.

### 11.6 Election-period rule

- During the campaign period, freeze new townhall activations and official responses.
- Keep service information and previously published records available.
- Do not publish candidate profiles, slogans, endorsements, or get-out-the-vote messages.
- Publish the freeze dates and the rule in advance.
- Tenants that violate the rule are suspended from the platform.

---

## 12. Channels and rollout

### 12.1 Channels, in order of expected reach

1. **WhatsApp** — welcome, intake, notifications, help. For many residents this is the real front door. A verified business number with a simple menu: "1 Report, 2 Support, 3 Check status, 4 Help". Keep the web app as the canonical record.
2. **Web PWA** — full experience, installable, offline draft. Primary build.
3. **Assisted service centre** — staff/volunteer submits with consent, marks "assisted". Kiosk mode with large text and a reset between residents.
4. **Phone hotline** — for residents who cannot or will not use a screen. Staff can create a report from the call.
5. **Printed QR poster/flyer** — at coffee shops, markets, clinics, community halls, service centre. Three-step graphic and the three facts. Tenant-neutral platform mark, office name in text.
6. **Community champions** — 10–20 per area, trained to help neighbours; not paid per submission.

### 12.2 P195 pilot cold start

Do not fake support. Seed with real, consented casework and office walk-ins, clearly labelled if assisted. Start with one DUN in the P195 tenant to prove the loop, then the rest of the tenant.

Pilot targets for the first 6 weeks:
- 100 verified residents;
- 10 published issues;
- 1 issue reaches 50 supporters;
- 1 townhall held;
- 1 verified office response published within 14 working days;
- 80% of tested residents can complete the three core tasks unaided;
- 80% of tested residents correctly say the platform is independent and not an election.

### 12.3 Adoption rollout

1. **P195 pilot** — one tenant, one office team, one townhall venue. Publish the neutrality charter on day one.
2. **Second adopter from a different party** — priority. Same codebase, new tenant config; no bespoke build.
3. **Additional offices in the same region** — DUN and MP tenants, shared escalation where configured.
4. **Other states / levels** — council, agency, or community-organisation tenants only after the neutrality audit and support model are proven.
5. **Language expansion** — Iban and other languages only after demand is confirmed and translations are reviewed.

### 12.4 Adoption operations

- A public `/adopt` page and a 20-minute demo.
- A standard data-processing agreement and service-level template.
- A neutrality audit before go-live (see 2.6).
- A 2-hour staff training and a 1-hour moderator training.
- A launch checklist: boundary data, languages, thresholds, venues, phone/WhatsApp, moderation rota, response templates, escalation contacts.
- Quarterly public report: adopters, response times, resolution rates, appeals, funding.

---

## 13. Measurement and research

### 13.1 Metrics

**North star:** the share of published issues that reach a public verified response, and the share marked resolved.

| Stage | Metric | Target |
|---|---|---|
| Understand | % of new residents who can explain the three facts after onboarding | ≥ 90% |
| Understand | % who correctly say "independent, not an election" | ≥ 80% |
| Report | Report completion rate | ≥ 70% of starts |
| Report | Median time to submit | ≤ 3 minutes |
| Support | Support conversion on an issue detail view | ≥ 25% |
| Threshold | Median days to 50 supporters (pilot) | ≤ 21 days |
| Townhall | Threshold → townhall held | ≥ 80% within 21 days |
| Townhall | RSVP → attendance | ≥ 50% |
| Response | Top-level issues answered within 14 working days | ≥ 90% |
| Response | Issues marked resolved | Track, no vanity target |
| Access | Assisted vs self-serve ratio | Track; investigate high assisted share |
| Neutrality | Adopting offices / parties represented | Grow cross-party over time |
| Neutrality | Moderation appeals upheld/overturned | Publish |
| Quality | Task success unaided in usability tests | ≥ 80% |
| Quality | Critical accessibility issues | 0 at launch |

### 13.2 Usability test plan

- **12 participants:** 4 BM-first, 4 Chinese-first, 4 English-first; 6 aged 65+, 6 aged 55–64; include 2 feature-phone/assisted users.
- **Recruit** at local markets, community halls, and the service centre. Avoid only digitally confident participants.
- **Format:** 45 minutes, think-aloud, moderator in the participant's language, consent and recording permission.
- **Tasks:**
  1. Report a blocked drain with a photo.
  2. Support an issue and explain what happens next.
  3. Find the next townhall and its venue.
  4. Find the office response and say what will happen.
  5. Say who runs the platform and whether it is an election.
- **Comprehension probes:** "What happens when 50 people support?" "Who answers?" "What does DUN mean?" (We want them not to need to know.)
- **Accessibility probes:** 200% text, screen reader with 2 participants, one-handed use.
- **Success criteria:** 80% task completion unaided; 90% correct threshold explanation; 80% correct independence statement; no critical errors; average report time under 3 minutes.
- **Rounds:** paper/clickable prototype first, then build, then one post-launch round. Test the office console with 3 staff separately.

---

## 14. Delivery plan

No dates are committed here; sequence and exit criteria matter more than calendar guesses.

| Phase | Scope | Exit criteria |
|---|---|---|
| **0. Decisions + content** | Steward/tenant model, adoption policy, neutrality charter, thresholds, route map, copy deck in 3 languages, low-fi prototype | Sign-off on the three facts, four verbs, thresholds, neutrality rules, and P195 pilot |
| **1. Prototype + test** | Clickable mobile prototype, paper test, 12-participant study, design tokens | 80% task success; copy understood; independence understood; critical issues fixed |
| **2. Platform foundation** | Tenant model, neutral shell, onboarding, phone OTP, tenant config, platform home, `/adopt` | P195 runs from configuration with N.09, N.10, and N.11; no hardcoded tenant strings |
| **3. Resident core** | Home, report wizard, issues list/detail, support, My reports, notifications | Report and support work end-to-end on a low-end phone; 200% zoom passes |
| **4. Townhall + response** | Activation, schedule, RSVP, async input, proposals, minutes, resolution, verified response, right of reply, escalation | One real pilot issue completes the full journey |
| **5. Office + trust** | Office queue, response composer, moderation, appeals, analytics, About/neutrality, overdue dashboard | Staff can run a townhall and publish a response without engineering help; neutrality audit passes |
| **6. Assisted + WhatsApp** | Kiosk mode, hotline scripts, WhatsApp intake/notifications, print pack | Assisted and WhatsApp paths create the same canonical record |
| **7. Pilot + iterate** | P195 6-week pilot, measure, fix, then second tenant from another party | Pilot targets met; accessibility audit clean; second adopter signed; go/no-go for wider rollout |

### 14.1 Backlog epics

1. **E1 Platform shell** — neutral brand, tenant resolver, header, 3-tab nav, language, text size.
2. **E2 Tenant config** — areas, ladder levels, thresholds, deadlines, languages, venues, office profile.
3. **E3 Onboarding** — 3 facts, area confirmation, video, skip/resume.
4. **E4 Report wizard** — category, location, photo/voice/text, review, OTP, success, draft.
5. **E5 Issues** — list, filters, detail, tracker, support, share, one-per-person.
6. **E6 Notifications** — WhatsApp/SMS milestones, opt-in/out, status links.
7. **E7 Townhall** — activation, schedule, RSVP, async input, proposals, minutes, resolution.
8. **E8 Response** — composer, statuses, attachments, deadline, overdue, feedback, appeal, right of reply.
9. **E9 Escalation** — configurable ladder, triggers, audit trail, office controls.
10. **E10 Office console** — queue, roles, moderation, analytics, export.
11. **E11 Trust** — About, neutrality charter, privacy, sources, scam safety, deletion.
12. **E12 Adoption** — `/adopt`, demo tenant, onboarding wizard, neutrality audit, training pack.
13. **E13 Assisted/WhatsApp** — kiosk, hotline, bot intake, printed pack.
14. **E14 Quality** — accessibility, performance, analytics events, error/empty/offline states.

### 14.2 Current file mapping

| Current file | Action |
|---|---|
| `src/app/page.tsx` | Replace with platform home |
| `src/components/site-header.tsx` | Replace with `PlatformHeader` + `BottomNav` |
| `src/components/agenda-demo.tsx` | Split into report wizard, issues list, photo/location components; keep boundary data generic |
| `src/components/townhall-demo.tsx` | Rebuild as townhall list/detail with RSVP, proposals, minutes |
| `src/components/vote-demo.tsx` | Retire; fold proposals into townhall detail |
| `src/app/mandates/page.tsx` | Replace with issue tracker + verified responses |
| `src/app/transparency/page.tsx` | Rebuild as plain-language About/neutrality |
| `src/app/auth/sign-in/page.tsx` | Replace resident path with phone OTP; keep separate office sign-in |
| `src/data/bandar-kuching-*.json` | Move behind tenant boundary config; lazy-load in report step 2 |
| `prisma/schema.prisma` | Add tenant-scoped domain models after UX sign-off; no real identity in showcase |
| `README.md` / `CONTRIBUTING.md` | Update to the neutral multi-tenant model; do not silently drop safeguards |

### 14.3 Domain implications (for the next technical plan)

The UX requires, at minimum:

- `Tenant` (slug, name, level, area, languages, status)
- `TenantConfig` (ladder levels, thresholds, deadlines, venues, office hours)
- `Office` and `OfficeUser` (verified office, roles, permissions)
- `Resident` (verified phone, locale, area, notification preference)
- `Issue` (tenant, category, description, photo, location, level, status, threshold, counts)
- `Support` (resident, issue, timestamp; unique per resident/issue)
- `Townhall` (issue, date, venue, agenda, attendance, minutes)
- `Proposal` and `Resolution` (townhall, text, agreed date, owner)
- `OfficeResponse` (issue, office, status, summary, agency, due date, attachment, published date)
- `RightOfReply` (response, office/agency, text, published date)
- `Escalation` (issue, from, to, reason, timestamp)
- `Notification` (resident, channel, template, sent date)
- `ModerationAction` and `Appeal` (actor, target, reason, outcome)
- `AuditLog` (actor, action, target, timestamp)

Every row that belongs to a tenant carries a `tenant_id`. Cross-tenant reads are denied by default. Identity data stays separate from support records. No IC or ballot data.

---

## 15. Decisions needed

| # | Decision | Recommendation | Why it blocks |
|---|---|---|---|
| 1 | Who is the platform steward? | Separate independent entity from the P195 office; if not possible at launch, use the published incubation path in 2.8 with an independent appeals panel | Neutrality claim and second-adopter trust |
| 2 | Tenant name and public framing for P195 | "P195 Bandar Kuching Constituency Office", no DAP logo/colour; official portrait only on the profile | Every screen and all press |
| 3 | Thresholds: 50 / 250 / 30 days / 14 working days? | Start at 50 and 250; review after pilot | Cannot write the core UI or notifications without numbers |
| 4 | Is "People's Vote" retired in v1? | Yes; use proposals and an agreed solution | Avoids election-style confusion and legal risk |
| 5 | Languages at launch: BM, English, Chinese? Add Iban? | Launch BM/EN/中文; add Iban after demand and review | Affects every string and test |
| 6 | WhatsApp provider, number, and who answers? | Official business number + staffed hotline; SMS fallback | Notifications and assisted help depend on it |
| 7 | Townhall cadence, venues, chair, and online input | One venue per DUN, monthly cadence, office chair, async voice/text | Townhall screen and SLAs depend on it |
| 8 | Moderation owner and appeal route | Office moderator + platform steward appeals | Discussion cannot launch without it |
| 9 | Funding model | Office subscription or disclosed grant; no party funding; publish accounts | Neutrality and sustainability |
| 10 | Data retention and deletion period | Publish a short period, e.g. 24 months after closure; delete on request | PDPA and trust |
| 11 | Election-period freeze rules | Freeze activations/responses during campaign; publish | Prevents misuse |
| 12 | Second-adopter target | Approach at least one non-DAP office before public scale-up | Proves neutrality in practice |
| 13 | Pilot area inside P195 | One DUN first, then the full tenant | Focuses the first 6 weeks |
| 14 | Does the MP office also operate DUN townhalls if DUN offices do not adopt? | Yes for the pilot, recorded publicly in tenant config | Defines the ladder for P195 |
| 15 | Is "Digital Constituency" the right neutral name if DUN/council tenants join? | Test with residents; consider a generic alternative such as "Suara Kawasan" | A name that reads as MP-only undermines multi-office adoption |

---

## Appendix A — One-page poster copy

**Header:** Your area. Your issue. Your elected office answers.

1. **Report a problem.** Take a photo. 2 minutes.
2. **50 neighbours support it.** We call a townhall. Everyone can discuss and agree a solution.
3. **Your elected office answers in public.** See the answer and what happens next.

**Scan to report** [QR code]

**Need help?** Call [office phone] or come to the service centre.
We never ask for your IC, bank details, or money.

*Independent platform. Operated with [Office]. Not an election.*
*BM and 中文 versions mirror this layout. No party logos. No candidate campaign imagery.*

---

## Appendix B — What "good" looks like

A 70-year-old in the pilot area, using a cracked Android phone in bright sunlight, can:

1. Open the link from a WhatsApp message.
2. Read the screen without zooming, in her language.
3. Tap one big button, take a photo, confirm her area, and send.
4. Get a WhatsApp message when neighbours support her.
5. See the townhall date and tap "I will come".
6. Read the elected office's verified response in plain words and know what happens next.
7. Call a human at any point without feeling stupid.
8. Say, correctly, that the platform is independent of any party and is not an election.

If any of those eight steps fails, the UX is not done.

---

## Appendix C — Neutrality launch checklist

- [ ] Tenant name uses area, not party.
- [ ] No party logo, flag, colour, slogan, or campaign portrait anywhere in the product chrome.
- [ ] Independence statement on tenant home, About, and first-run.
- [ ] Adoption policy published; same terms for every office.
- [ ] Adopter list published, including party/level where applicable.
- [ ] Verified response label and office name on every response.
- [ ] Right of reply enabled for other offices/agencies.
- [ ] Moderation appeals go to the steward, not only the office.
- [ ] Funding disclosure published.
- [ ] Election-period freeze rule accepted and scheduled.
- [ ] Data export and deletion flows tested.
- [ ] Cross-tenant isolation tested.
- [ ] Second-adopter outreach plan approved.
- [ ] No paid ranking, promotion, or voter targeting.

---

## Appendix D — Tenant configuration example

The build must be driven by configuration, not P195-specific strings or components. A simplified tenant profile:

```yaml
tenant:
  slug: p195
  public_name: "P195 Bandar Kuching Constituency Office"
  level: parliament
  steward: "Digital Constituency (independent)"
  languages: [ms, en, zh]
  # P195 pilot values. A second tenant replaces these; no component changes.
  areas:
    - { id: n09, name: "N.09 Padungan", level: dun }
    - { id: n10, name: "N.10 Pending", level: dun }
    - { id: n11, name: "N.11 Batu Lintang", level: dun }

ladder:
  - level: community
    label: "Your neighbourhood"
    threshold: 0
    townhall: false
  - level: dun
    label: "[DUN] state area"
    threshold: 50
    townhall: true
    schedule_within_days: 21
  - level: parliament
    label: "P195 Bandar Kuching"
    threshold: 250
    escalate_after_days: 30
    response_within_working_days: 14

branding:
  party_logo: false
  party_colour: false
  tenant_colour: null
  official_portrait: "profile-only"

moderation:
  appeals: platform_steward
  election_freeze: true

funding:
  model: "disclosed office subscription or grant"
  public_disclosure: true

notifications:
  primary: whatsapp
  fallback: sms
  email_required: false
```

A second tenant should be able to change `slug`, `public_name`, `areas`, thresholds, languages, venues, and office contacts **without a code change**. If any of those require editing a component, the multi-tenant model is not done.
