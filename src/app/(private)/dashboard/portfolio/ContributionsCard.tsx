'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';
import { PenLine, Save, Trash } from 'lucide-react';
import {
  SettingsCard,
  SettingsCardHeader,
} from '@/components/ui/settings-card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmModal } from '@/components/ui/modal';
import { useContributions } from '@/hooks/api/useContributions';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import {
  CONTRIBUTION_MAX_LENGTH,
  contributionInputSchema,
  normalizeContributionText,
  type ContributionRequest,
} from '@/lib/validations/contribution.schema';
import type { MyProjectContribution } from '@/types/portfolio.types';

type SaveFn = (
  projectId: string,
  input: ContributionRequest
) => Promise<{ message?: string; data?: { text: string | null } | null }>;
type DeleteFn = (projectId: string) => Promise<{ message?: string }>;

function sameIds(a: string[], b: string[]) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

/**
 * Um projeto concluído: o texto sobre o que a pessoa fez e as tecnologias do
 * projeto em que ela trabalhou. Salva e apaga sozinho, fora do formulário do
 * portfólio.
 */
function ContributionForm({
  project,
  onSave,
  onDelete,
}: Readonly<{
  project: MyProjectContribution;
  onSave: SaveFn;
  onDelete: DeleteFn;
}>) {
  const id = useId();
  const textId = `${id}-text`;
  const errorId = `${id}-error`;

  const [text, setText] = useState(project.text ?? '');
  const [skillIds, setSkillIds] = useState(project.skillIds);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Os dados salvos podem mudar com a tela aberta (uma nova busca de
  // `/portfolio/me`). Quem não mexeu no formulário passa a ver os novos; quem
  // está editando mantém o que escreveu.
  const [saved, setSaved] = useState({
    text: project.text,
    skillIds: project.skillIds,
  });
  if (
    saved.text !== project.text ||
    !sameIds(saved.skillIds, project.skillIds)
  ) {
    const isPristine =
      text === (saved.text ?? '') && sameIds(skillIds, saved.skillIds);
    setSaved({ text: project.text, skillIds: project.skillIds });
    if (isPristine) {
      setText(project.text ?? '');
      setSkillIds(project.skillIds);
    }
  }

  // Uma tecnologia que saiu do projeto com a tela aberta some da lista e não
  // vai no salvamento: a API recusaria (INVALID_SKILL).
  const availableIds = new Set(project.availableSkills.map((s) => s.id));
  const selectedIds = skillIds.filter((skillId) => availableIds.has(skillId));

  const isDirty =
    text !== (project.text ?? '') || !sameIds(selectedIds, project.skillIds);
  const hasSaved = project.updatedAt !== null;

  const toggleSkill = (skillId: string, checked: boolean) =>
    setSkillIds((current) =>
      checked ? [...current, skillId] : current.filter((s) => s !== skillId)
    );

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    // A mesma regra da API: tamanho, caracteres aceitos e skills sem repetir.
    const parsed = contributionInputSchema.safeParse({
      text,
      skillIds: selectedIds,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Confira o texto.');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      // A API valida de novo: o texto vai como texto, vazio quando a pessoa
      // apagou, e não como o `null` que a validação daqui produz.
      const response = await onSave(project.projectId, {
        text: parsed.data.text ?? '',
        skillIds: parsed.data.skillIds,
      });
      // A API devolve o texto como ficou salvo, sem espaços nas pontas.
      setText(response.data?.text ?? '');
      setSkillIds(parsed.data.skillIds);
      toast.success(response.message ?? 'Contribuição salva.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Erro ao salvar a contribuição.'));
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    setConfirmDelete(false);
    setIsSaving(true);
    try {
      const response = await onDelete(project.projectId);
      setText('');
      setSkillIds([]);
      setError(null);
      toast.success(response.message ?? 'Contribuição apagada.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Erro ao apagar a contribuição.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <form
        onSubmit={save}
        aria-label={`Contribuição em ${project.projectName}`}
        className="flex flex-1 flex-col gap-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor={textId} className="text-sm font-medium">
              Sua contribuição
            </Label>
            <span className="text-xs text-muted-foreground tabular-nums">
              {normalizeContributionText(text).length}/{CONTRIBUTION_MAX_LENGTH}{' '}
              caracteres
            </span>
          </div>
          <Textarea
            id={textId}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              // O erro é do texto enviado; ao corrigir, ele sai.
              setError(null);
            }}
            disabled={isSaving}
            rows={3}
            placeholder="Ex.: Fiz as telas de login e cadastro e os testes delas."
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="resize-none"
          />
          {error && (
            <p id={errorId} className="text-xs leading-normal text-destructive">
              {error}
            </p>
          )}
        </div>

        {/* Desabilitado enquanto salva: a resposta substitui o formulário
            pelo que foi gravado. */}
        <fieldset className="space-y-2" disabled={isSaving}>
          <legend className="text-sm font-medium text-foreground">
            Em quais tecnologias você trabalhou?
          </legend>
          {project.availableSkills.length > 0 ? (
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {project.availableSkills.map((skill) => (
                <li key={skill.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={skillIds.includes(skill.id)}
                      onChange={(event) =>
                        toggleSkill(skill.id, event.target.checked)
                      }
                      className="size-4 accent-primary"
                    />
                    {skill.name}
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Este projeto não tem tecnologias cadastradas.
            </p>
          )}
        </fieldset>

        <div className="mt-auto flex flex-wrap justify-end gap-2">
          {hasSaved && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setConfirmDelete(true)}
              disabled={isSaving}
              className="text-destructive hover:text-destructive"
            >
              <Trash aria-hidden />
              Apagar
            </Button>
          )}
          <Button
            type="submit"
            variant="outline"
            disabled={isSaving || !isDirty}
          >
            <Save aria-hidden />
            {isSaving ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </form>

      {/* Fora do form: o diálogo não salva nada, só confirma o apagar. */}
      <ConfirmModal
        open={confirmDelete}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
        title="Apagar a contribuição?"
        description={`O texto e as tecnologias marcadas em ${project.projectName} saem do seu portfólio.`}
        confirmLabel="Apagar"
        destructive
      />
    </>
  );
}

/**
 * Cartão "Contribuição nos projetos" de Meu portfólio (#1194): em cada
 * projeto concluído, a pessoa conta o que fez e marca as tecnologias em que
 * trabalhou. O projeto em andamento aparece sem o espaço, com a explicação.
 */
export function ContributionsCard() {
  const { projects, isLoading, isError, saveContribution, deleteContribution } =
    useContributions();

  if (isLoading) return null;

  const completed = projects.filter((p) => p.status === 'CONCLUIDO');
  const inProgress = projects.filter((p) => p.status !== 'CONCLUIDO');

  return (
    <SettingsCard>
      <SettingsCardHeader
        icon={<PenLine />}
        title="Contribuição nos projetos"
        description="Conte o que você fez em cada projeto concluído. O texto aparece no cartão do projeto no seu portfólio. Cada projeto é salvo pelo próprio botão."
      />

      <div className="space-y-5 p-5">
        {isError ? (
          <p role="alert" className="text-sm text-destructive">
            Erro ao carregar os projetos.
          </p>
        ) : projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Quando você assumir uma stack em um projeto, ele aparece aqui.
          </p>
        ) : (
          <>
            {completed.length > 0 && (
              <ul
                aria-label="Projetos concluídos"
                className="grid gap-4 md:grid-cols-2"
              >
                {completed.map((project) => (
                  <li
                    key={project.projectId}
                    className="flex min-w-0 flex-col gap-3 rounded-lg border border-border p-4 [overflow-wrap:anywhere]"
                  >
                    <h3 className="text-sm font-medium text-foreground">
                      {project.projectName}
                    </h3>
                    <ContributionForm
                      project={project}
                      onSave={saveContribution}
                      onDelete={deleteContribution}
                    />
                  </li>
                ))}
              </ul>
            )}

            {/* Em andamento, só os nomes: o espaço abre na conclusão. */}
            {inProgress.length > 0 && (
              <div className="space-y-1 text-sm [overflow-wrap:anywhere]">
                <h3 className="font-medium text-foreground">Em andamento</h3>
                <ul
                  aria-label="Projetos em andamento"
                  className="flex flex-wrap gap-x-1 text-muted-foreground"
                >
                  {inProgress.map((project, index) => (
                    <li key={project.projectId}>
                      {project.projectName}
                      {index < inProgress.length - 1 && ','}
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground">
                  O espaço para contar o que você fez abre quando o projeto for
                  concluído.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </SettingsCard>
  );
}
