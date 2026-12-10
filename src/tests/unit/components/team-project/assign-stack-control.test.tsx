import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AssignStackControl } from '@/components/Dashboard/TeamProject/AssignStackControl';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn() },
}));

// O Select do Radix não roda bem no jsdom; um select nativo cobre a lógica.
jest.mock('@/components/ui/select', () => ({
  Select: ({
    value,
    onValueChange,
    disabled,
    children,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
    children: React.ReactNode;
  }) => (
    <select
      aria-label="Pessoa"
      value={value}
      disabled={disabled}
      onChange={(event) => onValueChange(event.target.value)}
    >
      <option value="">Escolher pessoa</option>
      {children}
    </select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  SelectItem: ({
    value,
    children,
  }: {
    value: string;
    children: React.ReactNode;
  }) => <option value={value}>{children}</option>,
}));

function renderControl(onAssign = jest.fn().mockResolvedValue(undefined)) {
  const { Wrapper } = createQueryWrapper();
  render(
    <Wrapper>
      <AssignStackControl stackName="Frontend" onAssign={onAssign} />
    </Wrapper>
  );
  return { onAssign };
}

describe('AssignStackControl', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (apiTryCatch.get as jest.Mock).mockResolvedValue({
      data: [
        { id: 'u2', name: 'Bruno', email: 'b@x.com', isActive: true },
        { id: 'u1', name: 'Ana', email: 'a@x.com', isActive: true },
        { id: 'u3', name: 'Caio', email: 'c@x.com', isActive: false },
      ],
    });
  });

  it('lista só as pessoas ativas, em ordem alfabética', async () => {
    renderControl();

    await screen.findByRole('option', { name: 'Ana' });
    expect(apiTryCatch.get).toHaveBeenCalledWith('/user-admin');
    expect(
      screen.getAllByRole('option').map((option) => option.textContent)
    ).toEqual(['Escolher pessoa', 'Ana', 'Bruno']);
  });

  it('só habilita Designar depois de escolher a pessoa', async () => {
    const user = userEvent.setup();
    const { onAssign } = renderControl();
    await screen.findByRole('option', { name: 'Ana' });

    const button = screen.getByRole('button', { name: 'Designar' });
    expect(button).toBeDisabled();

    await user.selectOptions(screen.getByLabelText('Pessoa'), 'u1');
    await user.click(button);

    expect(onAssign).toHaveBeenCalledWith('u1');
  });
});
