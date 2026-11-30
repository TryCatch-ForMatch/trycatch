import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { UserProjects } from '@/components/Dashboard/UserProjects';
import { checkAuth } from '@/lib/check-auth';
import { getUserProjects } from '@/lib/dashboard.service';

export const metadata: Metadata = {
  title: 'Dashboard - TryCatch',
  description: 'Bem vindo ao tryCatch',
};

export default async function Page() {
  const { authorized, session } = await checkAuth();

  if (!authorized || !session) {
    redirect('/login');
  }

  if (session.user.role === 'ADMIN') {
    redirect('/dashboard/admin-page');
  }

  const projects = await getUserProjects(session.user.id);
  const firstName = session.user.name?.split(' ')[0];

  return (
    <div className="space-y-6 pt-6">
      <h1 className="text-2xl font-medium text-foreground">
        {firstName ? `Olá, ${firstName}` : 'Olá'}
      </h1>
      <UserProjects projects={projects} />
    </div>
  );
}
