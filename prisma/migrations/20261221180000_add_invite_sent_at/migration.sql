-- Data do último envio do convite por e-mail pela plataforma (#1178).
-- Convites existentes ficam com NULL ("não enviado").

-- AlterTable
ALTER TABLE "Invite" ADD COLUMN     "sentAt" TIMESTAMP(3);
