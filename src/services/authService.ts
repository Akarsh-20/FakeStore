import axiosInstance from './axiosInstance';
import type { LoginCredentials, AuthResponse } from '../types/auth.types';

export const loginUser = async (credentials: LoginCredentials): Promise<string> => {
  try {
    const response = await axiosInstance.post<AuthResponse>('/auth/login', credentials);
    return response.data.token;
  } catch (error) {
    throw new Error('Invalid username or password');
  }
};
