// src/services/authService.ts
import api from './headerApi';
import LookupService from './lookupService';


export interface LoginResponse {
  token: string;
  role: string;
  username: string;
  id: number | string;
}

const STORAGE_KEYS = {
  token: 'token',
  role: 'role',
  username: 'username',
  id: 'id',
};

const AuthService = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    try {
      const response = await api.post('/auth/login', { username, password });
      const { token, user } = response.data.data;

      AuthService.setAuthData({
        token,
        role: user.role,
        username: user.username,
        id: user.id,
      });

      // ✅ Fetch & cache lookup tables after login
      await LookupService.getLookups();

      return { token, role: user.role, username: user.username, id: user.id };
    } catch (error) {
      AuthService.clearAuthData();
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      AuthService.clearAuthData();
      LookupService.clearCache();
      window.location.href = "/login"; 
    }
  },

  setAuthData: (data: LoginResponse) => {
    sessionStorage.setItem(STORAGE_KEYS.token, data.token);
    sessionStorage.setItem(STORAGE_KEYS.role, data.role);
    sessionStorage.setItem(STORAGE_KEYS.username, data.username);
    sessionStorage.setItem(STORAGE_KEYS.id, String(data.id));
  },

  clearAuthData: () => {
    Object.values(STORAGE_KEYS).forEach((key) => sessionStorage.removeItem(key));
  },

  getAuthData: (): LoginResponse => ({
    token: sessionStorage.getItem(STORAGE_KEYS.token) || '',
    role: sessionStorage.getItem(STORAGE_KEYS.role) || '',
    username: sessionStorage.getItem(STORAGE_KEYS.username) || '',
    id: sessionStorage.getItem(STORAGE_KEYS.id) || '',
  }),

  isAuthenticated: () => {
    const { token, role } = AuthService.getAuthData();
    return !!(token && role);
  },
};

export default AuthService;
