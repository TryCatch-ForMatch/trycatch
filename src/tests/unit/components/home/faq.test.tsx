import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FAQ from '@/components/layout/Home/Faq';

// As respostas não podem prometer o que a plataforma não faz: a entrada é por
// convite e nem todo projeto tem mentor.
describe('FAQ da Home', () => {
  async function openAnswer(question: RegExp) {
    const user = userEvent.setup();
    render(<FAQ />);
    // A pergunta aparece no layout de celular e no de desktop.
    await user.click(screen.getAllByRole('button', { name: question })[0]);
  }

  it('apresenta a comunidade gratuita e cita o feedback no portfólio', async () => {
    await openAnswer(/preciso pagar/i);

    expect(screen.getAllByText(/comunidade gratuita/i).length).toBeGreaterThan(
      0
    );
    expect(screen.getAllByText(/portfólio/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/profissionais/i)).not.toBeInTheDocument();
  });

  it('diz que a entrada é por convite', async () => {
    await openAnswer(/quem pode participar/i);

    expect(screen.getAllByText(/por convite/i).length).toBeGreaterThan(0);
  });

  it('não promete mentoria em todo projeto', async () => {
    await openAnswer(/mentoria/i);

    expect(
      screen.getAllByText(/nem todo projeto conta com ela/i).length
    ).toBeGreaterThan(0);
  });
});
