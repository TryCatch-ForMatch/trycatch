'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { InputField } from '@/components/ui/input-field';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateInvite, useSendInvite } from '@/hooks/api/useInvites';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { formatDateTime } from '@/lib/format-date-time';
import { Mail } from 'lucide-react';
import { ROLE_OPTIONS } from '@/lib/role-labels';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const inviteSchema = z.object({
  email: z.email('E-mail inválido'),
  role: z.enum(['USER', 'ADMIN', 'MENTOR']),
});

type InviteSchema = z.infer<typeof inviteSchema>;

export function InviteForm() {
  const { createInvite, isCreating } = useCreateInvite();
  const { sendInvite, isSending } = useSendInvite();
  const [createdInvite, setCreatedInvite] = useState<{
    id: string;
    code: string;
    sentAt: string | null;
  } | null>(null);

  const form = useForm<InviteSchema>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: '',
      role: 'USER',
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = form;

  const role = watch('role');

  const onSubmit = async (data: InviteSchema) => {
    try {
      const invite = await createInvite(data);
      setCreatedInvite({ id: invite.id, code: invite.code, sentAt: null });
      toast.success('Código de convite gerado!');
      reset();
    } catch (error) {
      console.error('Erro ao enviar convite:', error);
      toast.error('Erro na requisição. Tente novamente.');
    }
  };

  const handleSend = async () => {
    if (!createdInvite) return;

    try {
      const sent = await sendInvite(createdInvite.id);
      // Outro convite pode ter sido criado durante o envio.
      setCreatedInvite((current) =>
        current?.id === sent.id ? { ...current, sentAt: sent.sentAt } : current
      );
      toast.success('Convite enviado por e-mail!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao enviar o convite.'));
    }
  };

  const copyToClipboard = async () => {
    if (!createdInvite) return;

    try {
      await navigator.clipboard.writeText(createdInvite.code);
      toast.success('Código copiado!');
    } catch {
      toast.error('Não foi possível copiar o código.');
    }
  };

  return (
    <div className="mt-4 w-full rounded-2xl bg-white p-6 shadow-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="email">E-mail do convidado</Label>
          <InputField
            id="email"
            type="email"
            placeholder="nome@email.com"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <Label htmlFor="role">Perfil</Label>
          <Select
            value={role}
            onValueChange={(value) =>
              setValue('role', value as 'USER' | 'ADMIN' | 'MENTOR')
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>

            <SelectContent>
              {ROLE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {errors.role && (
            <p className="text-xs text-destructive">{errors.role.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isCreating} className="w-full">
          {isCreating ? 'Enviando...' : 'Criar Convite'}
        </Button>
      </form>

      {createdInvite && (
        <div className="mt-6 rounded-xl border bg-muted p-4">
          <p className="mb-2 text-sm font-medium">Código de convite criado:</p>

          <div className="flex items-center gap-2">
            <span className="flex-1 rounded-md border bg-white px-3 py-2 font-mono text-lg tracking-wide">
              {createdInvite.code}
            </span>

            <Button onClick={copyToClipboard} variant="secondary">
              Copiar
            </Button>
          </div>

          <div className="mt-3" aria-live="polite">
            {createdInvite.sentAt ? (
              <p className="text-sm text-muted-foreground">
                Convite enviado por e-mail em{' '}
                {formatDateTime(createdInvite.sentAt)}.
              </p>
            ) : (
              <Button
                type="button"
                onClick={handleSend}
                disabled={isSending(createdInvite.id)}
                className="w-full"
              >
                <Mail aria-hidden />
                {isSending(createdInvite.id)
                  ? 'Enviando e-mail...'
                  : 'Enviar convite por e-mail'}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
