# Resident UX — Next Iteration Plan

**Status:** Proposal for review
**Scope:** P195 Bandar Kuching resident experience — N.09 Padungan, N.10 Pending, N.11 Batu Lintang
**Focus:** Older residents (55–80), low digital confidence, BM/中文/English
**Builds on:** `docs/ux/rework-plan.md`, `docs/research/usability-test-plan.md`

---

## 1. Why this iteration

The platform now has more capability than the resident needs to see:

report, issue, support, townhall, RSVP, view, proposal, agreed solution, verified response, right of reply, appeal, flag, comment, moderation, notification, steward.

The engineering is ahead of the mental model. This iteration reduces what a resident must hold in their head while keeping the civic loop intact.

The resident should still experience **four verbs**:

> **Report → Support → Discuss → Answer**

Everything else is supporting detail.

---

## 2. Goals

1. Make the first visit finishable in under 2 minutes.
2. Make the returning home answer “what needs me today?” without becoming a dashboard.
3. Reduce OTP abandonment.
4. Make a townhall feel like a practical invitation, not a status badge.
5. Remove the “Report a problem” / “Report this issue” wording collision.
6. Reduce comment reading and moderation load.
7. Keep the accessibility baseline: 20px body, 56px targets, 7:1 contrast, 200% zoom.

## 3. Non-goals

- Redesigning the office console.
- Redesigning the steward console.
- Adding threaded comments, likes, or public profiles.
- Adding voice comments.
- Building the WhatsApp bot in this iteration (plan it, do not build it yet).
- Changing the underlying thresholds or escalation logic.

---

## 4. Design principles for this iteration

1. **One screen, one decision.** Especially in first-run and OTP.
2. **Do not replace the primary actions.** Adaptive content supports the two actions; it does not hide them.
3. **Plain words before civic words.** “Something wrong with this issue?” before “flag”.
4. **A human is always one tap away.** Call, WhatsApp, service centre.
5. **Show the next step, not the system.** “13 more neighbours and a townhall is called.”
6. **Do not make a person verify their identity to read.**
7. **Do not punish slowness.** No timers, no auto-advance, no disappearing content.
8. **Test with people who use WhatsApp, not portals.**

---

## 5. Key decisions

| # | Decision | Recommendation | Why |
|---|---|---|---|
| 1 | Home adaptation | Keep the two actions first. Add a **“For you”** section with at most 2 cards below them. First-time expands “How it works”; returning collapses it. | Consistent action placement; adaptation without a second home design |
| 2 | First-run | 4 short steps: language → area → text size → three facts + who runs this | Sets language/accessibility before content |
| 3 | Flag wording | **“Something wrong with this issue?”** in an overflow menu, not “Report” | Avoid collision with “Report a problem” |
| 4 | OTP | Full-screen verification, “Call me instead”, “Remember this phone”, one verification for all actions | Biggest expected drop-off |
| 5 | Townhall | Ticket-style card with map, reminder, call, accessibility, RSVP | Attendance is the physical payoff |
| 6 | Comments | **“What neighbours are saying”**; max 3 + “Read all”; no nesting; close after answer | Reading/moderation load |
| 7 | Response label | **“Answer from P195 office”** with a verified badge; “Another office also replied” for right of reply | Clearer than “verified response” for low-literacy users |
| 8 | My reports | Vertical sections: **Updates** first, then **My issues**; updates limited to 5 | Avoid tab complexity |
| 9 | Trust | “Who runs this?” in first-run and Help; footer stays short | Neutrality must be visible, not buried |
| 10 | WhatsApp | Plan a WhatsApp-first intake for Phase 3; do not build in this iteration | Channel reality for the audience |

---

## 6. Information architecture

### Resident navigation stays

```
Home          My reports          Help
```

No fourth tab. Townhall, comments, and answers remain inside the issue.

### Route map

| Route | Change |
|---|---|
| `/p195` | Adaptive home; first-time explainer |
| `/p195/report` | Same 4 steps; OTP copy and call option |
| `/p195/issues` | Same list; rename status copy where needed |
| `/p195/issues/[id]` | Reordered: status → tracker → townhall → comments → solution → answer → flag |
| `/p195/my` | Updates first, limited to 5; issues below |
| `/p195/help` | Add assisted mode, who runs this, call/WhatsApp |
| `/p195/about` | Plain-language neutrality and service standards |

