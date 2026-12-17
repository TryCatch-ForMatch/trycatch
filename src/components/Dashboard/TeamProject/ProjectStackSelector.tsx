'use client';

import { useEffect, useMemo, useState } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { X } from 'lucide-react';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';

interface Stack {
  id: string;
  name: string;
}

interface StackItem {
  // Vaga do projeto (`ProjectStack.id`): null quando é nova.
  id?: string | null;
  stackId: string;
}

// Quem assumiu cada vaga, pelo id da vaga. Guarda a stack original para não
// mostrar a pessoa se a stack da vaga for trocada (a troca libera a vaga).
export type StackAssignments = Record<
  string,
  { stackId: string; label: string }
>;

export function ProjectStackSelector({
  stackAssignments = {},
}: Readonly<{ stackAssignments?: StackAssignments }>) {
  const { control, setValue, watch } = useFormContext();
  const watchedStacks = watch('stacks');
  const stacks: StackItem[] = useMemo(
    () => watchedStacks || [],
    [watchedStacks]
  );

  const [availableStacks, setAvailableStacks] = useState<Stack[]>([]);

  useEffect(() => {
    const fetchStacks = async () => {
      try {
        const { data } = await apiTryCatch.get<Stack[]>('/tech-stack');
        setAvailableStacks(data || []);
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Erro ao carregar stacks.'));
      }
    };
    void fetchStacks();
  }, []);

  useEffect(() => {
    if (stacks.length === 0) {
      setValue('stacks', [{ id: null, stackId: '' }]);
    }
  }, [stacks, setValue]);

  const addStack = () => {
    setValue('stacks', [...stacks, { id: null, stackId: '' }]);
  };

  const removeStack = (index: number) => {
    const newStacks = [...stacks];
    newStacks.splice(index, 1);
    setValue('stacks', newStacks);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between rounded-xl border border-border bg-muted/70 px-3 py-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Stacks do projeto
          </p>
          <p className="text-xs text-muted-foreground">
            Cada stack é uma vaga na equipe do projeto.
          </p>
        </div>
        <Button type="button" onClick={addStack}>
          + Adicionar
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {stacks.map((stack, index) => {
          const assignment = stack.id ? stackAssignments[stack.id] : undefined;
          const assignedLabel =
            assignment && assignment.stackId === stack.stackId
              ? assignment.label
              : '';

          return (
            <div
              key={index}
              className="flex flex-col gap-2 rounded-xl border border-border bg-white p-3 shadow-sm"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <Controller
                    control={control}
                    name={`stacks.${index}.stackId`}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(val) => field.onChange(val)}
                      >
                        <SelectTrigger className="h-11 w-full rounded-xl border border-border bg-white shadow-sm">
                          <SelectValue placeholder="Selecione a stack..." />
                        </SelectTrigger>
                        <SelectContent>
                          {availableStacks.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removeStack(index)}
                    aria-label="Remover stack"
                    className="rounded-full text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X aria-hidden />
                  </Button>
                </div>
              </div>

              {assignedLabel ? (
                <span className="text-[10px] leading-4 text-muted-foreground">
                  {assignedLabel}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
