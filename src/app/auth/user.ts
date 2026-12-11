export type User = {
  email: string;
  name: string;
  id: number;
};

export type LoginResponse = {
  token: string;
  refreshToken: string;
  user: User;
};

export type RefreshTokenResponse = {
  token: string;
  user: User;
};

export type LoginFormModel = {
  email: string;
  password: string;
};