No new top-level route is required.

---

## 7. Screen specifications

### 7.1 First-run: language

```
┌──────────────────────────────────┐
│ 1 of 4                           │
│ Please choose your language      │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Bahasa Melayu                │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ English                      │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ 中文                          │ │
│ └──────────────────────────────┘ │
└──────────────────────────────────┘
```

- Three full-width buttons, 64px.
- No flags.
- Remember choice locally.
- No skip on language.

### 7.2 First-run: area

```
┌──────────────────────────────────┐
│ 2 of 4                           │
│ Where do you live?               │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ N.09 Padungan                │ │
│ │ Pending · Carpenter St …     │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ N.10 Pending                 │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ N.11 Batu Lintang            │ │
│ └──────────────────────────────┘ │
│                                  │
│ [ Use my current location ]      │
│ [ I'm not sure ]                 │
└──────────────────────────────────┘
```

- `Use my location` is secondary.
- `I'm not sure` opens a landmark list or “Call us”.
- Confirm with: “You are in N.11 Batu Lintang, P195 Bandar Kuching. Change.”
- No skip on area.

### 7.3 First-run: text size

```
┌──────────────────────────────────┐
│ 3 of 4                           │
│ How big should the text be?      │
│                                  │
│ ┌──────────────────────────────┐ │
│ │ Normal                       │ │
│ │ This is how the text looks.  │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ Big                          │ │
│ │ This is how the text looks.  │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ Biggest                      │ │
│ │ This is how the text looks.  │ │
│ └──────────────────────────────┘ │
└──────────────────────────────────┘
```

- Show sample text at each size, not just “A / A+ / A++”.
- Keep the header size control after setup.
- Default to **Big** for the first visit; users can reduce it.

### 7.4 First-run: three facts + who runs this

```
┌──────────────────────────────────┐
│ 4 of 4                           │
│ How it works                     │
│                                  │
│ 1. Tell us what is wrong.        │
│    A photo is enough.            │
│                                  │
│ 2. 50 neighbours support it.     │
│    We call a townhall.           │
│                                  │
│ 3. The office answers in public. │
│                                  │
│ ─────────────────────────────    │
│ This is not an election.         │
│ No party runs this platform.     │
│ The P195 office operates this    │
│ space.                           │
│                                  │
│ [ Start ]                        │
│ [ How we protect your data ]     │
└──────────────────────────────────┘
```

- No skip. The screen is short.
- The neutrality statement must be honest: “independent platform, currently incubated by the P195 office” where applicable.

### 7.5 Home: first visit

```
┌──────────────────────────────────┐
│ P195 Bandar Kuching   EN 中文  A+│
├──────────────────────────────────┤
│ Hello                            │
│ What do you want to do?          │
│                                  │
│ [ REPORT A PROBLEM ]             │
│   Take a photo. About 2 minutes. │
│                                  │
│ [ SUPPORT AN ISSUE ]             │
│   7 issues need neighbours       │
│                                  │
│ HOW IT WORKS                     │
│ 1 Report  2 Support              │
│ 3 Discuss 4 Answer               │
│                                  │
│ WHO RUNS THIS?                   │
│ Independent. Not an election.    │
│ [ Read more ]                    │
│                                  │
│ Need help? Call the office       │
└──────────────────────────────────┘
```

### 7.6 Home: returning

```
┌──────────────────────────────────┐
│ P195 Bandar Kuching   EN 中文  A+│
├──────────────────────────────────┤
│ Hello                            │
│ What do you want to do?          │
│                                  │
│ [ REPORT A PROBLEM ]             │
│ [ SUPPORT AN ISSUE ]             │
│                                  │
│ FOR YOU                          │
│ ┌──────────────────────────────┐ │
│ │ 1 more neighbour needed      │ │
│ │ Street light · N.10          │ │
│ │ [ Support ]                  │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ Townhall Saturday            │ │
│ │ 9 am · Dewan Pending         │ │
│ │ [ See details ]              │ │
│ └──────────────────────────────┘ │
│                                  │
│ How it works →                   │
│                                  │
│ ANSWERS FROM THE OFFICE          │
│ …                                │
└──────────────────────────────────┘
```

Rules:

