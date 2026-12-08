'use client';

import { ClipboardList, MessageSquareText } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useReceivedFeedback } from '@/hooks/api/useFeedback';
import { PendingFeedback } from './PendingFeedback';
import { ReceivedFeedback } from './ReceivedFeedback';

const TABS = ['pendentes', 'recebidos'] as const;
type FeedbackTab = (typeof TABS)[number];

function isFeedbackTab(value: string | null): value is FeedbackTab {
  return TABS.includes(value as FeedbackTab);
}

/**
 * Abas Pendentes e Recebidos de `/dashboard/feedbacks`. A aba fica no endereço
 * (`?aba=recebidos`), para outras telas, como o dashboard, levarem direto a ela.
 */
export function FeedbackTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get('aba');
  const tab: FeedbackTab = isFeedbackTab(requested) ? requested : 'pendentes';

  // A contagem existe mesmo antes da liberação (seção 8): não revela conteúdo.
  const { projects } = useReceivedFeedback();
  const receivedCount = projects.reduce(
    (total, project) => total + project.receivedCount,
    0
  );

  function handleChange(value: string) {
    router.replace(`${pathname}?aba=${value}`, { scroll: false });
  }

  return (
    <Tabs value={tab} onValueChange={handleChange} className="gap-6">
      <TabsList aria-label="Avaliações" className="h-10 border">
        <TabsTrigger value="pendentes" className="px-3">
          <ClipboardList aria-hidden />
          Pendentes
        </TabsTrigger>
        <TabsTrigger value="recebidos" className="px-3">
          <MessageSquareText aria-hidden />
          Recebidos
          {receivedCount > 0 && (
            <>
              <span
                aria-hidden
                className="ml-0.5 rounded-full bg-primary/10 px-1.5 text-xs text-primary"
              >
                {receivedCount}
              </span>
              <span className="sr-only">
                {receivedCount === 1
                  ? ' (1 avaliação)'
                  : ` (${receivedCount} avaliações)`}
              </span>
            </>
          )}
        </TabsTrigger>
      </TabsList>
      {/* Fica montada ao trocar de aba: um envio em andamento não perde o
          formulário nem a mensagem de erro. */}
      <TabsContent value="pendentes" forceMount hidden={tab !== 'pendentes'}>
        <PendingFeedback />
      </TabsContent>
      <TabsContent value="recebidos">
        <ReceivedFeedback />
      </TabsContent>
    </Tabs>
  );
}
