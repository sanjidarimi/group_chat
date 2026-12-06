import catchAsync from '../../utils/catch_async.js';
import manageResponse from '../../utils/manage_response.js';
import { GroupService } from './group.service.js';

const createGroup = catchAsync(async (req, res) => {
  const result = await GroupService.createGroupInDb(req);
  manageResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Group created successfully',
    data: result,
  });
});

const listGroups = catchAsync(async (req, res) => {
  const result = await GroupService.listUserGroupsFromDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Groups retrieved successfully',
    data: result,
  });
});

const getGroupById = catchAsync(async (req, res) => {
  const result = await GroupService.getGroupByIdFromDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Group details retrieved successfully',
    data: result,
  });
});

const joinGroup = catchAsync(async (req, res) => {
  const result = await GroupService.joinGroupInDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Joined group successfully',
    data: result,
  });
});

const renameGroup = catchAsync(async (req, res) => {
  const result = await GroupService.renameGroupInDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Group renamed successfully',
    data: result,
  });
});

const deleteGroup = catchAsync(async (req, res) => {
  const result = await GroupService.deleteGroupFromDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Group deleted successfully',
    data: result,
  });
});

const leaveGroup = catchAsync(async (req, res) => {
  const result = await GroupService.leaveGroupInDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Left group successfully',
    data: result,
  });
});

const transferAdmin = catchAsync(async (req, res) => {
  const result = await GroupService.transferAdminInDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Admin role transferred successfully',
    data: result,
  });
});

const removeMember = catchAsync(async (req, res) => {
  const result = await GroupService.removeMemberFromDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Member removed successfully',
    data: result,
  });
});

export const GroupController = {
  createGroup,
  listGroups,
  getGroupById,
  joinGroup,
  renameGroup,
  deleteGroup,
  leaveGroup,
  transferAdmin,
  removeMember,
};
