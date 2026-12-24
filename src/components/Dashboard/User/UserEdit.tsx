'use client';

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User } from '@/types/interface/user';
import { z } from 'zod';
import { optionalWebUrlSchema } from '@/lib/validations/web-url.schema';
import { bioSchema } from '@/lib/validations/bio.schema';

import { Input } from '@/components/ui/input';
import { InputField } from '@/components/ui/input-field';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/avatar';
import { toast } from 'sonner';
import Image from 'next/image';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { queryKeys } from '@/hooks/api/query-keys';
import {
  AVATAR_MAX_SIZE,
  AVATAR_MESSAGES,
  AVATAR_TYPES,
} from '@/lib/validations/avatar.schema';

const userEditFormSchema = z.object({
  name: z.string().min(1, 'O nome é obrigatório.'),
  email: z.email('Email inválido.'),
  password: z
    .string()
    .min(6, 'Senha deve ter pelo menos 6 caracteres.')
    .optional()
    .or(z.literal('')),
  avatar: z.url('URL inválida').optional().or(z.literal('')),
  linkedin: optionalWebUrlSchema,
  github: optionalWebUrlSchema,
  bio: bioSchema.optional(),
});

type UserEditFormValues = z.infer<typeof userEditFormSchema>;

async function uploadAvatar(file: File): Promise<string | undefined> {
  const formData = new FormData();
  formData.append('file', file);

  const { data: json } = await apiTryCatch.post('/upload/avatar', formData);
  return json?.data?.url;
}

function toFormValues(user: User): UserEditFormValues {
  return {
    name: user.name,
    email: user.email,
    password: '',
    avatar: user.avatar || '',
    linkedin: user.linkedin || '',
    github: user.github || '',
    bio: user.bio || '',
  };
}

interface UserEditProps {
  user: User;
}

export function UserEdit({ user }: UserEditProps) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserEditFormValues>({
    resolver: zodResolver(userEditFormSchema),
    defaultValues: toFormValues(user),
  });

  // O perfil pode abrir com dados do cache e receber os do banco logo depois.
  // Atualiza os campos que a pessoa não mexeu e mantém o que ela está editando.
  useEffect(() => {
    reset(toFormValues(user), { keepDirtyValues: true });
  }, [user, reset]);
  const savedAvatar = watch('avatar');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const avatarPreview = localPreview ?? savedAvatar;

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type)) {
      toast.error(AVATAR_MESSAGES.invalidType);
      return;
    }

    if (file.size > AVATAR_MAX_SIZE) {
      toast.error(AVATAR_MESSAGES.tooLarge);
      return;
    }

    setAvatarFile(file);
    setLocalPreview(URL.createObjectURL(file));
  }

  const onSubmit = async (values: UserEditFormValues) => {
    let avatar = values.avatar;

    if (avatarFile) {
      try {
        avatar = await uploadAvatar(avatarFile);
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Falha no upload do avatar'));
        return;
      }

      if (!avatar) {
        toast.error('Servidor não retornou a URL do avatar');
        return;
      }
    }

    try {
      await apiTryCatch.put(`/user/${user.id}`, { ...values, avatar });

      setValue('avatar', avatar ?? '');
      setAvatarFile(null);
      setLocalPreview(null);
      toast.success('Perfil atualizado com sucesso!');
      // Todas as telas que leem `useMe` passam a mostrar os dados novos.
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUser });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao atualizar usuário'));
    }
  };

  return (
    <Card className="rounded-2xl p-6 shadow-lg">
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col items-center gap-4">
            <Label htmlFor="avatar-upload" className="text-base font-semibold">
              Avatar
            </Label>

            {avatarPreview ? (
              <Image
                src={avatarPreview}
                alt="Avatar Preview"
                width={96}
                height={96}
                className="h-24 w-24 rounded-full border object-cover"
              />
            ) : (
              // Sem foto, as iniciais do nome salvo (#1211).
              <Avatar name={user.name} src={null} size="xl" />
            )}

            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => avatarInputRef.current?.click()}
            >
              Escolher imagem
            </Button>

            {avatarFile && (
              <p className="text-sm text-muted-foreground">
                A nova imagem será enviada ao salvar as alterações.
              </p>
            )}

            <Input
              ref={avatarInputRef}
              id="avatar-upload"
              type="file"
              accept={AVATAR_TYPES.join(',')}
              onChange={handleAvatarChange}
              disabled={isSubmitting}
              tabIndex={-1}
              aria-hidden
              className="hidden"
            />

            {errors.avatar && (
              <p className="text-sm text-destructive">
                {errors.avatar.message}
              </p>
            )}
          </div>

          <div>
            <Label>Nome</Label>
            <InputField {...register('name')} aria-invalid={!!errors.name} />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <Label>Email</Label>
              <InputField type="email" {...register('email')} />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label>Senha (opcional)</Label>
              <InputField type="password" {...register('password')} />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label>LinkedIn</Label>
              <InputField {...register('linkedin')} />
              {errors.linkedin && (
                <p className="text-sm text-destructive">
                  {errors.linkedin.message}
                </p>
              )}
            </div>
            <div>
              <Label>GitHub</Label>
              <InputField {...register('github')} />
              {errors.github && (
                <p className="text-sm text-destructive">
                  {errors.github.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label>Bio</Label>
            <Textarea {...register('bio')} className="min-h-[150px] resize-y" />
            {errors.bio && (
              <p className="text-sm text-destructive">{errors.bio.message}</p>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
