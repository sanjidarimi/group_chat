import { io } from '../../lib/socket.js';
import catchAsync from '../../utils/catch_async.js';
import manageResponse from '../../utils/manage_response.js';
import { MessageService } from './message.service.js';
import { emitMessageDeleted, emitMessageNew, emitMessageUpdated } from './message.socket.js';

const createMessage = catchAsync(async (req, res) => {
  const result = await MessageService.createMessageFromRequest(req);
  if (io) {
    emitMessageNew(io, result);
  }
  manageResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Message created successfully',
    data: result,
  });
});

const getGroupMessages = catchAsync(async (req, res) => {
  const result = await MessageService.getGroupMessagesFromDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Messages retrieved successfully',
    data: result,
  });
});

const updateMessage = catchAsync(async (req, res) => {
  const result = await MessageService.updateMessageInDb(req);
  if (io) {
    emitMessageUpdated(io, result);
  }
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Message updated successfully',
    data: result,
  });
});

const deleteMessage = catchAsync(async (req, res) => {
  const result = await MessageService.deleteMessageFromDb(req);
  if (io) {
    emitMessageDeleted(io, result);
  }
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Message deleted successfully',
    data: null,
  });
});

export const MessageController = {
  createMessage,
  getGroupMessages,
  updateMessage,
  deleteMessage,
};
