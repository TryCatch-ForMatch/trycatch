-- Contribuição da pessoa em cada projeto concluído (#1189): texto e skills do
-- projeto em que ela trabalhou. Tabelas novas, sem mudar dados existentes.

-- CreateTable
CREATE TABLE "ProjectContribution" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "text" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectContribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectContributionSkill" (
    "id" TEXT NOT NULL,
    "contributionId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,

    CONSTRAINT "ProjectContributionSkill_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectContribution_projectId_idx" ON "ProjectContribution"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectContribution_userId_projectId_key" ON "ProjectContribution"("userId", "projectId");

-- CreateIndex
CREATE INDEX "ProjectContributionSkill_skillId_idx" ON "ProjectContributionSkill"("skillId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectContributionSkill_contributionId_skillId_key" ON "ProjectContributionSkill"("contributionId", "skillId");

-- AddForeignKey
ALTER TABLE "ProjectContribution" ADD CONSTRAINT "ProjectContribution_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectContribution" ADD CONSTRAINT "ProjectContribution_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectContributionSkill" ADD CONSTRAINT "ProjectContributionSkill_contributionId_fkey" FOREIGN KEY ("contributionId") REFERENCES "ProjectContribution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectContributionSkill" ADD CONSTRAINT "ProjectContributionSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

