import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { loginSchema, registerStudentSchema } from '../validators/auth.validator.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const result = await AuthService.login(validatedData);

    return res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: result,
    });
  } catch (error: any) {
    const isDatabaseUnavailable = /Can't reach database server|PrismaClientInitializationError/i.test(
      error?.message || ''
    );
    return res.status(400).json({
      status: 'fail',
      message: isDatabaseUnavailable
        ? 'try again ma'
        : error.message || 'Login failed',
    });
  }
};

export const registerStudent = async (req: Request, res: Response) => {
  try {
    const validatedData = registerStudentSchema.parse(req.body);
    const result = await AuthService.registerStudent(validatedData);
    return res.status(201).json({ status: 'success', message: 'Student registered successfully', data: result });
  } catch (error: any) {
    const message = error.message || 'Registration failed';
    return res.status(message.includes('already registered') ? 409 : 400).json({ status: 'fail', message });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized' });
    }

    const userProfile = await AuthService.getUserProfile(req.user.userId);

    return res.status(200).json({
      status: 'success',
      data: { user: userProfile },
    });
  } catch (error: any) {
    return res.status(404).json({
      status: 'fail',
      message: error.message || 'User profile not found',
    });
  }
};

export const logout = async (req: Request, res: Response) => {
  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully',
  });
};
