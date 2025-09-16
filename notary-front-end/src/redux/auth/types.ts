export interface AuthState {
  initURL: string;
  accessToken?: string | null;
  error?: string;
  isSigningIn: boolean;
  isSigningUp: boolean;
  isSigningOut: boolean;
  isResettingPassword: boolean;
  expires?: number | null;
  isGettingToken: boolean;
}

export interface IAuthPayload {
  accessToken: string;
  expires: number;
}
