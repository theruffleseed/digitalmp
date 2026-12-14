export type IssueCategory =
  | "road"
  | "drain"
  | "light"
  | "waste"
  | "safety"
  | "other";

export type IssueStatus = "collecting" | "townhall_scheduled" | "answered";

export type TownhallInfo = {
  date: string;
  time: string;
  venue: string;
  address: string;
};

export type OfficeResponse = {
  publishedAt: string;
  status: string;
  summary: string;
  agency: string;
  nextCheck: string;
};

export type Issue = {
  id: string;
  tenantSlug: string;
  title: string;
  description: string;
  category: IssueCategory;
  areaId: string;
  supporters: number;
  threshold: number;
  status: IssueStatus;
  createdAt: string;
  isLocal?: boolean;
  reportedByMe?: boolean;
  frozen?: boolean;
  assisted?: boolean;
  hasPhoto?: boolean;
  hasVoice?: boolean;
  townhall?: TownhallInfo & {
    id: string;
    proposals: string[];
    myRsvp: boolean;
    myView: string;
    rsvpCount: number;
  };
  resolution?: {
    summary: string;
    owner: string;
    agreedAt: string;
    nextCheckAt: string;
  };
  comments?: Array<{
    id: string;
    body: string;
    author: string;
    createdAt: string;
    isMine: boolean;
  }>;
  response?: OfficeResponse & {
    replies?: Array<{ officeName: string; text: string; publishedAt: string }>;
  };
};

export const categoryOrder: IssueCategory[] = [
  "road",
  "drain",
  "light",
  "waste",
  "safety",
  "other",
];

export const categoryLabel: Record<IssueCategory, string> = {
  road: "Road",
  drain: "Drain",
  light: "Street light",
  waste: "Rubbish",
  safety: "Safety",
  other: "Other",
};

export const seedIssues: Issue[] = [
  {
    id: "p195-drain-padungan",
    tenantSlug: "p195",
    title: "Drain blocked behind the shop row",
    description:
      "Water cannot flow after heavy rain. The drain behind the shop row is full of leaves and rubbish, and the shop floor floods.",
    category: "drain",
    areaId: "n09",
    supporters: 37,
    threshold: 50,
    status: "collecting",
    createdAt: "2026-12-02",
  },
  {
    id: "p195-light-pending",
    tenantSlug: "p195",
    title: "Street light not working near the bus stop",
    description:
      "The street light beside the bus stop has been dark for two weeks. People wait for the bus in the dark after 7 pm.",
    category: "light",
    areaId: "n10",
    supporters: 49,
    threshold: 50,
    status: "collecting",
    createdAt: "2026-12-04",
  },
  {
    id: "p195-road-batu-lintang",
    tenantSlug: "p195",
    title: "Deep pothole on the main road",
    description:
      "A deep pothole near the junction is hard to see at night. Motorcycles swerve into the next lane to avoid it.",
    category: "road",
    areaId: "n11",
    supporters: 21,
    threshold: 50,
    status: "collecting",
    createdAt: "2026-12-06",
  },
  {
    id: "p195-waste-pending",
    tenantSlug: "p195",
    title: "Rubbish not collected for two weeks",
    description:
      "The bins near the market have not been collected for two weeks. The smell is strong and stray dogs are opening the bags.",
    category: "waste",
    areaId: "n10",
    supporters: 50,
    threshold: 50,
    status: "townhall_scheduled",
    createdAt: "2026-11-25",
    townhall: {
      id: "seed-townhall-p195-waste-pending",
      date: "Sunday, 24 January 2027",
      time: "9:00 am – 11:00 am",
      venue: "Dewan Masyarakat Pending",
      address: "Pending, Kuching",
      proposals: [],
      myRsvp: false,
      myView: "",
      rsvpCount: 0,
    },
  },
  {
    id: "p195-safety-batu-lintang",
    tenantSlug: "p195",
    title: "Broken railing at the playground",
    description:
      "The railing beside the playground steps is loose. Children run there after school and someone could fall.",
    category: "safety",
    areaId: "n11",
    supporters: 12,
    threshold: 50,
    status: "collecting",
    createdAt: "2026-12-08",
  },
  {
    id: "p195-flood-padungan",
    tenantSlug: "p195",
    title: "Flooding after heavy rain",
    description:
      "The road near the coffee shop floods every time it rains heavily. Cars splash water onto the five-foot way.",
    category: "drain",
    areaId: "n09",
    supporters: 28,
    threshold: 50,
    status: "collecting",
    createdAt: "2026-12-07",
  },
  {
    id: "p195-light-answered",
    tenantSlug: "p195",
    title: "Dark street light fixed at Padungan",
    description:
      "The street light at the corner was dark for a month. Residents asked for it to be repaired.",
    category: "light",
    areaId: "n09",
    supporters: 50,
    threshold: 50,
    status: "answered",
    createdAt: "2026-11-10",
    response: {
      publishedAt: "12 December 2026",
      status: "Action taken",
      summary:
        "The street light has been replaced. The office checked the corner on 11 December and the light is working.",
      agency: "Majlis Bandaraya Kuching Selatan",
      nextCheck: "The office will check again on 20 January 2027.",
    },
  },
  {
    id: "p195-clinic-batu-lintang",
    tenantSlug: "p195",
    title: "Access ramp needed at the clinic",
    description:
      "The clinic entrance has steps but no ramp. Older residents and people with prams cannot enter easily.",
    category: "other",
    areaId: "n11",
    supporters: 33,
    threshold: 50,
    status: "collecting",
    createdAt: "2026-12-09",
  },
];

export function issuesForTenant(tenantSlug: string): Issue[] {
  return seedIssues.filter((issue) => issue.tenantSlug === tenantSlug);
}
