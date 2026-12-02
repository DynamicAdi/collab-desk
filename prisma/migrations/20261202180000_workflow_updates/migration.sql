ALTER TYPE "DeliverableStatus" ADD VALUE 'IN_PROGRESS' BEFORE 'SENT';
ALTER TYPE "PaymentStatus" ADD VALUE 'FAILED';

CREATE TYPE "DeliverableNoteType" AS ENUM ('NOTE', 'FOLLOW_UP');

CREATE TABLE "DeliverableNote" (
    "id" TEXT NOT NULL,
    "deliverableId" TEXT NOT NULL,
    "type" "DeliverableNoteType" NOT NULL DEFAULT 'NOTE',
    "text" TEXT NOT NULL,
    "followUpAt" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeliverableNote_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "DeliverableNote_deliverableId_createdAt_idx" ON "DeliverableNote"("deliverableId", "createdAt");

ALTER TABLE "DeliverableNote" ADD CONSTRAINT "DeliverableNote_deliverableId_fkey" FOREIGN KEY ("deliverableId") REFERENCES "Deliverable"("id") ON DELETE CASCADE ON UPDATE CASCADE;
