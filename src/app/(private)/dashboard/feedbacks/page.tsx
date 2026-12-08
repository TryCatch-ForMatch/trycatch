import { Suspense } from 'react';
import { Metadata } from 'next';
import { FeedbackTabs } from '@/components/Dashboard/Feedback';

export const metadata: Metadata = {
  title: 'Feedback - TryCatch',
  description:
    'Avalie a sua equipe e veja o que recebeu nos projetos concluídos',
};

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pt-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-medium text-foreground">Feedback</h1>
        <p className="text-muted-foreground">
          Avalie as pessoas que trabalharam com você e veja o que elas disseram
          sobre o seu trabalho.
        </p>
      </div>

      {/* As abas leem a aba escolhida do endereço (`useSearchParams`). */}
      <Suspense>
        <FeedbackTabs />
      </Suspense>
    </div>
  );
}
