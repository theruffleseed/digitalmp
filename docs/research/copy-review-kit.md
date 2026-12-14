# Copy review kit — BM and 中文

**Purpose:** validate the resident-facing copy before any pilot with older residents. The platform currently has 215 strings in English, Bahasa Melayu, and Simplified Chinese. Native review is required before real-resident testing.

**Who should review**

- Two native Bahasa Melayu speakers, one comfortable with Sarawak usage.
- Two native Chinese (Simplified) speakers, ideally one older reader.
- One bilingual reviewer to compare meaning across all three.
- At least one reviewer aged 55+ or with low digital confidence.

**What to review**

1. **Comprehension** — would a 65-year-old understand it on first read?
2. **Natural language** — does it sound like a person, not a translation?
3. **Accuracy** — does it preserve the legal/civic meaning?
4. **Length** — does it fit the mobile UI without awkward wrapping?
5. **Tone** — calm, respectful, non-partisan, not bureaucratic.
6. **Consistency** — same term for the same thing everywhere.

Use `docs/research/i18n-review.csv`:

| Column | Meaning |
|---|---|
| `key` | code key; do not change |
| `english` | source string |
| `bahasa_melayu` | current BM |
| `chinese_simplified` | current Chinese |
| `review_note` | auto-detected duplicate/English-fallback note |

Add columns when reviewing:

`reviewer`, `decision` (`approve`, `revise`, `question`), `suggested_translation`, `reviewer_comment`.

**Regenerate after string changes**

```bash
npm run i18n:review
```

**High-risk strings**

| Key | English | Current BM | Current 中文 | Why it matters |
|---|---|---|---|---|
| `footer.neutrality` | Independent platform. Operated with {office}. Not an election. | Platform bebas. Dikendalikan bersama {office}. Bukan pilihan raya. | 独立平台。与{office}共同运营。不是选举。 | Neutrality and election status |
| `home.step2Body` | 50 neighbours support it. | 50 jiran menyokongnya. | 50位邻居支持。 | Threshold meaning |
| `issue.supportButton` | Support this issue | Sokong isu ini | 支持这个议题 | Support vs vote |
| `issue.townhall` | Townhall | Mesyuarat komuniti | 社区对话会 | Local comprehension |
| `issue.statusTownhall` | Townhall being planned | Mesyuarat komuniti sedang dirancang | 正在安排社区对话会 | Status clarity |
| `issue.resolution` | What was agreed | Apa yang dipersetujui | 达成的共识 | Resolution meaning |
| `response.verified` | Verified response | Jawapan disahkan | 核实回应 | Trust label |
| `response.rightOfReply` | Right of reply | Hak jawapan | 答辩权 | Legal/agency concept |
| `issue.statusFrozen` | Townhall paused for the election period | Mesyuarat komuniti dijeda untuk tempoh pilihan raya | 选举期间社区对话会暂停 | Election freeze |
| `support.verifyTitle` | Verify your phone | Sahkan telefon anda | 验证您的手机 | OTP comprehension |
| `moderation.report` | Report this issue | Laporkan isu ini | 举报这个议题 | Flagging vs reporting an issue |
| `moderation.thanks` | Thank you. A moderator will review this. | Terima kasih. Moderator akan menyemaknya. | 谢谢。版主会审查。 | Safety expectation |
| `notif.*` | updates | Kemas kini | 最新消息 | Notification clarity |

**Specific questions for reviewers**

- Is **“Platform bebas”** understood as independent, or does it sound like “free of charge”?
- Is **“Mesyuarat komuniti”** the right word for a townhall in Kuching? Would “dialog komuniti” be clearer?
- Is **“Sokong”** clearly different from voting?
- Is **“Jawapan disahkan”** stronger/clearer than “jawapan rasmi”?
- In Chinese, is **“社区对话会”** the most natural term for townhall?
- Is **“核实回应”** natural, or would **“官方回应”** be better despite the neutrality concern?
- Is **“答辩权”** understood by residents, or should it be **“相关机构的回应”**?
- Is **“举报”** too punitive for flagging an issue? Would **“反馈问题”** be better?
- Are the notification strings short enough for a WhatsApp preview?
- Do any strings sound like a government form rather than a neighbour speaking?

**Decisions to lock**

- One term for **support** (not vote).
- One term for **townhall**.
- One term for **verified response**.
- One term for **agreed solution**.
- One term for **right of reply**.
- One term for **steward**.
- Whether to keep “DUN”, “ADUN”, “MP” or always explain them.

**Review output**

Return the completed CSV plus a one-page summary:

- approved strings;
- strings needing revision;
- unresolved questions;
- any string that would not fit a 360px mobile screen;
- any term that older readers did not understand.

**Do not translate user-generated content**

Issue titles, descriptions, comments, and office responses are written by users. The demo seed content is English by design; do not translate it as if it were UI copy.
