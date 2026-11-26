import { apiClient } from './axios';
import { AuthResponse, User } from '../types/auth';

export type StudentRegistrationInput = {
  registrationNo: string;
  fullName: string;
  blockName: string;
  roomNum: string;
  password: string;
};

export const loginApi = async (registrationNo: string, password: string): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', { registrationNo, password });
  return response.data;
};

export const registerStudentApi = async (input: StudentRegistrationInput): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/register', input);
  return response.data;
};

export const getMeApi = async (): Promise<{ status: string; data: { user: User } }> => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

export const logoutApi = async (): Promise<void> => {
  await apiClient.post('/auth/logout');
};
