import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse, User } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private tokenKey = 'auth_token';
  private refreshTokenKey = 'refresh_token';
  private userKey = 'current_user';
  
  private currentUserSubject = new BehaviorSubject<User | null>(this.getCurrentUser());
  public currentUser$ = this.currentUserSubject.asObservable();
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  /**
   * Login işlemi
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    const url = `${this.apiUrl}/Auth/Login`;
    console.log('🔐 Login request URL:', url);
    console.log('📤 Login credentials:', { email: credentials.email, password: '***' });
    
    return this.http.post<LoginResponse>(url, credentials)
      .pipe(
        tap(response => {
          console.log('📥 Login response:', response);
          if (response.token) {
            this.setToken(response.token);
            if (response.refreshToken) {
              this.setRefreshToken(response.refreshToken);
            }
            if (response.user) {
              this.setUser(response.user);
              this.currentUserSubject.next(response.user);
            }
            this.isAuthenticatedSubject.next(true);
          }
        })
      );
  }

  /**
   * Logout işlemi
   */
  logout(): void {
    console.log('🚪 Logout işlemi başlatılıyor...');
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    
    console.log('✅ Kullanıcı çıkış yaptı, login sayfasına yönlendiriliyor...');
    this.router.navigate(['/login']);
  }

  /**
   * Token'ı localStorage'a kaydet
   */
  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  /**
   * Refresh token'ı localStorage'a kaydet
   */
  private setRefreshToken(token: string): void {
    localStorage.setItem(this.refreshTokenKey, token);
  }

  /**
   * Kullanıcı bilgisini localStorage'a kaydet
   */
  private setUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * Token'ı localStorage'dan al
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Refresh token'ı localStorage'dan al
   */
  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  /**
   * Kullanıcı bilgisini localStorage'dan al
   */
  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(this.userKey);
    return userJson ? JSON.parse(userJson) : null;
  }

  /**
   * Token var mı kontrolü
   */
  hasToken(): boolean {
    return !!this.getToken();
  }

  /**
   * Kullanıcı giriş yapmış mı kontrolü
   */
  isAuthenticated(): boolean {
    return this.hasToken();
  }

  /**
   * Token'ı refresh et (opsiyonel)
   */
  refreshToken(): Observable<LoginResponse> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<LoginResponse>(`${this.apiUrl}/Auth/RefreshToken`, { refreshToken })
      .pipe(
        tap(response => {
          if (response.token) {
            this.setToken(response.token);
            if (response.refreshToken) {
              this.setRefreshToken(response.refreshToken);
            }
          }
        })
      );
  }
}
