import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const availabilitySlotSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startTime: z.string().regex(timeRegex),
  endTime: z.string().regex(timeRegex),
});

export const userAvailabilitySchema = z.object({
  availabilities: z.array(availabilitySlotSchema),
  skills: z.array(z.string()).optional(),
});

export const userAvailabilityFormSchema = z.object({
  skills: z.array(z.string(), {
    error: 'Selecione ao menos uma skill',
  }),
  availabilities: z
    .array(availabilitySlotSchema)
    .min(1, 'Selecione pelo menos um dia com horário'),
});

export const userAvailabilityUpdateSchema = z.object({
  skills: z.array(z.string()).optional(),
  weekday: z.number().int().min(0).max(6).optional(),
  startTime: z.string().regex(timeRegex, 'Formato inválido (HH:MM)').optional(),
  endTime: z.string().regex(timeRegex, 'Formato inválido (HH:MM)').optional(),
});

export type UserAvailabilityInput = z.infer<typeof userAvailabilitySchema>;
export type UserAvailabilityFormData = z.infer<
  typeof userAvailabilityFormSchema
>;
export type UserAvailabilityUpdateInput = z.infer<
  typeof userAvailabilityUpdateSchema
>;
