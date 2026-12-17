'use client';

import { useCallback, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { InputField } from '@/components/ui/input-field';
import { Switch } from '@/components/ui/switch';
import { Moon } from 'lucide-react';

import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { IAvailability } from '@/types/interface/IAvailability';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import {
  userAvailabilityFormSchema,
  type UserAvailabilityFormData,
} from '@/lib/validations/availability.schema';

const weekdays = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
];

type UserAvailabilityResponse = {
  skills: { id: string }[];
  availability: IAvailability[];
};

export function UserAvailability() {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserAvailabilityFormData>({
    resolver: zodResolver(userAvailabilityFormSchema),
    defaultValues: {
      availabilities: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'availabilities',
  });

  // Busca os horários salvos e preenche o formulário. Roda ao abrir a página e
  // depois de salvar, para a tela mostrar o que ficou gravado.
  const loadAvailability = useCallback(async () => {
    try {
      const { data } = await apiTryCatch.get<UserAvailabilityResponse>(
        '/user-availability/me'
      );

      reset({
        availabilities: (data.availability ?? []).map((availability) => ({
          weekday: availability.weekday,
          startTime: availability.startTime,
          endTime: availability.endTime,
        })),
      });
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Erro ao carregar disponibilidade do usuário')
      );
    }
  }, [reset]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const onToggleWeekday = (dayIndex: number, checked: boolean) => {
    const idx = fields.findIndex((field) => field.weekday === dayIndex);

    if (checked && idx === -1) {
      append({ weekday: dayIndex, startTime: '', endTime: '' });
    }

    if (!checked && idx >= 0) {
      remove(idx);
    }
  };

  const onSubmit = async (data: UserAvailabilityFormData) => {
    try {
      await apiTryCatch.post('/user-availability', data);

      toast.success('Configurações salvas com sucesso!');
      await loadAvailability();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erro ao salvar configurações'));
    }
  };

  return (
    <Card className="mx-auto mt-6 rounded-2xl p-6 shadow-lg">
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <h2 className="text-sm leading-none font-semibold">
              Disponibilidade de horários
            </h2>

            <div className="mt-6 flex flex-col gap-2">
              {weekdays.map((day, i) => {
                const field = fields.find((f) => f.weekday === i);
                const index = field ? fields.indexOf(field) : -1;
                const slotErrors = errors.availabilities?.[index];
                const slotError =
                  slotErrors?.startTime?.message ??
                  slotErrors?.endTime?.message;

                return (
                  <div
                    key={i}
                    className="grid grid-cols-[160px_1fr] items-center gap-6 rounded-lg p-3"
                  >
                    <Label className="flex items-center gap-4">
                      <Switch
                        checked={!!field}
                        onCheckedChange={(checked) =>
                          onToggleWeekday(i, checked)
                        }
                      />
                      {day}
                    </Label>

                    {field ? (
                      <div>
                        <div className="flex gap-6">
                          <InputField
                            type="time"
                            aria-label={`Início em ${day}`}
                            aria-invalid={!!slotErrors?.startTime}
                            {...register(`availabilities.${index}.startTime`)}
                          />
                          <InputField
                            type="time"
                            aria-label={`Fim em ${day}`}
                            aria-invalid={!!slotErrors?.endTime}
                            {...register(`availabilities.${index}.endTime`)}
                          />
                        </div>
                        {slotError && (
                          <p
                            role="alert"
                            className="mt-1 text-sm text-destructive"
                          >
                            {slotError} em {day}.
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="flex gap-2 text-sm text-muted-foreground">
                        <Moon aria-hidden /> Indisponível
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {errors.availabilities?.message && (
              <p role="alert" className="text-sm text-destructive">
                {errors.availabilities.message}
              </p>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Salvando...' : 'Salvar'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
