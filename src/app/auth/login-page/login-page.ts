import { Component, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { passwordNameValidatorSignal } from './login-validation';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';

type loginData = {
  email: string;
  password: string;
};

@Component({
  imports: [ReactiveFormsModule, FormRoot, FormField],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
  standalone: true,
})
export class LoginPage {
  loginModel = signal<loginData>({
    email: '',
    password: '',
  });

  loginForm = form(
    this.loginModel,
    (schemaPath) => {
      required(schemaPath.email, { message: 'Введите email' });
      email(schemaPath.email, { message: 'Введите корректный email' });

      required(schemaPath.password, { message: 'Введите пароль' });
      minLength(schemaPath.password, 6, { message: 'Пароль должен быть больше 6 символов' });
      passwordNameValidatorSignal(schemaPath.password);
    },
    {
      submission: {
        action: async (field) => {
          if (this.loginForm().invalid()) {
            this.loginForm().touched();
            return;
          }
          console.log(this.loginForm().value());
        },
      },
    },
  );
}
