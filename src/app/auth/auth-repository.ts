import { Service } from '@angular/core';
import { LoginResponse } from './user';

@Service()
export class AuthRepository {
  login(email: string, password: string): LoginResponse | null {
    if (email === 'admin@test.com' && password === '123456') {
      return {
        token: 'fake-auth-token',
        user: {
          email: 'admin@test.com',
          name: 'Администратор'
        },
      };
    }
    return null;
  }
}
