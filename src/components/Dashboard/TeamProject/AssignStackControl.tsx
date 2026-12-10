'use client';

import { useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import type { BasicUser } from '@/types/interface/user';

type AdminUser = BasicUser & { isActive?: boolean };

interface AssignStackControlProps {
  readonly stackName: string;
  readonly onAssign: (userId: string) => Promise<void>;
}

/**
 * Só para o ADMIN (#1010): escolhe uma pessoa ativa e designa a stack livre.
 * As regras (stack livre, projeto não concluído) continuam na API.
 */
export function AssignStackControl({
  stackName,
  onAssign,
}: AssignStackControlProps) {
  const selectId = useId();
  const [userId, setUserId] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  const { data: users = [], isPending } = useQuery({
    queryKey: queryKeys.adminUsers.all,
    queryFn: async () =>
      (await apiTryCatch.get<AdminUser[]>('/user-admin')).data ?? [],
  });

  const activeUsers = users
    .filter((user) => user.isActive !== false)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const handleAssign = async () => {
    if (!userId) return;
    setIsAssigning(true);
    try {
      await onAssign(userId);
      setUserId('');
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={selectId} className="sr-only">
        Pessoa para a stack {stackName}
      </label>
      <Select value={userId} onValueChange={setUserId} disabled={isPending}>
        <SelectTrigger id={selectId} size="sm" className="h-8 w-48 text-xs">
          <SelectValue
            placeholder={isPending ? 'Carregando...' : 'Escolher pessoa'}
          />
        </SelectTrigger>
        <SelectContent>
          {activeUsers.map((user) => (
            <SelectItem key={user.id} value={user.id}>
              {user.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-8 px-3 text-xs"
        disabled={!userId || isAssigning}
        onClick={handleAssign}
      >
        {isAssigning ? 'Designando...' : 'Designar'}
      </Button>
    </div>
  );
}
