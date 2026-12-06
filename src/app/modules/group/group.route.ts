import { Router } from 'express';
import auth from '../../middlewares/auth.js';
import requireGroupMember from '../../middlewares/group_role.js';
import RequestValidator from '../../middlewares/request_validator.js';
import { GroupController } from './group.controller.js';
import {
  createGroupSchema,
  joinGroupSchema,
  renameGroupSchema,
  transferAdminSchema,
} from './group.validation.js';

const groupRoute = Router();

groupRoute.post('/', auth(), RequestValidator(createGroupSchema), GroupController.createGroup);
groupRoute.post('/join', auth(), RequestValidator(joinGroupSchema), GroupController.joinGroup);
groupRoute.get('/', auth(), GroupController.listGroups);
groupRoute.get('/:groupId', auth(), requireGroupMember(), GroupController.getGroupById);
groupRoute.patch(
  '/:groupId',
  auth(),
  requireGroupMember('ADMIN'),
  RequestValidator(renameGroupSchema),
  GroupController.renameGroup,
);
groupRoute.delete('/:groupId', auth(), requireGroupMember('ADMIN'), GroupController.deleteGroup);
groupRoute.post('/:groupId/leave', auth(), requireGroupMember(), GroupController.leaveGroup);
groupRoute.patch(
  '/:groupId/admin',
  auth(),
  requireGroupMember('ADMIN'),
  RequestValidator(transferAdminSchema),
  GroupController.transferAdmin,
);
groupRoute.delete(
  '/:groupId/members/:userId',
  auth(),
  requireGroupMember('ADMIN'),
  GroupController.removeMember,
);
export default groupRoute;
