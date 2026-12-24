'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { optionalWebUrlSchema } from '@/lib/validations/web-url.schema';
import { bioSchema } from '@/lib/validations/bio.schema';
import { zodResolver } from '@hookform/resolvers/zod';

import { Input } from '@/components/ui/input';
import { InputField } from '@/components/ui/input-field';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { SkillTag } from '@/components/shared/SkillSelector';
import { Skill } from '@prisma/client';
import { toast } from 'sonner';
import { ROLES, Role } from '@/lib/roles';
import { ROLE_OPTIONS } from '@/lib/role-labels';
import Image from 'next/image';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import {
  AVATAR_MAX_SIZE,
  AVATAR_MESSAGES,
  AVATAR_TYPES,
} from '@/lib/validations/avatar.schema';

const userAdminSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.email('Email inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  linkedin: optionalWebUrlSchema,
  github: optionalWebUrlSchema,
  bio: bioSchema.optional(),
  role: z.enum(Object.values(ROLES) as [Role, ...Role[]]),
  skills: z.array(z.string()).optional(),
});

type FormValues = z.infer<typeof userAdminSchema>;

async function uploadAvatar(file: File, userId: string) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('userId', userId);

  const { data: json } = await apiTryCatch.post('/upload/avatar', formData);
  const url: string | undefined = json?.data?.url;
  if (!url) throw new Error('URL do avatar não retornada');
  return url;
}

export function UserAdminForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(userAdminSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      linkedin: '',
      github: '',
      bio: '',
      role: 'USER',
      skills: [],
    },
  });

  const selectedSkills = watch('skills');
  const selectedRole = watch('role');

  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const { data } = await apiTryCatch.get<Skill[]>('/skill');
        setSkills(data);
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erro ao carregar as skills.'));
      }
    };
    fetchSkills();
  }, []);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!AVATAR_TYPES.includes(file.type)) {
      toast.error(AVATAR_MESSAGES.invalidType);
      clearAvatar();
      return;
    }

    if (file.size > AVATAR_MAX_SIZE) {
      toast.error(AVATAR_MESSAGES.tooLarge);
      clearAvatar();
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  function clearAvatar() {
    setAvatarFile(null);
    setAvatarPreview(null);
    if (avatarInputRef.current) avatarInputRef.current.value = '';
  }

  const handleAddSkill = (skillId: string) => {
    const currentSkills = watch('skills') ?? [];
    if (!currentSkills.includes(skillId)) {
      setValue('skills', [...currentSkills, skillId]);
    }
  };

  const handleRemoveSkill = (skillId: string) => {
    const currentSkills = watch('skills') ?? [];
    setValue(
      'skills',
      currentSkills.filter((id) => id !== skillId)
    );
  };

  const availableSkills = skills.filter(
    (skill) => !selectedSkills?.includes(skill.id)
  );

  const onSubmit = async (data: FormValues) => {
    setLoading(true);

    try {
      const { data: created } = await apiTryCatch.post<{ id: string }>(
        '/user-admin',
        data
      );

      let avatarFailed = false;

      if (avatarFile) {
        try {
          const avatar = await uploadAvatar(avatarFile, created.id);
          const { name, email, linkedin, github, bio, role } = data;
          await apiTryCatch.put(`/user-admin/${created.id}`, {
            name,
            email,
            linkedin,
            github,
            bio,
            role,
            avatar,
          });
        } catch {
          avatarFailed = true;
        }
      }

      if (avatarFailed) {
        toast.error(
          'Usuário criado, mas o avatar não foi enviado. Tente novamente pela edição.'
        );
      } else {
        toast.success('Usuário criado com sucesso!');
      }
      reset();
      clearAvatar();
      router.refresh();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao cadastrar usuário.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto mt-1 max-w-4xl rounded-2xl p-6 shadow-lg">
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="new-user-name">Nome</Label>
            <InputField id="new-user-name" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="new-user-email">Email</Label>
              <InputField
                id="new-user-email"
                type="email"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-user-password">Senha</Label>
              <InputField
                id="new-user-password"
                type="password"
                autoComplete="new-password"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <Label>LinkedIn</Label>
              <InputField {...register('linkedin')} />
              {errors.linkedin && (
                <p className="text-xs text-destructive">
                  {errors.linkedin.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label>GitHub</Label>
              <InputField {...register('github')} />
              {errors.github && (
                <p className="text-xs text-destructive">
                  {errors.github.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <Label>Skills</Label>
            <Select onValueChange={handleAddSkill} value="">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione uma skill" />
              </SelectTrigger>
              <SelectContent>
                {availableSkills.map((skill) => (
                  <SelectItem key={skill.id} value={skill.id}>
                    {skill.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="mt-3 flex flex-wrap gap-2">
              {selectedSkills?.map((skillId) => {
                const skill = skills.find((s) => s.id === skillId);
                return (
                  <SkillTag
                    key={skillId}
                    id={skillId}
                    name={skill?.name || skillId}
                    onRemove={handleRemoveSkill}
                  />
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <Label>Bio</Label>
            <Textarea {...register('bio')} />
            {errors.bio && (
              <p className="text-sm text-destructive">{errors.bio.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="new-user-avatar">Avatar</Label>
              <Input
                ref={avatarInputRef}
                id="new-user-avatar"
                type="file"
                accept={AVATAR_TYPES.join(',')}
                onChange={handleAvatarChange}
              />

              {avatarPreview && (
                <Image
                  src={avatarPreview}
                  alt="Avatar Preview"
                  width={64}
                  height={64}
                  className="mt-2 h-16 w-16 rounded-full border object-cover"
                />
              )}
            </div>

            <div className="space-y-1">
              <Label>Perfil</Label>
              <Select
                value={selectedRole}
                onValueChange={(value: 'USER' | 'ADMIN' | 'MENTOR') =>
                  setValue('role', value)
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a permissão" />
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
                <p className="text-xs text-destructive">
                  {errors.role.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Cadastrando...' : 'Cadastrar Usuário'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
