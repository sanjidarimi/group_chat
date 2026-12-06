import { z } from 'zod';

export const messageContentSchema = z
  .string()
  .trim()
  .min(1, 'Message content cannot be empty')
  .max(1000, 'Message content must not exceed 1000 characters');

export const createMessageSchema = z.object({
  content: messageContentSchema,
});

export const updateMessageSchema = createMessageSchema;

export const sendMessagePayloadSchema = z.object({
  groupId: z.string().trim().min(1, 'Group ID is required'),
  content: messageContentSchema,
});

export const getGroupMessagesQuerySchema = z.object({
  cursor: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val : undefined)),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;
export type SendMessagePayload = z.infer<typeof sendMessagePayloadSchema>;
export type GetGroupMessagesQuery = z.infer<typeof getGroupMessagesQuerySchema>;
