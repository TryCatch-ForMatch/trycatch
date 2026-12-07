import { Metadata } from 'next';
import { PendingFeedback } from '@/components/Dashboard/Feedback';

export const metadata: Metadata = {
  title: 'Feedback - TryCatch',
  description: 'Avalie a sua equipe nos projetos concluídos',
};

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pt-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-medium text-foreground">Feedback</h1>
        <p className="text-muted-foreground">
          Avalie as pessoas que trabalharam com você nos projetos concluídos.
        </p>
      </div>

      <section aria-labelledby="pending-feedback-title" className="space-y-4">
        <h2
          id="pending-feedback-title"
          className="text-lg font-medium text-foreground"
        >
          Pendentes
        </h2>
        <PendingFeedback />
      </section>
    </div>
  );
}
