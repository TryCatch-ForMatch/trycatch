'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { UserEdit, DeleteAccountButton } from '@/components/Dashboard/User';
import { useMe } from '@/hooks/api/useMe';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';

export default function ProfilePage() {
  const { user, error } = useMe();
  const errorMessage = error
    ? getApiErrorMessage(error, 'Erro ao buscar usuário')
    : null;

  useEffect(() => {
    if (errorMessage) toast.error(errorMessage);
  }, [errorMessage]);

  // Com dados em mãos, uma nova busca que falhou não tira o formulário da
  // tela: o erro aparece só no aviso, e o que a pessoa digitou é mantido.
  if (!user) {
    return errorMessage ? (
      <p className="text-destructive">{errorMessage}</p>
    ) : (
      <p>Carregando perfil...</p>
    );
  }

  return (
    <div className="relative mx-auto mt-6 max-w-md md:max-w-2xl lg:max-w-4xl">
      <DeleteAccountButton userId={user.id} />

      <h1 className="mb-4 text-2xl font-bold">Meu Perfil</h1>
      <UserEdit user={user} />
    </div>
  );
}
