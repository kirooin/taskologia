import { CanActivateChildFn, Router } from '@angular/router';
import { AuthStore } from './auth-store';
import { inject } from '@angular/core';

export const authGuard: CanActivateChildFn = (childRoute, state) => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (authStore.isLoggedIn()) {
    return true
  }
  return router.createUrlTree(['/login'], {
    queryParams: {
      redirectUrl: state.url,
    },
  });
};
