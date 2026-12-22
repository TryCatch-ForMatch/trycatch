import { Role } from '@/lib/roles';

export interface Invite {
  id: string;
  email: string;
  code: string;
  used: boolean;
  role: Role; // USER | ADMIN | MENTOR
  /** Último envio por e-mail (ISO), ou `null` se nunca foi enviado (#1178). */
  sentAt: string | null;
}
