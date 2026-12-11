import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from './auth-store';
import { catchError, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const SKIT_AUTH = new HttpContextToken<boolean>(() => false);
//интерсептор срабатывает в момент каждого нашего запроса
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Если стоит флаг пропустить auth заголовок, то выполняем запрос без него
  if (req.context.get(SKIT_AUTH)) {
    return next(req);
  }

  // получаем все зависимости нужные нам для дальнешего кода
  const router = inject(Router);

  const authStore = inject(AuthStore);
  const token = authStore.accessToken();

  // Если у нас есть токен, то мы выполнеяем req.clone это запрос клонируем и вставляем туда заголовок с токеном нашим, если его нету то, то делаем запрос оставляем такой какой есть
  const request = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;
  // делаем next запрос и его можем использовать с rxJs и делаем к нему пайп, промежуточную обработку
  return next(request).pipe(
    //Если запрос не 401 (ошибка обновлении токена) то просто прокидываем ошибку и ничего не делаем
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }
    // Если ошибка обновлении токена, то мы делаем новый запрос на обновление токена, котрый мы тоже промежуточно обрабатываем делаем switchMap переклюячаемся на другой observable там делаем снова запрос, передаем наш рефреш токен, который был у нас
      return authStore.refreshAccessToken().pipe(
        switchMap((newToken) => {
          return next(
            req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            }),
          );
        }),
        // если произошла ошибка при обновлении токена, то прокидываем ее просто и переводим на страницу логин и завершаем сессию локально, удаляемс все из ls
        catchError((refreshError) => {
          authStore.clearSession();
          router.navigate(['/login']);
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
