-- CreateEnum
CREATE TYPE "FeedbackReportType" AS ENUM ('RECEIVED_TEXT', 'TEAM_MEMBER');

-- CreateEnum
CREATE TYPE "FeedbackReportStatus" AS ENUM ('OPEN', 'RESOLVED');

-- Data migration: ENTREGA_NO_PRAZO deixa de existir e passa a fazer parte de
-- ENTREGA_O_COMBINADO, que agora inclui o prazo. Se a mesma avaliação marcou os
-- dois eixos, fica só ENTREGA_O_COMBINADO, por causa do índice único
-- (feedbackId, attribute).
DELETE FROM "FeedbackAttribute" AS a
WHERE a."attribute" = 'ENTREGA_NO_PRAZO'
  AND EXISTS (
    SELECT 1 FROM "FeedbackAttribute" AS b
    WHERE b."feedbackId" = a."feedbackId"
      AND b."attribute" = 'ENTREGA_O_COMBINADO'
  );

UPDATE "FeedbackAttribute"
SET "attribute" = 'ENTREGA_O_COMBINADO'
WHERE "attribute" = 'ENTREGA_NO_PRAZO';

-- AlterEnum
BEGIN;
CREATE TYPE "FeedbackAttrEnum_new" AS ENUM ('COMUNICA_IMPEDIMENTOS', 'ENTREGA_O_COMBINADO', 'ENCARA_STACK_NOVA', 'APOIA_A_EQUIPE', 'PERGUNTA_ANTES_DE_DECIDIR', 'RECEBE_REVISAO', 'ADAPTA_A_MUDANCA');
ALTER TABLE "FeedbackAttribute" ALTER COLUMN "attribute" TYPE "FeedbackAttrEnum_new" USING ("attribute"::text::"FeedbackAttrEnum_new");
ALTER TYPE "FeedbackAttrEnum" RENAME TO "FeedbackAttrEnum_old";
ALTER TYPE "FeedbackAttrEnum_new" RENAME TO "FeedbackAttrEnum";
DROP TYPE "public"."FeedbackAttrEnum_old";
COMMIT;

-- AlterTable
-- A nota foi eliminada no feedback v2 (seção 14 do documento). As notas
-- existentes são apagadas.
ALTER TABLE "Feedback" DROP COLUMN "rating";

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "completedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "FeedbackReport" (
    "id" TEXT NOT NULL,
    "type" "FeedbackReportType" NOT NULL,
    "projectId" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "reportedUserId" TEXT,
    "feedbackId" TEXT,
    "reason" TEXT NOT NULL,
    "status" "FeedbackReportStatus" NOT NULL DEFAULT 'OPEN',
    "resolvedById" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeedbackReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeedbackRelease" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "releasedById" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeedbackRelease_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FeedbackReport_status_createdAt_idx" ON "FeedbackReport"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "FeedbackRelease_userId_projectId_key" ON "FeedbackRelease"("userId", "projectId");

-- AddForeignKey
ALTER TABLE "FeedbackReport" ADD CONSTRAINT "FeedbackReport_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackReport" ADD CONSTRAINT "FeedbackReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackReport" ADD CONSTRAINT "FeedbackReport_reportedUserId_fkey" FOREIGN KEY ("reportedUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackReport" ADD CONSTRAINT "FeedbackReport_feedbackId_fkey" FOREIGN KEY ("feedbackId") REFERENCES "Feedback"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackReport" ADD CONSTRAINT "FeedbackReport_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackRelease" ADD CONSTRAINT "FeedbackRelease_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackRelease" ADD CONSTRAINT "FeedbackRelease_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackRelease" ADD CONSTRAINT "FeedbackRelease_releasedById_fkey" FOREIGN KEY ("releasedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
