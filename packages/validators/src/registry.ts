import { z } from 'zod';

const registryLinkFields = {
  display_name: z.string().min(1).max(100),
  url: z.string().url('Must be a valid URL'),
  sort_order: z.number().int().min(0),
};

export const registryLinkSchema = z.object({
  ...registryLinkFields,
  sort_order: registryLinkFields.sort_order.default(0),
});

/** PATCH body: only the fields sent are validated and returned (no defaults). */
export const updateRegistryLinkSchema = z.object(registryLinkFields).partial();

export type RegistryLinkInput = z.infer<typeof registryLinkSchema>;
