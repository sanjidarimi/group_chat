import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().trim().min(1, 'Group name is required'),
});

export const joinGroupSchema = z.object({
  inviteCode: z.string().trim().min(1, 'Invite code is required'),
});

export const renameGroupSchema = createGroupSchema;

export const transferAdminSchema = z.object({
  userId: z.string().trim().min(1, 'Target userId is required'),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type JoinGroupInput = z.infer<typeof joinGroupSchema>;
export type RenameGroupInput = z.infer<typeof renameGroupSchema>;
export type TransferAdminInput = z.infer<typeof transferAdminSchema>;
