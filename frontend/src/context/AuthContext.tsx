import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types/auth';
import { loginApi, logoutApi, registerStudentApi, StudentRegistrationInput } from '../api/auth.api';
import { apiClient } from '../api/axios';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLocationSaved: boolean;
  login: (registrationNo: string, password: string) => Promise<void>;
  register: (input: StudentRegistrationInput) => Promise<void>;
  updateHostelLocation: (blockName: string, roomNum: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeUser = (user: any): User => {
  const rawName = user.name || user.fullName || '';
  const upperName = rawName ? rawName.toUpperCase() : rawName;
  return {
    ...user,
    name: upperName,
    fullName: user.fullName ? user.fullName.toUpperCase() : upperName,
    role: user.role || user.roleName || 'STUDENT',
    roleName: user.roleName || user.role || 'STUDENT',
  };
};

export function getStudentMedicalAttributes(_email?: string) {
  return { bloodGroup: 'Not recorded', knownAllergies: 'Not recorded', registrationNo: 'Not recorded' };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('vithealth_token');

    // Do not restore the legacy demo session after enabling real student auth.
    if (!token || token.startsWith('mock-jwt-token-')) {
      localStorage.removeItem('vithealth_user');
      localStorage.removeItem('vithealth_token');
      localStorage.removeItem('vhealth_user');
      localStorage.removeItem('vhealth_token');
      localStorage.removeItem('demoUserRole');
      return null;
    }

    const saved = localStorage.getItem('vithealth_user');
    try { return saved ? normalizeUser(JSON.parse(saved)) : null; } catch { return null; }
  });
  const [token, setToken] = useState<string | null>(() => {
    const savedToken = localStorage.getItem('vithealth_token');
    return savedToken?.startsWith('mock-jwt-token-') ? null : savedToken;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && token) {
      localStorage.setItem('vithealth_user', JSON.stringify(user));
      localStorage.setItem('vithealth_token', token);
    }
  }, [user, token]);

  const applySession = (response: any) => {
    const nextUser = normalizeUser(response.data.user);
    setUser(nextUser);
    setToken(response.data.token);
  };

  const login = async (registrationNo: string, password: string) => {
    setIsLoading(true);
    try { applySession(await loginApi(registrationNo.trim(), password)); }
    finally { setIsLoading(false); }
  };

  const register = async (input: StudentRegistrationInput) => {
    setIsLoading(true);
    try { applySession(await registerStudentApi({ ...input, registrationNo: input.registrationNo.trim() })); }
    finally { setIsLoading(false); }
  };

  const updateHostelLocation = (blockName: string, roomNum: string) => {
    if (!user?.studentProfile) return;
    const floorNum = Number.parseInt(roomNum.replace(/\D/g, '').charAt(0), 10) || 1;
    const updatedUser = {
      ...user,
      studentProfile: { ...user.studentProfile, room: { roomNum, floor: { floorNum, block: { name: blockName } } } },
    };
    setUser(updatedUser);
    apiClient.patch('/users/location', { blockName, roomNum }).catch(() => {});
  };

  const logout = () => {
    logoutApi().catch(() => {});
    setUser(null);
    setToken(null);
    localStorage.removeItem('vithealth_user');
    localStorage.removeItem('vithealth_token');
  };

  return <AuthContext.Provider value={{ user, token, isAuthenticated: Boolean(user && token), isLoading, isLocationSaved: Boolean(user?.studentProfile?.room?.roomNum), login, register, updateHostelLocation, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
