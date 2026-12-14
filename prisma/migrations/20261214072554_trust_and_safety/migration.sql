-- CreateEnum
CREATE TYPE "ModerationStatus" AS ENUM ('VISIBLE', 'UNDER_REVIEW', 'HIDDEN');

-- CreateEnum
CREATE TYPE "FlagStatus" AS ENUM ('PENDING', 'UPHELD', 'DISMISSED');

-- CreateEnum
CREATE TYPE "AppealStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- AlterTable
ALTER TABLE "Issue" ADD COLUMN     "moderatedAt" TIMESTAMP(3),
ADD COLUMN     "moderationNote" TEXT,
ADD COLUMN     "moderationStatus" "ModerationStatus" NOT NULL DEFAULT 'VISIBLE';

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "electionFreezeEnd" TIMESTAMP(3),
ADD COLUMN     "electionFreezeStart" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "IssueFlag" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "residentId" TEXT,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "status" "FlagStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedBy" TEXT,
    "resolutionNote" TEXT,

    CONSTRAINT "IssueFlag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Appeal" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "issueId" TEXT,
    "responseId" TEXT,
    "submittedBy" TEXT,
    "reason" TEXT NOT NULL,
    "status" "AppealStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedBy" TEXT,
    "resolutionNote" TEXT,

    CONSTRAINT "Appeal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StewardUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StewardUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IssueFlag_tenantId_status_idx" ON "IssueFlag"("tenantId", "status");

-- CreateIndex
CREATE INDEX "IssueFlag_issueId_idx" ON "IssueFlag"("issueId");

-- CreateIndex
CREATE INDEX "Appeal_tenantId_status_idx" ON "Appeal"("tenantId", "status");

-- CreateIndex
CREATE INDEX "Appeal_issueId_idx" ON "Appeal"("issueId");

-- CreateIndex
CREATE UNIQUE INDEX "StewardUser_email_key" ON "StewardUser"("email");

-- CreateIndex
CREATE INDEX "Issue_moderationStatus_idx" ON "Issue"("moderationStatus");

-- AddForeignKey
ALTER TABLE "IssueFlag" ADD CONSTRAINT "IssueFlag_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IssueFlag" ADD CONSTRAINT "IssueFlag_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "Issue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IssueFlag" ADD CONSTRAINT "IssueFlag_residentId_fkey" FOREIGN KEY ("residentId") REFERENCES "Resident"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appeal" ADD CONSTRAINT "Appeal_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appeal" ADD CONSTRAINT "Appeal_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "Issue"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appeal" ADD CONSTRAINT "Appeal_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "OfficeResponse"("id") ON DELETE SET NULL ON UPDATE CASCADE;
