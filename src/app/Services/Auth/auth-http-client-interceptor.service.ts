import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, EMPTY, filter, finalize, map, Observable, switchMap, take, throwError } from 'rxjs';
import { SecurityService } from './security.service';

import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { EncryptionService } from '../Encryption/encryption.service';
import { LoginService } from '../Login/login.service';
import { StorageSecurity } from '../../utils/storage-security.util';

@Injectable({
  providedIn: 'root'
})
export class AuthHttpClientInterceptorService implements HttpInterceptor {

  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(private Security: SecurityService, private router: Router, private encryption: EncryptionService, private loginService: LoginService) { }
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    let jwt: string | null = this.Security.GetToken();
    let authRequest: HttpRequest<any>;
    if (req.url.includes('losolivosmedellin.co'))
      return next.handle(req);
    else if (jwt != "" && jwt != null) {

      if (jwt && !req.url.toLowerCase().includes('refreshtoken')) {
        authRequest = req.clone({
          setHeaders: { Authorization: "Bearer " + jwt }
        });
      } else {
        authRequest = req.clone({});
      }
    }
    else
      authRequest = req.clone({});

    const skipError = req.url.includes('skipErrorHandling=true');
    const rawError = req.url.includes('rawError=true');

    // Helper para desencriptar respuestas exitosas (incluyendo reintentos)
    const decryptResponse = (event: HttpEvent<any>): HttpEvent<any> => {
      if (event instanceof HttpResponse && event.body?.payload) {
        const body = this.encryption.decrypt(event.body.payload);
        return event.clone({ body });
      }
      return event;
    };

    return next.handle(authRequest).pipe(
      map(event => decryptResponse(event)),

      catchError((err: any) => {
        if (err.status == 401) {
          const esRefresh = req.url.toLowerCase().includes('refreshtoken');

          // 1. Si el propio endpoint de refresh devolvió 401
          if (esRefresh) {
            this.isRefreshing = false;
            this.refreshTokenSubject.next(null);
            this.Security.GoLogin();

            Swal.fire({
              title: 'Advertencia',
              html: 'Su sesión ha caducado.',
              icon: 'warning',
              confirmButtonText: 'Aceptar',
              confirmButtonColor: 'rgb(13,165,80)',
              allowOutsideClick: false,
              allowEscapeKey: false,
            });

            return throwError(() => err);
          }

          // 2. Si otra petición ya está renovando el token, esperamos
          if (this.isRefreshing) {
            return this.refreshTokenSubject.pipe(
              filter(token => token !== null),
              take(1),
              switchMap(token => {
                const retryRequest = req.clone({
                  setHeaders: { Authorization: `Bearer ${token}` }
                });
                // Desencriptamos también la respuesta del reintento
                return next.handle(retryRequest).pipe(
                  map(event => decryptResponse(event))
                );
              })
            );
          }

          const refreshToken = this.Security.GetRefreshToken();
          if (!refreshToken) {
            this.Security.GoLogin();
            return throwError(() => err);
          }

          this.isRefreshing = true;
          this.refreshTokenSubject.next(null);

          return this.loginService.RefreshToken(refreshToken).pipe(
            // Este catchError SOLO atrapa errores propios del RefreshToken
            catchError(refreshError => {
              this.refreshTokenSubject.next(null);
              this.Security.GoLogin();
              return throwError(() => refreshError);
            }),

            // Si el refresh tuvo éxito, reintentamos la petición original
            switchMap(response => {
              // Verifica que response.token exista antes de guardar
              if (!response?.token) {
                this.Security.GoLogin();
                return throwError(() => new Error('Token inválido en refresh'));
              }

              StorageSecurity.saveItem('token', response.token);
              this.refreshTokenSubject.next(response.token);

              const retryRequest = req.clone({
                setHeaders: { Authorization: `Bearer ${response.token}` }
              });

              // Desencriptamos la respuesta del reintento y manejamos errores normales
              return next.handle(retryRequest).pipe(
                map(event => decryptResponse(event))
              );
            }),

            finalize(() => {
              this.isRefreshing = false;
            })
          );
        }

        // Manejo de otros errores (400, 500, etc.)
        if (skipError) {
          return throwError(() => err.error);
        }
        if (rawError) {
          return throwError(() => err);
        } else if (err.status == 400) {
          if (err.error?.payload) {
            const body = this.encryption.decrypt(err.error.payload);
            return throwError(() => body);
          }
          return throwError(() => err.error);
        }
        return throwError(() => new Error('Error en la solicitud HTTP', err.error));
      })
    );
  }
}
