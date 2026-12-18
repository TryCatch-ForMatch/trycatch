import { render, screen } from '@testing-library/react';
import { InfiniteCards } from '@/components/shared/InfiniteCards';

const items = ['Ana', 'Bruno'];

describe('InfiniteCards (#1097)', () => {
  it('mostra os itens sem caixa com rolagem própria', () => {
    render(
      <InfiniteCards<string>
        data={items}
        sentinelRef={() => {}}
        renderItem={(item) => <p>{item}</p>}
      />
    );

    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Bruno')).toBeInTheDocument();
    const list = screen.getByTestId('infinite-cards');
    expect(list).not.toHaveStyle({ overflowY: 'auto' });
    expect(list).toContainElement(screen.getByText('Ana'));
  });

  it('coloca o marcador depois do último item e o entrega ao sentinelRef', () => {
    const sentinelRef = jest.fn();

    render(
      <InfiniteCards<string>
        data={items}
        sentinelRef={sentinelRef}
        renderItem={(item) => <p>{item}</p>}
      />
    );

    const sentinel = screen.getByTestId('infinite-sentinel');
    expect(sentinelRef).toHaveBeenCalledWith(sentinel);
    expect(
      screen.getByText('Bruno').compareDocumentPosition(sentinel) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('anuncia o carregamento da próxima página', () => {
    render(
      <InfiniteCards<string>
        data={items}
        sentinelRef={() => {}}
        isFetchingNextPage
        renderItem={(item) => <p>{item}</p>}
      />
    );

    expect(
      screen.getByRole('status', { name: 'Carregando mais itens' })
    ).toBeInTheDocument();
  });
});
