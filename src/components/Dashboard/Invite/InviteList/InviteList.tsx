'use client';

import { ConfirmModal } from '@/components/ui/modal';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Check, Mail, Pencil, RotateCw, Trash, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Invite } from '@/types/interface/invite';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getRoleLabel, ROLE_OPTIONS } from '@/lib/role-labels';
import { useInvites, useSendInvite } from '@/hooks/api/useInvites';
import { formatDateTime } from '@/lib/format-date-time';

const editInviteSchema = z.object({
  email: z.email('Email inválido'),
  role: z.enum(['USER', 'ADMIN', 'MENTOR']),
});

type EditInviteForm = z.infer<typeof editInviteSchema>;

function sendLabel(invite: Invite, sending: boolean) {
  if (sending) return 'Enviando...';
  return invite.sentAt ? 'Reenviar' : 'Enviar';
}

export function InviteList() {
  const { invites, isLoading, error, updateInvite, deleteInvite } =
    useInvites();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingResendId, setPendingResendId] = useState<string | null>(null);
  const { sendInvite, isSending } = useSendInvite();

  const pendingResend = invites.find(
    (invite) => invite.id === pendingResendId && !invite.used && invite.sentAt
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditInviteForm>({
    resolver: zodResolver(editInviteSchema),
    defaultValues: { email: '', role: 'USER' },
  });

  const handleEdit = (invite: Invite) => {
    setEditingId(invite.id);
    reset({ email: invite.email, role: invite.role });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    reset({ email: '' });
  };

  const onSaveEdit = async (data: EditInviteForm) => {
    if (!editingId) return;
    try {
      await updateInvite(editingId, { email: data.email, role: data.role });
      setEditingId(null);
      reset({ email: '' });
      toast.success('Convite atualizado com sucesso!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao atualizar convite.'));
    }
  };

  const confirmDelete = async () => {
    const id = pendingDeleteId;
    if (!id) return;
    setPendingDeleteId(null);

    try {
      await deleteInvite(id);
      toast.success('Convite deletado com sucesso!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao deletar convite.'));
    }
  };

  const send = async (id: string) => {
    try {
      await sendInvite(id);
      toast.success('Convite enviado por e-mail!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao enviar o convite.'));
    }
  };

  const handleSend = (invite: Invite) => {
    if (invite.sentAt) {
      setPendingResendId(invite.id);
      return;
    }
    void send(invite.id);
  };

  const confirmResend = () => {
    if (!pendingResend) return;
    setPendingResendId(null);
    void send(pendingResend.id);
  };

  return (
    <CardContent className="mx-auto mt-6 max-w-4xl rounded-2xl shadow-md">
      <div className="space-y-4 p-6">
        <h2 className="text-xl font-semibold">Lista de Convites</h2>

        {isLoading && (
          <p className="text-sm text-muted-foreground">
            Carregando convites...
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {getApiErrorMessage(error, 'Erro ao carregar convites.')}
          </p>
        )}

        {!isLoading && !error && invites.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Nenhum convite encontrado.
          </p>
        )}

        {invites.map((invite) => {
          const isEditing = editingId === invite.id;
          return (
            <div
              key={invite.id}
              className="flex flex-col gap-3 p-4 shadow-sm md:flex-row md:items-center md:justify-between"
            >
              {isEditing ? (
                <form
                  onSubmit={handleSubmit(onSaveEdit)}
                  className="flex w-full flex-col gap-2 md:flex-row md:items-center md:gap-4"
                >
                  <div className="flex flex-col md:w-1/2">
                    <Label
                      htmlFor={`invite-email-${invite.id}`}
                      className="text-muted-foreground"
                    >
                      Email
                    </Label>
                    <InputField
                      id={`invite-email-${invite.id}`}
                      {...register('email')}
                      className="mt-1 w-full"
                      type="email"
                      placeholder="email@exemplo.com"
                      error={errors.email?.message}
                    />
                  </div>

                  <div className="flex flex-col md:w-1/3">
                    <Label
                      htmlFor={`invite-role-${invite.id}`}
                      className="text-muted-foreground"
                    >
                      Perfil
                    </Label>
                    <Controller
                      name="role"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id={`invite-role-${invite.id}`}
                            className="mt-1 w-full"
                          >
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLE_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  <div className="mt-2 flex gap-2 md:mt-0">
                    <Button
                      size="sm"
                      type="submit"
                      className="flex items-center gap-1"
                      disabled={isSubmitting}
                    >
                      <Check aria-hidden size={14} /> Salvar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancelEdit}
                      className="flex items-center gap-1"
                      type="button"
                    >
                      <X aria-hidden size={14} /> Cancelar
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-col">
                    <div className="flex flex-row justify-between gap-4">
                      <span className="truncate font-medium">
                        {invite.email}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Perfil: {getRoleLabel(invite.role)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Usado: {invite.used ? 'Sim' : 'Não'}
                      </span>
                    </div>

                    <span className="text-sm text-muted-foreground">
                      Código: {invite.code}
                    </span>

                    <span className="text-sm text-muted-foreground">
                      {invite.sentAt
                        ? `Enviado em ${formatDateTime(invite.sentAt)}`
                        : 'Não enviado'}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 md:mt-0">
                    {!invite.used && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSend(invite)}
                        disabled={isSending(invite.id)}
                        className="flex items-center gap-1"
                      >
                        {invite.sentAt ? (
                          <RotateCw aria-hidden size={14} />
                        ) : (
                          <Mail aria-hidden size={14} />
                        )}
                        {sendLabel(invite, isSending(invite.id))}
                        <span className="sr-only">
                          {' '}
                          convite para {invite.email}
                        </span>
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(invite)}
                      className="flex items-center gap-1"
                    >
                      <Pencil aria-hidden size={14} /> Editar
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setPendingDeleteId(invite.id)}
                      className="flex items-center gap-1"
                    >
                      <Trash aria-hidden size={14} /> Deletar
                    </Button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={pendingResend !== undefined}
        title="Reenviar convite"
        description={
          pendingResend?.sentAt
            ? `O convite já foi enviado em ${formatDateTime(pendingResend.sentAt)}. Enviar de novo?`
            : ''
        }
        confirmLabel="Enviar de novo"
        onConfirm={confirmResend}
        onCancel={() => setPendingResendId(null)}
      />

      <ConfirmModal
        destructive
        open={pendingDeleteId !== null}
        title="Deletar convite"
        description="Deseja realmente deletar este convite?"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </CardContent>
  );
}
