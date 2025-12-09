import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  console.log('🔗 HTTP Interceptor - Request URL:', req.url);
  
  // Token varsa header'a ekle
  const token = authService.getToken();
  console.log('🔑 HTTP Interceptor - Token:', token ? 'Token exists' : 'No token found');
  
  if (token) {
    console.log('✅ Adding Authorization header with token');
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('📋 Request headers:', req.headers.keys());
  } else {
    console.log('⚠️ No token found, proceeding without Authorization header');
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 Unauthorized - Token geçersiz veya yok
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/login']);
      }

      // 403 Forbidden - Yetki yok
      if (error.status === 403) {
        console.error('Erişim yetkiniz yok!');
      }

      return throwError(() => error);
    })
  );
};
