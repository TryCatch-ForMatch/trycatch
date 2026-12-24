-- Quando a produção do projeto começou (#1188). Projetos antigos ficam com
-- NULL: não há como saber a data, e ela não é inventada.
ALTER TABLE "Project" ADD COLUMN "startedAt" TIMESTAMP(3);
