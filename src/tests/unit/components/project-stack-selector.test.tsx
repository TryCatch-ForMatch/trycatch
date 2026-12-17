import { render, screen, waitFor } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';

import {
  ProjectStackSelector,
  type StackAssignments,
} from '@/components/Dashboard/TeamProject/ProjectStackSelector';
import { toast } from 'sonner';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';

jest.mock('sonner', () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));
jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn() },
}));

function Harness() {
  const methods = useForm({ defaultValues: { stacks: [] } });
  return (
    <FormProvider {...methods}>
      <ProjectStackSelector />
    </FormProvider>
  );
}

describe('ProjectStackSelector', () => {
  beforeEach(() => {
    (toast.error as jest.Mock).mockClear();
  });

  it('mostra a mensagem da API quando o carregamento falha', async () => {
    (apiTryCatch.get as jest.Mock).mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'Projeto não pode mais ser editado' } },
    });

    render(<Harness />);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Projeto não pode mais ser editado'
      )
    );
  });

  it('usa a mensagem atual como fallback quando o erro não traz uma', async () => {
    (apiTryCatch.get as jest.Mock).mockRejectedValue(new Error('boom'));

    render(<Harness />);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Erro ao carregar stacks.')
    );
  });

  it('mostra quem assumiu só na própria vaga, mesmo com a stack repetida (#1102)', async () => {
    (apiTryCatch.get as jest.Mock).mockResolvedValue({
      data: [{ id: 'front', name: 'Front-end' }],
    });

    const assignments: StackAssignments = {
      'vaga-ana': { stackId: 'front', label: 'Assumida por Ana' },
      'vaga-bruno': { stackId: 'front', label: 'Assumida por Bruno' },
    };

    function WithStacks() {
      const methods = useForm({
        defaultValues: {
          stacks: [
            { id: 'vaga-ana', stackId: 'front' },
            { id: 'vaga-bruno', stackId: 'front' },
            { id: null, stackId: 'front' },
          ],
        },
      });
      return (
        <FormProvider {...methods}>
          <ProjectStackSelector stackAssignments={assignments} />
        </FormProvider>
      );
    }

    render(<WithStacks />);

    expect(await screen.findByText('Assumida por Ana')).toBeInTheDocument();
    expect(screen.getAllByText('Assumida por Ana')).toHaveLength(1);
    expect(screen.getAllByText('Assumida por Bruno')).toHaveLength(1);
  });

  it('não mostra a pessoa quando a stack da vaga é trocada', async () => {
    (apiTryCatch.get as jest.Mock).mockResolvedValue({ data: [] });

    function Changed() {
      const methods = useForm({
        defaultValues: { stacks: [{ id: 'vaga-ana', stackId: 'back' }] },
      });
      return (
        <FormProvider {...methods}>
          <ProjectStackSelector
            stackAssignments={{
              'vaga-ana': { stackId: 'front', label: 'Assumida por Ana' },
            }}
          />
        </FormProvider>
      );
    }

    render(<Changed />);

    await waitFor(() => expect(apiTryCatch.get).toHaveBeenCalled());
    expect(screen.queryByText('Assumida por Ana')).not.toBeInTheDocument();
  });
});
