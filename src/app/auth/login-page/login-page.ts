import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { passwordNameValidatorSignal } from './login-validation';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { LoginFormModel } from '../user';
import { AuthStore } from '../auth-store';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [ReactiveFormsModule, FormRoot, FormField],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
  standalone: true,
})
export class LoginPage {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  loginModel = signal<LoginFormModel>({
    email: '',
    password: '',
  });

  loginForm = form(
    this.loginModel,
    (schemaPath) => {
      required(schemaPath.email, { message: 'Введите email' });
      email(schemaPath.email, { message: 'Введите корректный email' });

      required(schemaPath.password, { message: 'Введите пароль' });
      minLength(schemaPath.password, 6, { message: 'Пароль должен содержать минимум 6 символов' });
      passwordNameValidatorSignal(schemaPath.password);
    },
    {
      submission: {
        action: async (field) => {
          try {
            const { email, password } = this.loginModel();
            await firstValueFrom(this.authStore.login(email, password));
            const redirectUrl = this.route.snapshot.queryParamMap.get('redirectUrl') || 'tasks';
            await this.router.navigateByUrl(redirectUrl);
            return;
          } catch (e) {
            return {
              kind: 'login-error',
              message: 'Неверный email или пароль',
              field: field,
            };
          }
        },
      },
    },
  );
}
