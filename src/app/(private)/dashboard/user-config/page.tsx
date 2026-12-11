import { UserAvailability } from '@/components/Dashboard/User';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disponibilidade | TryCatch',
  description: 'Informe sua disponibilidade para participar de projetos.',
};

export default function UserConfigPage() {
  return (
    <div className="relative mx-auto mt-6 p-10">
      <h1 className="mb-4 text-2xl font-bold">Disponibilidade</h1>
      <UserAvailability />
    </div>
  );
}
