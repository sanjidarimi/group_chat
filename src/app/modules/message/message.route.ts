import { Router } from 'express';
import auth from '../../middlewares/auth.js';
import requireGroupMember from '../../middlewares/group_role.js';
import RequestValidator from '../../middlewares/request_validator.js';
import { MessageController } from './message.controller.js';
import { createMessageSchema, updateMessageSchema } from './message.validation.js';

const messageRoute = Router();

messageRoute.post(
  '/:groupId/messages',
  auth(),
  requireGroupMember(),
  RequestValidator(createMessageSchema),
  MessageController.createMessage,
);
messageRoute.get(
  '/:groupId/messages',
  auth(),
  requireGroupMember(),
  MessageController.getGroupMessages,
);
messageRoute.patch(
  '/:groupId/messages/:messageId',
  auth(),
  requireGroupMember(),
  RequestValidator(updateMessageSchema),
  MessageController.updateMessage,
);
messageRoute.delete(
  '/:groupId/messages/:messageId',
  auth(),
  requireGroupMember(),
  MessageController.deleteMessage,
);

export default messageRoute;
