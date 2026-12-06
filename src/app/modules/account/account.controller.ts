import catchAsync from '../../utils/catch_async.js';
import manageResponse from '../../utils/manage_response.js';
import { AccountService } from './account.service.js';

const create_account = catchAsync(async (req, res) => {
  const result = await AccountService.createAccountIntoDb(req);
  manageResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Account created successfully',
    data: result,
  });
});

const register = catchAsync(async (req, res) => {
  const result = await AccountService.createAccountIntoDb(req);
  manageResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Account created successfully',
    data: result,
  });
});

const login = catchAsync(async (req, res) => {
  const result = await AccountService.loginIntoDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Login successful',
    data: result,
  });
});

const getMe = catchAsync(async (req, res) => {
  const result = await AccountService.getMeFromDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Profile retrieved successfully',
    data: result,
  });
});

const changePassword = catchAsync(async (req, res) => {
  const result = await AccountService.changePasswordInDb(req);
  manageResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Password changed successfully',
    data: result,
  });
});

export const AccountController = {
  create_account,
  register,
  login,
  getMe,
  changePassword,
};
