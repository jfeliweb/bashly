import { z } from 'zod';

export const eventTypeSchema = z.enum([
  'sweet16',
  'quinceanera',
  'anniversary',
  'graduation',
  'reunion',
  'birthday',
  'custom',
]);

// Field definitions without defaults. Zod 4 applies `.default()` even inside optional
// fields, so update (PATCH) schemas must be built from these: a `.partial()` of a schema
// with defaults would reset unsent fields to their defaults on every update.
const eventFields = {
  title: z.string().min(1).max(100),
  event_type: eventTypeSchema,
  description: z.string().max(500).optional(),
  event_date: z.coerce.date().optional(),
  event_end: z.coerce.date().optional(),
  doors_open_at: z.coerce.date().optional(),
  venue_name: z.string().max(200).optional(),
  venue_address: z.string().max(300).optional(),
  venue_notes: z.string().max(500).optional(),
  dress_code: z.string().max(200).optional(),
  welcome_message: z.string().max(1000).optional(),
  max_capacity: z.number().int().positive().optional(),
  rsvp_deadline: z.coerce.date().optional(),
  theme_id: z.enum(['theme1', 'theme2', 'theme3', 'theme4', 'theme5']),
  address_visible: z.enum(['always', 'after_rsvp']),
  contact_enabled: z.boolean().optional(),
  contact_form_visible: z.enum(['always', 'after_rsvp']).optional(),
  contact_phone: z.string().max(20).nullable().optional(),
  contact_phone_visible: z.enum(['always', 'after_rsvp']).optional(),
  song_requests_enabled: z.boolean(),
  song_requests_per_guest: z.number().int().min(0).max(20),
  song_voting_enabled: z.boolean(),
  registry_enabled: z.boolean(),
  private_notes: z.string().max(2000).optional(),
  cover_image_url: z.string().url().optional().or(z.literal('')).transform(v => v || undefined),
  cover_image_key: z.string().optional(),
  status: z.enum(['draft', 'published']).optional(),
};

export const createEventSchema = z.object({
  ...eventFields,
  theme_id: eventFields.theme_id.default('theme1'),
  address_visible: eventFields.address_visible.default('after_rsvp'),
  song_requests_enabled: eventFields.song_requests_enabled.default(true),
  song_requests_per_guest: eventFields.song_requests_per_guest.default(5),
  song_voting_enabled: eventFields.song_voting_enabled.default(false),
  registry_enabled: eventFields.registry_enabled.default(true),
});

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .extend({ status: z.enum(['draft', 'published', 'completed', 'cancelled', 'archived']).optional() });

const scheduleItemFields = {
  start_time: z.string().min(1).max(20),
  title: z.string().min(1).max(200),
  note: z.string().max(500).optional(),
  sort_order: z.number().int().min(0),
};

export const scheduleItemSchema = z.object({
  ...scheduleItemFields,
  sort_order: scheduleItemFields.sort_order.default(0),
});

/** PATCH body: only the fields sent are validated and returned (no defaults). */
export const updateScheduleItemSchema = z.object(scheduleItemFields).partial();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type ScheduleItemInput = z.infer<typeof scheduleItemSchema>;