- At most 2 “For you” cards.
- Priority order:
  1. Townhall happening in the next 7 days.
  2. Issue the resident supported that is 1–5 supports from threshold.
  3. Unread office answer/update.
  4. Nothing → hide the section.
- The two actions never move below “For you”.
- No auto-rotating cards.

### 7.7 Report flow

The 4-step structure stays. Changes:

1. **Step 1** — category cards unchanged.
2. **Step 2** — if location fails, say: “We could not get your location. Choose your area.” Keep area required.
3. **Step 3** — put photo first. Copy:
   - “Take a photo”
   - “You can use a photo instead of typing.”
   - Voice and text remain optional.
4. **Step 4** — OTP explanation:
   - “We send a code to your phone. This stops one person supporting many times. We never show your number.”
   - `Call me instead` is an equal secondary button.
5. **Success** — “Your report is with your neighbours. We will message you when 10 people support it.” Then the 4-step tracker.

### 7.8 Issue detail order

Current page is long. Reorder to answer the resident’s question in sequence:

1. Title + area
2. Status banner (one sentence + progress)
3. Photo
4. Tracker
5. “What is the problem?”
6. “What happens next?”
7. **Townhall ticket** (if scheduled)
8. **What neighbours are saying** (comments)
9. **What was agreed** (resolution)
10. **Answer from the office** (verified response)
11. **Another office also replied** (right of reply)
12. **Something wrong with this issue?** (moderation, collapsed)
13. Sticky support button (collecting only)

Rationale: the resident sees the current state, the next step, then the discussion/outcome.

### 7.9 Townhall ticket

```
┌──────────────────────────────────┐
│ TOWNHALL                         │
│ SAT                              │
│ 24 JAN                           │
│ 9:00 am – 11:00 am               │
│                                  │
│ Drain flooding in Pending        │
│ Dewan Masyarakat Pending         │
│ [ Open map ]                     │
│                                  │
│ 12 neighbours are coming         │
│                                  │
│ [ I WILL COME ]                  │
│ [ I can't come — send my view ]  │
│                                  │
│ [ Remind me on WhatsApp ]        │
│ [ Call the office ]              │
│                                  │
│ Ground floor. Parking available. │
│ Seats provided.                  │
└──────────────────────────────────┘
```

After RSVP:

> “You are coming. We will remind you the day before. If you need help getting there, call the office.”

After view submission:

> “Your view is saved. It will be read at the townhall.”

### 7.10 Comments: “What neighbours are saying”

```
┌──────────────────────────────────┐
│ WHAT NEIGHBOURS ARE SAYING       │
│                                  │
│ “The light is working now.”      │
│ A neighbour · 12 Dec             │
│                                  │
│ “Please check the timer too.”    │
│ A neighbour · 11 Dec             │
│                                  │
│ [ Read all 8 comments ]          │
│                                  │
│ [ Add your comment ]             │
└──────────────────────────────────┘
```

Rules:

- Max 3 comments visible.
- No nested replies.
- No likes.
- “Something wrong with this comment?” inside a small menu.
- Comments open when a townhall is scheduled.
- Comments become read-only after the office answer.
- Empty state: “No comments yet. You can add the first.”
- No voice comments in v1.

### 7.11 My reports

```
┌──────────────────────────────────┐
│ My reports                       │
│                                  │
│ UPDATES                   2 new  │
│ ┌──────────────────────────────┐ │
│ │ Your report was received     │ │
│ │ Drain blocked · N.09         │ │
│ │ [ Mark read ]                │ │
│ └──────────────────────────────┘ │
│ …                                │
│ [ Show all updates ]             │
│                                  │
│ MY ISSUES                        │
│ [issue cards]                    │
└──────────────────────────────────┘
```

- Updates first, max 5.
- “New” text + dot, not colour alone.
- My issues below.
- Language, text size, phone, notifications, delete data at the bottom.

### 7.12 Help and assisted mode

```
┌──────────────────────────────────┐
│ Help                             │
│                                  │
│ [ CALL THE OFFICE ]              │
│ [ WHATSAPP US ]                  │
│ [ COME TO THE SERVICE CENTRE ]   │
│                                  │
│ SOMEONE CAN HELP ME              │
│ A staff member can help you      │
│ submit a report with your        │
│ permission.                      │
│                                  │
│ HOW IT WORKS                     │
│ WHO RUNS THIS?                   │
│ SCAM SAFETY                      │
└──────────────────────────────────┘
```

