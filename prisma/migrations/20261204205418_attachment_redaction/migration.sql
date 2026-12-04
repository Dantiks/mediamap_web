-- AlterTable
ALTER TABLE "attachments" ADD COLUMN "redactBoxes" TEXT;
ALTER TABLE "attachments" ADD COLUMN "redactBy" TEXT;
ALTER TABLE "attachments" ADD COLUMN "redactKey" TEXT;
ALTER TABLE "attachments" ADD COLUMN "redactedAt" DATETIME;
