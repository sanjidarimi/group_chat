import { z } from 'zod';

export const typingPayloadSchema = z.object({
  groupId: z.string().trim().min(1, 'Group ID is required'),
});

export type TypingPayload = z.infer<typeof typingPayloadSchema>;