- Call/WhatsApp are primary.
- Assisted mode explanation is not buried.
- “Who runs this” repeats the neutrality statement.
- Scam safety always visible.

---

## 8. OTP and verification flow

### 8.1 Trigger

Verification is required for:
- support
- RSVP
- send a view
- comment

Browsing and reading never require verification.

### 8.2 Screen

```
┌──────────────────────────────────┐
│ Verify your phone                │
│                                  │
│ We use your phone to stop one    │
│ person supporting many times.    │
│ We never show your number.       │
│                                  │
│ Your phone number                │
│ [ 012-345 6789             ]     │
│                                  │
│ [ SEND CODE ]                    │
│ [ CALL ME INSTEAD ]              │
│                                  │
│ I don't have a phone →           │
└──────────────────────────────────┘
```

After sending:

```
┌──────────────────────────────────┐
│ Enter the 6-digit code           │
│ We sent it to 012-345 6789       │
│                                  │
│ [ 000000 ]                       │
│                                  │
│ [ VERIFY ]                       │
│ [ Send again ]                   │
│ [ Call me instead ]              │
│                                  │
│ Wrong number? Change             │
└──────────────────────────────────┘
```

After success:

> “You are verified. You can now support, RSVP, and comment.”

### 8.3 Rules

- One verification unlocks all resident actions for 30 days.
- “Remember this phone” is on by default.
- “Call me instead” is equal to the primary CTA, not a link.
- “I don't have a phone” opens Help with call/WhatsApp/service centre.
- No code expiry countdown; just “Send again”.
- Error: “That code did not work. Try again or call us on [number].”
- Assisted staff can verify with consent and mark the submission as assisted.

---

## 9. Trust and language changes

| Current | Proposed | Note |
|---|---|---|
| Report this issue | **Something wrong with this issue?** | Avoid collision with Report a problem |
| Discussion | **What neighbours are saying** | Plain language |
| Verified response | **Answer from P195 office** + verified badge | Clearer for low literacy |
| Right of reply | **Another office also replied** | Explain the concept, not the legal term |
| Appeal | **Ask for another look** | Keep |
| Election freeze | **Townhall paused until after the election** | Plain explanation |
| Steward | **Independent reviewer** | Only on About/Help, not resident task path |
| Flag | **Send for review** | Action, not a civic report |

### Neutrality statement

Short version, first-run and footer:

> **This is not an election. No party runs this platform.**
> The P195 office operates this space.

Long version in Help/About:

> Digital Constituency is an independent platform. This space is currently operated with the P195 Bandar Kuching Constituency Office. It is not a government system and not an election. Participation does not mean support for any party.

---

## 10. States and edge cases

| State | Resident-facing copy | Action |
|---|---|---|
| No internet | “No internet. Your draft is saved. Try again.” | Retry |
| OTP failed | “That code did not work. Try again or call us.” | Retry/call |
| No phone | “You can get help at the service centre.” | Call/WhatsApp |
| Hidden issue | “This issue is not available.” | Back to issues |
| Frozen at threshold | “Townhall paused until after the election. Support still counts.” | No townhall |
| No comments | “No comments yet. You can add the first.” | Add |
| Comments closed | “Comments are closed. You can still ask for another look.” | Appeal |
| No updates | “No updates yet.” | Back home |
| No issues in area | “No issues in N.11 yet. Be the first.” | Report |
| Assisted submission | “Submitted with help from the service centre.” | Shown on issue |

---

## 11. Accessibility and interaction rules

Keep the current baseline:

- 20px body, 18px minimum metadata.
- 56px minimum targets; 64px primary.
- 7:1 body contrast; 4.5:1 large text.
- 1.6 line height; max 60 characters per line.
- Full-width buttons on mobile.
- No hover-only, no swipe-only, no carousel.
- Visible focus; labelled Back.
- 200% zoom; 320px width.
- Voice input for text fields where the OS supports it.
- Photo-first reporting.
- No timed screens.
- Reduced motion respected.

Add:

- Text size choice in first-run, defaulting to Big.
- Persistent “Call the office” in Help and townhall card.
- All new strings in the copy-review CSV.

---

## 12. Metrics

