'use client';

import {
  Award,
  Code,
  ExternalLink,
  Eye,
  FolderCheck,
  Globe,
  GlobeLock,
  Link,
  Mail,
  MessageSquareQuote,
  Save,
  Sparkles,
  User,
} from 'lucide-react';
import {
  SettingsCard,
  SettingsCardHeader,
} from '@/components/ui/settings-card';
import { ToggleField } from '@/components/ui/toggle-field';
import { FormField } from '@/components/ui/form-field';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group';
import { PortfolioPageSkeleton } from '@/components/Dashboard/Portfolio/PortfolioPageSkeleton';
import { usePortfolioSettings } from '@/hooks/api/usePortfolioSettings';
import { SkillSelector } from '@/components/shared/SkillSelector';
import { CertificatesCard } from './CertificatesCard';
import { ContributionsCard } from './ContributionsCard';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { HEADLINE_MAX_LENGTH } from '@/lib/validations/headline.schema';
import { USERNAME_MAX_LENGTH } from '@/lib/validations/username.schema';

export default function DashboardPortfolioClient() {
  const {
    form,
    username,
    isLoading,
    isError,
    error,
    refetch,
    isSaving,
    onSubmit,
  } = usePortfolioSettings();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = form;

  const portfolioPublic = watch('portfolioPublic');
  const selectedSkills: string[] = watch('skills') || [];

  if (isLoading) return <PortfolioPageSkeleton />;
  if (isError) {
    return (
      <div role="alert" className="space-y-4 p-6">
        <p className="text-sm text-destructive">
          {getApiErrorMessage(error, 'Erro ao carregar portfólio.')}
        </p>
        <Button variant="outline" onClick={() => refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }
  const setToggle =
    (
      field:
        | 'portfolioPublic'
        | 'showEmail'
        | 'showGithub'
        | 'showLinkedin'
        | 'showProjects'
        | 'showCertificates'
        | 'showFeedback'
    ) =>
    (value: boolean) =>
      setValue(field, value, { shouldDirty: true });

  const typedUsername = watch('userName') ?? '';
  const isChangingUsername =
    username !== null && typedUsername.trim() !== username;

  const portfolioPath = username ? `/portfolio/${username}` : null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-6 lg:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4 sm:items-center">
        <div className="space-y-1">
          <h1 className="text-3xl leading-tight font-semibold text-foreground md:text-4xl">
            Meu portfólio
          </h1>
          <p className="text-base leading-normal text-muted-foreground">
            Configure o que aparece no seu portfólio público
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {portfolioPath && (
            <Button variant="outline" asChild>
              <a href={portfolioPath} target="_blank" rel="noopener noreferrer">
                Ver portfólio
                <ExternalLink aria-hidden />
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </Button>
          )}

          <Button
            type="submit"
            form="portfolio-form"
            disabled={isSaving || !isDirty}
          >
            <Save aria-hidden />
            {isSaving ? 'Salvando...' : 'Salvar alterações'}
          </Button>
        </div>
      </header>

      {/* Conteúdo à esquerda; o que fica visível à direita (#1006). */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Os cartões de Certificados e de Contribuição ficam fora deste
              form: cada um tem forms próprios. Form dentro de form não é
              válido no HTML, e o submit da modal de Certificados atravessaria
              o portal do React até este. */}
          <form
            id="portfolio-form"
            aria-label="Dados do portfólio"
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-6"
          >
            <SettingsCard>
              <SettingsCardHeader icon={<User />} title="Dados pessoais" />

              <div className="space-y-4 py-4">
                <FormField
                  label="Nome de usuário"
                  htmlFor="portfolio-username"
                  error={errors.userName?.message}
                  errorId="portfolio-username-error"
                  hint={`${typedUsername.length}/${USERNAME_MAX_LENGTH} caracteres`}
                >
                  <InputGroup>
                    <InputGroupAddon>
                      <InputGroupText>/portfolio/</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="portfolio-username"
                      {...register('userName')}
                      aria-invalid={Boolean(errors.userName)}
                      aria-describedby={
                        errors.userName
                          ? 'portfolio-username-help portfolio-username-error'
                          : 'portfolio-username-help'
                      }
                      autoCapitalize="none"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="seu-nome"
                    />
                  </InputGroup>
                  <p
                    id="portfolio-username-help"
                    aria-live="polite"
                    className="text-xs leading-normal text-muted-foreground"
                  >
                    {isChangingUsername
                      ? `Ao salvar, o link ${portfolioPath} deixa de funcionar e o nome fica livre para outra pessoa.`
                      : 'É o endereço do seu portfólio público. Use letras minúsculas, números e hífens.'}
                  </p>
                </FormField>

                <FormField
                  label="Título profissional"
                  htmlFor="portfolio-headline"
                  error={errors.headline?.message}
                  hint={`${watch('headline')?.length ?? 0}/${HEADLINE_MAX_LENGTH} caracteres`}
                >
                  <Input
                    id="portfolio-headline"
                    {...register('headline')}
                    aria-invalid={Boolean(errors.headline)}
                    placeholder="Ex.: Desenvolvedora Frontend · React e TypeScript"
                  />
                </FormField>

                <FormField
                  label="Bio"
                  htmlFor="portfolio-bio"
                  error={errors.bio?.message}
                  hint={`${watch('bio')?.length ?? 0}/500 caracteres`}
                >
                  <Textarea
                    id="portfolio-bio"
                    {...register('bio')}
                    rows={3}
                    placeholder="Conte um pouco sobre você..."
                    className="resize-none"
                  />
                </FormField>

                <FormField
                  label="GitHub"
                  htmlFor="portfolio-github"
                  error={errors.github?.message}
                >
                  <InputGroup>
                    <InputGroupAddon>
                      <Code aria-hidden className="h-4 w-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="portfolio-github"
                      {...register('github')}
                      type="url"
                      placeholder="https://github.com/seu-usuario"
                    />
                  </InputGroup>
                </FormField>

                <FormField
                  label="LinkedIn"
                  htmlFor="portfolio-linkedin"
                  error={errors.linkedin?.message}
                >
                  <InputGroup>
                    <InputGroupAddon>
                      <Link aria-hidden className="h-4 w-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="portfolio-linkedin"
                      {...register('linkedin')}
                      type="url"
                      placeholder="https://linkedin.com/in/seu-usuario"
                    />
                  </InputGroup>
                </FormField>
              </div>
            </SettingsCard>

            <SettingsCard>
              <SettingsCardHeader
                icon={<Sparkles />}
                title="Skills"
                description="Tecnologias exibidas no seu portfólio"
              />

              <div className="p-5">
                <SkillSelector
                  layout="pills"
                  label="Buscar skills"
                  selectedSkills={selectedSkills}
                  errorMessage={errors.skills?.message}
                  onAddSkill={(skillId) =>
                    setValue('skills', [...selectedSkills, skillId], {
                      shouldDirty: true,
                    })
                  }
                  onRemoveSkill={(skillId) =>
                    setValue(
                      'skills',
                      selectedSkills.filter((id) => id !== skillId),
                      { shouldDirty: true }
                    )
                  }
                />
              </div>
            </SettingsCard>
          </form>

          <CertificatesCard />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <SettingsCard>
            <SettingsCardHeader
              icon={portfolioPublic ? <Globe /> : <GlobeLock />}
              title="Visibilidade do portfólio"
              description={
                portfolioPublic
                  ? 'Seu portfólio está público e pode ser acessado por qualquer pessoa'
                  : 'Seu portfólio está privado — apenas você pode vê-lo'
              }
            />
            <ToggleField
              label="Portfólio público"
              description={
                portfolioPath ? (
                  <>
                    Permite acesso via{' '}
                    <code className="font-mono text-primary">
                      {portfolioPath}
                    </code>
                  </>
                ) : (
                  'Permite acesso pelo seu endereço público'
                )
              }
              checked={portfolioPublic}
              onChange={setToggle('portfolioPublic')}
            />
          </SettingsCard>

          <SettingsCard>
            <SettingsCardHeader
              icon={<Eye />}
              title="O que exibir no portfólio"
              description="Campos desativados ficam ocultos para visitantes"
            />

            <div className="divide-y divide-border">
              <ToggleField
                icon={<Mail />}
                label="E-mail"
                description="Exibir seu e-mail de contato"
                checked={watch('showEmail')}
                onChange={setToggle('showEmail')}
              />
              <ToggleField
                icon={<Code />}
                label="GitHub"
                description="Exibir link do GitHub"
                checked={watch('showGithub')}
                onChange={setToggle('showGithub')}
              />
              <ToggleField
                icon={<Link />}
                label="LinkedIn"
                description="Exibir link do LinkedIn"
                checked={watch('showLinkedin')}
                onChange={setToggle('showLinkedin')}
              />
              <ToggleField
                icon={<FolderCheck />}
                label="Projetos concluídos"
                description="Exibir projetos que você participou"
                checked={watch('showProjects')}
                onChange={setToggle('showProjects')}
              />
              <ToggleField
                icon={<Award />}
                label="Certificados"
                description="Exibir seus certificados"
                checked={watch('showCertificates')}
                onChange={setToggle('showCertificates')}
              />
              <ToggleField
                icon={<MessageSquareQuote />}
                label="Feedback recebido"
                description="Exibir o que as equipes reconhecem e escreveram sobre você"
                checked={watch('showFeedback')}
                onChange={setToggle('showFeedback')}
              />
            </div>
          </SettingsCard>
        </div>
      </div>

      {/* Na largura toda, abaixo da grade: a lista cresce com os projetos e,
          numa das colunas, deixaria um vazio grande ao lado (#1194). */}
      <ContributionsCard />
    </div>
  );
}
