import {
  createEventSchema,
  registryLinkSchema,
  scheduleItemSchema,
  updateEventSchema,
  updateRegistryLinkSchema,
  updateScheduleItemSchema,
} from '@saas/validators';
import { describe, expect, it } from 'vitest';

// Zod 4 applies `.default()` inside optional fields, so a `.partial()` of a create schema
// would fill unsent fields with defaults and reset them on every PATCH. The update
// schemas must only return the fields that were sent.
describe('update schemas do not inject defaults', () => {
  it('updateEventSchema returns only the sent fields', () => {
    expect(updateEventSchema.parse({ title: 'New title' })).toEqual({ title: 'New title' });
  });

  it('updateEventSchema still validates the fields it receives', () => {
    expect(updateEventSchema.safeParse({ song_requests_per_guest: 50 }).success).toBe(false);
    expect(updateEventSchema.parse({ status: 'archived' })).toEqual({ status: 'archived' });
  });

  it('updateRegistryLinkSchema returns only the sent fields', () => {
    expect(updateRegistryLinkSchema.parse({ display_name: 'Gifts' })).toEqual({ display_name: 'Gifts' });
  });

  it('updateScheduleItemSchema returns only the sent fields', () => {
    expect(updateScheduleItemSchema.parse({ title: 'Dinner' })).toEqual({ title: 'Dinner' });
  });
});

describe('create schemas still apply defaults', () => {
  it('createEventSchema fills in event defaults', () => {
    expect(createEventSchema.parse({ title: 'Party', event_type: 'birthday' })).toMatchObject({
      theme_id: 'theme1',
      address_visible: 'after_rsvp',
      song_requests_enabled: true,
      song_requests_per_guest: 5,
      song_voting_enabled: false,
      registry_enabled: true,
    });
  });

  it('registry links and schedule items default sort_order to 0', () => {
    expect(registryLinkSchema.parse({ display_name: 'Gifts', url: 'https://example.com' }).sort_order).toBe(0);
    expect(scheduleItemSchema.parse({ start_time: '18:00', title: 'Dinner' }).sort_order).toBe(0);
  });
});