| Metric | Target |
|---|---|
| First-run completion | ≥ 85% |
| Time to first report | ≤ 3 minutes |
| OTP completion after send | ≥ 80% |
| OTP drop-off | < 20% |
| Support conversion from issue detail | ≥ 25% |
| Townhall RSVP completion | ≥ 60% of detail views |
| Comment read → add comment | Track |
| “Report a problem” vs “Something wrong” confusion | 0 critical |
| Correct threshold explanation | ≥ 90% |
| Correct independence statement | ≥ 80% |
| Assisted submissions | Track, no vanity target |

---

## 13. Research plan

Use the existing 12-resident plan, with these additions:

### Variants to test

1. **Home**
   - A: current home.
   - B: adaptive “For you” home.
   - Within-subject if time allows; otherwise 6/6 split.

2. **Copy comprehension card sort**
   - “Report a problem” vs “Something wrong with this issue?”
   - “Verified response” vs “Answer from P195 office”
   - “Discussion” vs “What neighbours are saying”
   - “Right of reply” vs “Another office also replied”

3. **OTP**
   - Current modal vs full-screen verification with “Call me instead”.
   - Measure completion, time, requests for help.

4. **Townhall**
   - Current status card vs ticket card.
   - Ask: “What would you do next? How would you get there?”

### Tasks

- First visit setup.
- Report a drain with a photo.
- Support an issue and explain the threshold.
- RSVP and find the venue.
- Read the answer and find the agreed solution.
- Add a comment.
- Ask for another look.
- Say who runs the platform and whether it is an election.

### Success

- 80% unaided task completion.
- 90% correct threshold explanation.
- 80% correct independence statement.
- No critical accessibility failure.
- OTP completion ≥ 80%.

---

## 14. Delivery plan

### Phase 1 — First-run, home, OTP, flag wording
- First-run 4 steps.
- Adaptive “For you” home.
- Full-screen OTP with call option.
- “Something wrong with this issue?” menu.
- Copy review CSV updated.

**Acceptance:** a first-time resident can set up, report, and support without help; OTP has a call escape.

### Phase 2 — Townhall ticket, comments, My reports
- Ticket-style townhall.
- Comments max 3 + read all; read-only after answer.
- My reports updates-first.
- “Answer from P195 office” and “Another office also replied”.

**Acceptance:** residents can find the townhall, RSVP, read comments, and find the answer without the civic vocabulary.

### Phase 3 — WhatsApp and assisted
- WhatsApp intake bot: report, support, status, help.
- Assisted mode at the service centre.
- Printed QR pack.
- Call-back reminders for townhalls.

**Acceptance:** a resident can complete the report loop through WhatsApp without opening the web app.

---

## 15. Open decisions

1. Is “Answer from P195 office” better than “Verified response” for the audience?
2. Should comments open only at townhall stage, or on every issue?
3. Is 30 days the right session length, or should it be 90?
4. Is “Something wrong with this issue?” clear enough, or should it be “Flag for review”?
5. Should the first-run text size default to Big or Normal?
6. Is WhatsApp intake the next priority after this iteration?
7. Do we show a “For you” section to residents with no activity, or hide it?

---

## Appendix A — Test task sheet

```
Participant:
Language:
Age band:
Text size chosen:
Variant: current / adaptive

T1 First visit setup        time:  result:  notes:
T2 Report a drain           time:  result:  notes:
T3 Support an issue         time:  result:  notes:
T4 Explain threshold        result:  quote:
T5 RSVP + venue             time:  result:  notes:
T6 Find the answer          time:  result:  notes:
T7 Add a comment            time:  result:  notes:
T8 Ask for another look     time:  result:  notes:
T9 Independence statement   result:  quote:
A11 200% text               result:
A12 Screen reader           result:
```

## Appendix B — Copy changes to add to the review CSV

- “Something wrong with this issue?”
- “What neighbours are saying”
- “Answer from P195 office”
- “Another office also replied”
- “Townhall paused until after the election”
- “We use your phone to stop one person supporting many times. We never show your number.”
- “Call me instead”
- “I don't have a phone”
- “You are verified. You can now support, RSVP, and comment.”
- “You are coming. We will remind you the day before.”
- “Your view is saved. It will be read at the townhall.”
- “Comments are closed. You can still ask for another look.”
- “No comments yet. You can add the first.”
- “This is not an election. No party runs this platform.”
