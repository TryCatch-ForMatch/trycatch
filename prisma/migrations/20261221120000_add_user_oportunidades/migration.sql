-- Oportunidades profissionais no cabeçalho do portfólio público (#1186).
-- Tudo opcional e desligado por padrão: as contas existentes não mudam.

-- CreateEnum
CREATE TYPE "SeekingLevel" AS ENUM ('ESTAGIO', 'TRAINEE', 'JUNIOR');

-- CreateEnum
CREATE TYPE "WorkMode" AS ENUM ('REMOTO', 'HIBRIDO', 'PRESENCIAL');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "location" TEXT,
ADD COLUMN     "openToWork" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "seekingLevels" "SeekingLevel"[] DEFAULT ARRAY[]::"SeekingLevel"[],
ADD COLUMN     "workModes" "WorkMode"[] DEFAULT ARRAY[]::"WorkMode"[];
