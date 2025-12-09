import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MenuService } from '../services/menu.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginData = {
    email: '',
    password: ''
  };
  
  showPassword = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private menuService: MenuService
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    
    // Email validation
    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = 'Lütfen tüm alanları doldurun.';
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.loginData.email)) {
      this.errorMessage = 'Geçerli bir e-posta adresi girin.';
      return;
    }

    this.isLoading = true;

    // Backend'e login isteği gönder
    this.authService.login({
      email: this.loginData.email,
      password: this.loginData.password
    }).subscribe({
      next: (response) => {
        console.log('✅ Login başarılı:', response);
        console.log('📝 Token:', response.token);
        console.log('👤 User:', response.user);
        this.isLoading = false;
        
        // Login başarılı olduktan sonra menüleri yükle
        this.menuService.getMenus('tr').subscribe({
          next: (menus) => {
            console.log('✅ Menus loaded after login:', menus);
            // Dashboard'a yönlendir
            this.router.navigate(['/dashboard']);
          },
          error: (menuError) => {
            console.error('⚠️ Menu loading error details:', menuError);
            console.error('📊 Menu error status:', menuError.status);
            console.error('🔍 Menu error message:', menuError.message);
            if (menuError.status === 404) {
              console.error('🔥 Backend endpoint not found! Check: http://localhost:5024/api/Menus/GetMenus');
            } else if (menuError.status === 0) {
              console.error('🔥 CORS or Network error! Backend might be down.');
            } else if (menuError.status === 401) {
              console.error('🔥 Unauthorized! Token might be invalid.');
            }
            // Menü yüklenememesi durumunda da dashboard'a git
            this.router.navigate(['/dashboard']);
          }
        });
      },
      error: (error) => {
        console.error('❌ Login hatası:', error);
        console.error('📊 Error status:', error.status);
        console.error('📋 Error details:', error.error);
        this.isLoading = false;
        
        if (error.status === 401) {
          this.errorMessage = 'Email veya şifre hatalı!';
        } else if (error.status === 0) {
          this.errorMessage = 'Sunucuya bağlanılamıyor. Backend çalıştığından emin olun (http://localhost:5024)';
        } else {
          this.errorMessage = error.error?.message || 'Giriş yapılırken bir hata oluştu!';
        }
      }
    });
  }

  onForgotPassword(): void {
    // Navigate to forgot password page
    console.log('Forgot password clicked');
  }
}

