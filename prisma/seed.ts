import { createHash } from "node:crypto";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma-node/client";
import {
  IssueCategory,
  IssueLevel,
  IssueStatus,
  OfficeRole,
  ResponseStatus,
  TenantLevel,
  TownhallStatus,
} from "../src/generated/prisma-node/enums";
import { seedIssues } from "../src/lib/demo/issues";
import { encryptPhone } from "../src/lib/server/phone-crypto";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the demo tenant");
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
});

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

const categoryMap = {
  road: IssueCategory.ROAD,
  drain: IssueCategory.DRAIN,
  light: IssueCategory.LIGHT,
  waste: IssueCategory.WASTE,
  safety: IssueCategory.SAFETY,
  other: IssueCategory.OTHER,
} as const;

const statusMap = {
  collecting: IssueStatus.COLLECTING,
  townhall_scheduled: IssueStatus.TOWNHALL_SCHEDULED,
  answered: IssueStatus.ANSWERED,
} as const;

async function main() {
  await prisma.tenant.deleteMany({ where: { slug: "p195" } });
  await prisma.tenant.deleteMany({ where: { slug: "demo-dun" } });

  const tenant = await prisma.tenant.create({
    data: {
      slug: "p195",
      name: "P195 Bandar Kuching",
      officeName: "P195 Bandar Kuching Constituency Office",
      level: TenantLevel.PARLIAMENT,
      areaLabel: "Bandar Kuching",
      defaultLocale: "en",
      languages: ["en", "ms", "zh"],
      townhallThreshold: 50,
      escalationThreshold: 250,
      escalationDays: 30,
      responseWorkingDays: 14,
      phone: "+6082 000 000",
      whatsapp: "6082000000",
      address: "P195 Bandar Kuching Constituency Office, Kuching, Sarawak",
      officeHours: "Monday to Friday, 9:00 am â€“ 5:00 pm",
      neutralityLine:
        "Independent platform. Operated with the P195 Bandar Kuching Constituency Office. Not an election.",
      demo: true,
      settings: { seed: "p195-v1" },
    },
  });

  const areas = await Promise.all(
    [
      { code: "n09", name: "N.09 Padungan", shortName: "Padungan" },
      { code: "n10", name: "N.10 Pending", shortName: "Pending" },
      { code: "n11", name: "N.11 Batu Lintang", shortName: "Batu Lintang" },
    ].map((area) =>
      prisma.area.create({
        data: { tenantId: tenant.id, ...area },
      }),
    ),
  );

  const areaByCode = Object.fromEntries(areas.map((area) => [area.code, area]));

  const residents = [];
  for (let index = 1; index <= 60; index += 1) {
    const demoPhone = `012000${String(index).padStart(4, "0")}`;
    const phoneHash = hash(`phone:${demoPhone}`);
    const phoneEncrypted = await encryptPhone(demoPhone);
    const resident = await prisma.resident.upsert({
      where: { phoneHash },
      update: {
        primaryTenantId: tenant.id,
        verifiedAt: new Date(),
        ...(phoneEncrypted ? { phoneEncrypted } : {}),
      },
      create: {
        phoneHash,
        phoneEncrypted,
        locale: index % 3 === 0 ? "zh" : index % 3 === 1 ? "en" : "ms",
        displayName: `Demo resident ${index}`,
        primaryTenantId: tenant.id,
        verifiedAt: new Date(),
      },
    });
    residents.push(resident);
  }

  for (const seed of seedIssues) {
    const area = areaByCode[seed.areaId];
    if (!area) continue;

    const issue = await prisma.issue.create({
      data: {
        id: seed.id,
        tenantId: tenant.id,
        areaId: area.id,
        title: seed.title,
        description: seed.description,
        category: categoryMap[seed.category],
        status: statusMap[seed.status],
        level: IssueLevel.COMMUNITY,
        threshold: seed.threshold,
        supporterCount: seed.supporters,
        hasPhoto: seed.category !== "light",
        hasVoice: false,
        createdAt: new Date(seed.createdAt),
      },
    });

    const supportCount = Math.min(seed.supporters, residents.length);
    await prisma.support.createMany({
      data: residents.slice(0, supportCount).map((resident) => ({
        issueId: issue.id,
        residentId: resident.id,
      })),
      skipDuplicates: true,
    });

    if (seed.status === "townhall_scheduled" && seed.townhall) {
      const townhall = await prisma.townhall.create({
        data: {
          tenantId: tenant.id,
          issueId: issue.id,
          status: TownhallStatus.PLANNED,
          date: new Date("2027-01-24T09:00:00+08:00"),
          timeLabel: seed.townhall.time,
          venue: seed.townhall.venue,
          address: seed.townhall.address,
          agenda:
            "1. Residents describe the issue. 2. Compare options. 3. Agree on a solution.",
        },
      });

      await prisma.proposal.createMany({
        data: [
          {
            townhallId: townhall.id,
            text: "Clear the collection point and restore the weekly schedule.",
            agreed: false,
          },
          {
            townhallId: townhall.id,
            text: "Add a second collection point near the market.",
            agreed: false,
          },
          {
            townhallId: townhall.id,
            residentId: residents[12]?.id,
            text: "Please add a second collection point near the market.",
            agreed: false,
          },
          {
            townhallId: townhall.id,
            residentId: residents[13]?.id,
            text: "The collection schedule should be posted on the notice board.",
            agreed: false,
          },
        ],
      });

      await prisma.townhallRsvp.createMany({
        data: residents.slice(0, 12).map((resident) => ({
          townhallId: townhall.id,
          residentId: resident.id,
          attending: true,
        })),
        skipDuplicates: true,
      });

      await prisma.townhallRsvp.createMany({
        data: [
          {
            townhallId: townhall.id,
            residentId: residents[12].id,
            attending: false,
            viewText: "Please add a second collection point near the market.",
          },
          {
            townhallId: townhall.id,
            residentId: residents[13].id,
            attending: false,
            viewText:
              "The collection schedule should be posted on the notice board.",
          },
        ],
        skipDuplicates: true,
      });
    }

    if (seed.status === "answered" && seed.response) {
      await prisma.officeResponse.create({
        data: {
          tenantId: tenant.id,
          issueId: issue.id,
          officeName: tenant.officeName,
          status: ResponseStatus.ACTION_BEING_TAKEN,
          summary: seed.response.summary,
          agency: seed.response.agency,
          nextCheck: seed.response.nextCheck,
          publishedAt: new Date("2026-12-12T09:00:00+08:00"),
          dueAt: new Date("2026-12-31T09:00:00+08:00"),
        },
      });

      await prisma.resolution.create({
        data: {
          issueId: issue.id,
          summary: seed.response.summary,
          owner: seed.response.agency,
          agreedAt: new Date("2026-12-11T09:00:00+08:00"),
          nextCheckAt: new Date("2027-01-20T09:00:00+08:00"),
        },
      });
    }
  }

  await prisma.officeUser.create({
    data: {
      tenantId: tenant.id,
      email: "office@p195.demo",
      name: "P195 Constituency Office",
      role: OfficeRole.ADMIN,
    },
  });

  await prisma.officeUser.createMany({
    data: [
      {
        tenantId: tenant.id,
        email: "moderator@p195.demo",
        name: "P195 Moderator",
        role: OfficeRole.MODERATOR,
      },
      {
        tenantId: tenant.id,
        email: "responder@p195.demo",
        name: "P195 Responder",
        role: OfficeRole.RESPONDER,
      },
    ],
  });

  await prisma.stewardUser.upsert({
    where: { email: "steward@demo.local" },
    update: { name: "Demo Steward" },
    create: { email: "steward@demo.local", name: "Demo Steward" },
  });

  await prisma.tenantApplication.deleteMany({
    where: { email: "councillor@demo.local" },
  });
  await prisma.tenantApplication.create({
    data: {
      officeName: "N.100 Demo North Office",
      contactName: "Demo Councillor",
      email: "councillor@demo.local",
      phone: "0129990000",
      area: "N.100 Demo North",
      level: TenantLevel.DUN,
      party: "Independent",
      message:
        "We want to use the same platform for a smaller DUN-level service area.",
    },
  });

  const answeredResponse = await prisma.officeResponse.findFirst({
    where: { tenantId: tenant.id, issueId: "p195-light-answered" },
  });
  if (answeredResponse) {
    await prisma.rightOfReply.create({
      data: {
        responseId: answeredResponse.id,
        officeName: "Majlis Bandaraya Kuching Selatan",
        text: "The contractor has been asked to check the light fitting again.",
      },
    });
  }

  await prisma.issueFlag.create({
    data: {
      tenantId: tenant.id,
      issueId: "p195-clinic-batu-lintang",
      residentId: residents[1].id,
      reason: "This looks like a duplicate of another clinic issue.",
      details: "Please check whether this is already covered by the access ramp report.",
    },
  });

  await prisma.appeal.create({
    data: {
      tenantId: tenant.id,
      issueId: "p195-light-answered",
      submittedBy: residents[0].id,
      reason: "The light is still flickering at night. Please check again.",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        tenantId: tenant.id,
        residentId: residents[0].id,
        issueId: "p195-drain-padungan",
        channel: "WHATSAPP",
        template: "ISSUE_RECEIVED",
      },
      {
        tenantId: tenant.id,
        residentId: residents[0].id,
        issueId: "p195-light-answered",
        channel: "WHATSAPP",
        template: "RESPONSE_PUBLISHED",
      },
      {
        tenantId: tenant.id,
        residentId: residents[1].id,
        issueId: "p195-light-pending",
        channel: "WHATSAPP",
        template: "TOWNHALL_SCHEDULED",
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      tenantId: tenant.id,
      actorType: "SYSTEM",
      action: "DEMO_SEEDED",
      targetType: "TENANT",
      targetId: tenant.id,
      metadata: { issues: seedIssues.length, residents: residents.length },
    },
  });

  const assistedIssue = await prisma.issue.create({
    data: {
      id: "p195-assisted",
      tenantId: tenant.id,
      areaId: areaByCode.n11.id,
      title: "Blocked drain near the community hall",
      description:
        "Submitted at the service centre on behalf of an older resident who asked for help.",
      category: IssueCategory.DRAIN,
      status: IssueStatus.COLLECTING,
      level: IssueLevel.COMMUNITY,
      threshold: tenant.townhallThreshold,
      supporterCount: 4,
      assisted: true,
      assistedBy: "office@p195.demo",
      createdAt: new Date("2026-12-11"),
    },
  });
  await prisma.support.createMany({
    data: residents.slice(0, 4).map((resident) => ({
      issueId: assistedIssue.id,
      residentId: resident.id,
    })),
    skipDuplicates: true,
  });

  const answeredIssue = await prisma.issue.findFirst({
    where: { tenantId: tenant.id, id: "p195-light-answered" },
  });
  if (answeredIssue) {
    await prisma.comment.create({
      data: {
        tenantId: tenant.id,
        issueId: answeredIssue.id,
        residentId: residents[2].id,
        body: "The light is working now. Thank you for following up.",
      },
    });
    const flagged = await prisma.comment.create({
      data: {
        tenantId: tenant.id,
        issueId: answeredIssue.id,
        residentId: residents[3].id,
        body: "This office never does anything. All talk only.",
      },
    });
    await prisma.commentFlag.create({
      data: {
        tenantId: tenant.id,
        commentId: flagged.id,
        residentId: residents[4].id,
        reason: "This is a personal attack rather than a comment on the issue.",
      },
    });
  }

  const issueCount = await prisma.issue.count({
    where: { tenantId: tenant.id },
  });
  console.log(
    `Seeded ${tenant.slug}: ${areas.length} areas, ${residents.length} residents, ${issueCount} issues.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
