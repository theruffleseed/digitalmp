-- AlterTable
ALTER TABLE "Issue" ADD COLUMN     "assisted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "assistedBy" TEXT;
