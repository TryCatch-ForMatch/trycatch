'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Award, ExternalLink, Pencil, Plus, Trash } from 'lucide-react';
import {
  SettingsCard,
  SettingsCardHeader,
} from '@/components/ui/settings-card';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmModal, Modal, ModalClose } from '@/components/ui/modal';
import { useCertificates } from '@/hooks/api/useCertificates';
import {
  certificateSchema,
  type CertificateFormData,
} from '@/lib/validations/certificate.schema';
import type { PortfolioCertificate } from '@/types/portfolio.types';

const EMPTY_CERTIFICATE: Partial<CertificateFormData> = {
  title: '',
  issuer: '',
  date: '',
  url: '',
  description: '',
};

/** Só dígitos, no máximo 6, com a barra depois do mês: `MM/AAAA`. */
function maskMonthYear(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 6);
  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
}

function toFormValues(
  certificate: PortfolioCertificate
): Partial<CertificateFormData> {
  return {
    title: certificate.title,
    issuer: certificate.issuer,
    date: certificate.date,
    url: certificate.url ?? '',
    description: certificate.description ?? '',
  };
}

export function CertificatesCard() {
  const {
    certificates,
    isLoading,
    isError,
    createCertificate,
    updateCertificate,
    deleteCertificate,
  } = useCertificates();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // Certificado em edição; `null` quando a modal é de um certificado novo.
  const [editing, setEditing] = useState<PortfolioCertificate | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CertificateFormData>({
    resolver: zodResolver(certificateSchema),
    defaultValues: EMPTY_CERTIFICATE,
  });

  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      reset(EMPTY_CERTIFICATE);
      setEditing(null);
    }
  };

  const openNew = () => {
    setEditing(null);
    reset(EMPTY_CERTIFICATE);
    setIsDialogOpen(true);
  };

  const openEdit = (certificate: PortfolioCertificate) => {
    setEditing(certificate);
    reset(toFormValues(certificate));
    setIsDialogOpen(true);
  };

  const submitLabel = editing ? 'Salvar' : 'Adicionar';
  const isEmpty = !isLoading && !isError && certificates.length === 0;

  const onSubmit = async (values: CertificateFormData) => {
    const saved = editing
      ? await updateCertificate(editing.id, values)
      : await createCertificate(values);
    if (saved) handleOpenChange(false);
  };

  const confirmDelete = async () => {
    const id = pendingDeleteId;
    if (!id) return;
    setPendingDeleteId(null);
    await deleteCertificate(id);
  };

  return (
    <SettingsCard>
      <SettingsCardHeader
        icon={<Award />}
        title="Certificados"
        description="Cursos e certificações exibidos no seu portfólio"
      />

      <div className="space-y-3 p-5">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : isError ? (
          <p role="alert" className="text-sm text-destructive">
            Erro ao carregar certificados.
          </p>
        ) : isEmpty ? null : (
          <ul className="space-y-3">
            {certificates.map((cert) => (
              <li
                key={cert.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-border p-4"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    {cert.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {cert.issuer} · {cert.date}
                  </p>
                  {cert.description && (
                    <p className="line-clamp-2 pt-1 text-xs text-muted-foreground">
                      {cert.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 gap-1">
                  {cert.url && (
                    <Button variant="ghost" size="icon" asChild>
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir certificado ${cert.title}`}
                      >
                        <ExternalLink aria-hidden />
                      </a>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(cert)}
                    aria-label={`Editar certificado ${cert.title}`}
                  >
                    <Pencil aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setPendingDeleteId(cert.id)}
                    aria-label={`Remover certificado ${cert.title}`}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div
          className={`flex flex-wrap items-center gap-3 ${isEmpty ? 'justify-between' : 'justify-end'}`}
        >
          {isEmpty && (
            <p className="text-sm leading-normal text-muted-foreground">
              Nenhum certificado cadastrado.
            </p>
          )}
          <Button type="button" variant="outline" onClick={openNew}>
            <Plus aria-hidden />
            Adicionar certificado
          </Button>
        </div>
      </div>

      <Modal
        title={editing ? 'Editar certificado' : 'Novo certificado'}
        description={
          editing
            ? 'Corrija os dados do curso ou da certificação.'
            : 'Informe os dados do curso ou da certificação.'
        }
        open={isDialogOpen}
        onOpenChange={handleOpenChange}
        footer={
          <>
            <ModalClose asChild>
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </ModalClose>
            <Button
              type="submit"
              form="certificate-form"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Salvando...' : submitLabel}
            </Button>
          </>
        }
      >
        <form
          id="certificate-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <InputField
            label="Título"
            placeholder="Ex.: React Avançado"
            error={errors.title?.message}
            {...register('title')}
          />
          <InputField
            label="Emissor"
            placeholder="Ex.: Alura, Udemy, AWS"
            error={errors.issuer?.message}
            {...register('issuer')}
          />

          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <InputField
                label="Data de conclusão (mês e ano)"
                placeholder="MM/AAAA"
                inputMode="numeric"
                autoComplete="off"
                maxLength={7}
                error={errors.date?.message}
                name={field.name}
                ref={field.ref}
                value={field.value ?? ''}
                onBlur={field.onBlur}
                onChange={(event) =>
                  field.onChange(maskMonthYear(event.target.value))
                }
              />
            )}
          />

          <InputField
            label="Link do certificado (opcional)"
            type="url"
            placeholder="https://..."
            error={errors.url?.message}
            {...register('url')}
          />

          <div>
            <Label
              htmlFor="certificate-description"
              className="mb-1 block leading-5"
            >
              Descrição (opcional)
            </Label>
            <Textarea
              id="certificate-description"
              rows={3}
              className="resize-none"
              aria-invalid={!!errors.description}
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-destructive" role="alert">
                {errors.description.message}
              </p>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmModal
        destructive
        open={pendingDeleteId !== null}
        title="Remover certificado"
        description="Deseja realmente remover este certificado?"
        confirmLabel="Remover"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </SettingsCard>
  );
}
