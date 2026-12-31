import { fireEvent, render, screen } from '@testing-library/react';
import { SkillChip } from '@/components/ui/skill-chip';
import { SkillIcon } from '@/components/ui/skill-icon';

describe('SkillChip (#1252)', () => {
  it('com ícone, o nome é lido uma vez só', () => {
    render(<SkillChip name="React" iconUrl="/react.svg" />);

    expect(screen.getByRole('presentation')).toHaveAttribute('alt', '');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getAllByText('React')).toHaveLength(1);
  });

  it('quando a imagem falha, sobra só o nome, sem pílula duplicada', () => {
    render(<SkillChip name="React" iconUrl="/react.svg" />);

    fireEvent.error(screen.getByRole('presentation'));

    expect(screen.queryByRole('presentation')).not.toBeInTheDocument();
    expect(screen.getAllByText('React')).toHaveLength(1);
  });
});

describe('SkillIcon sozinho, como no cartão de /portfolios', () => {
  it('tem o nome como texto alternativo e o mostra quando a imagem falha', () => {
    render(<SkillIcon src="/react.svg" name="React" />);

    fireEvent.error(screen.getByRole('img', { name: 'React' }));

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
  });
});
