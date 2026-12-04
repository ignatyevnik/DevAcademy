import type { AuthUser, Role } from './auth-db';

export type AuthMode = 'offline' | 'local' | 'server';

export type { AuthUser, Role };

export interface AuthApi {
  mode: AuthMode;
  user: AuthUser | null;
  ready: boolean;
  needsSetup: boolean;
  dbError: string | null;
  login: (username: string, password: string) => Promise<void>;
  setupAdmin: (username: string, password: string) => Promise<void>;
  createUser: (username: string, password: string, role: Role) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
  listUsers: () => Promise<AuthUser[]>;
  logout: () => void;
}
