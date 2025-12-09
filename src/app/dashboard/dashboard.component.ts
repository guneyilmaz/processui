import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MenuService } from '../services/menu.service';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { User } from '../models/auth.model';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, SidebarComponent],
  template: `
    <!-- Sidebar -->
    <app-sidebar></app-sidebar>
    
    <!-- Main Content -->
    <div class="main-content">
      <div class="dashboard-container">
        <header class="dashboard-header">
          <div class="header-content">
            <div class="page-title">
              <h1>📊 Dashboard</h1>
              <p>Sistem ana sayfası ve genel bakış</p>
            </div>
            <div class="user-info">
              <div class="user-details" *ngIf="currentUser">
                <span class="user-name">{{ currentUser.firstName }} {{ currentUser.lastName }}</span>
                <span class="user-email">{{ currentUser.email }}</span>
              </div>
            </div>
          </div>
        </header>

        <main class="dashboard-main">
          <div class="welcome-section">
            <h1>Hoş Geldiniz! 👋</h1>
            <p>Process Module Dashboard'a başarıyla giriş yaptınız.</p>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon" style="background: #667eea;">
                <i class="fa fa-users"></i>
              </div>
              <div class="stat-info">
                <h3>Kullanıcı Profili</h3>
                <p>{{ currentUser?.email || 'Yükleniyor...' }}</p>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-icon" style="background: #f093fb;">
                <i class="fa fa-shield-alt"></i>
              </div>
              <div class="stat-info">
                <h3>Token Durumu</h3>
                <p>Aktif</p>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-icon" style="background: #4facfe;">
                <i class="fa fa-chart-line"></i>
              </div>
              <div class="stat-info">
                <h3>Sistem Durumu</h3>
                <p>Çevrimiçi</p>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-icon" style="background: #43e97b;">
                <i class="fa fa-tasks"></i>
              </div>
              <div class="stat-info">
                <h3>Menü Durumu</h3>
                <p>{{ menuCount }} menü yüklendi</p>
              </div>
            </div>
          </div>

          <div class="info-section">
            <h2>🎯 Sonraki Adımlar</h2>
            <ul>
              <li>✅ Backend API'ye başarıyla bağlandınız</li>
              <li>✅ JWT Token ile kimlik doğrulaması yapıldı</li>
              <li>✅ Dinamik menü sistemi yüklendi</li>
              <li>✅ Tüm API isteklerine otomatik token ekleniyor</li>
              <li>📝 Yeni modüller ve sayfalar ekleyebilirsiniz</li>
            </ul>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .main-content {
      margin-left: 280px;
      min-height: 100vh;
      background: #f8f9fa;
      transition: margin-left 0.3s ease;
    }

    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
      }
    }

    .dashboard-container {
      min-height: 100vh;
    }

    .dashboard-header {
      background: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      padding: 25px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .page-title h1 {
      margin: 0 0 5px 0;
      color: #333;
      font-size: 28px;
      font-weight: 600;
    }

    .page-title p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .user-details {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .user-name {
      font-weight: 600;
      color: #333;
    }

    .user-email {
      font-size: 13px;
      color: #666;
    }

    .dashboard-main {
      padding: 30px;
    }

    .welcome-section {
      background: white;
      padding: 40px;
      border-radius: 16px;
      margin-bottom: 30px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }

    .welcome-section h1 {
      margin: 0 0 10px 0;
      color: #333;
      font-size: 2.5em;
    }

    .welcome-section p {
      margin: 0;
      color: #666;
      font-size: 1.1em;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      background: white;
      padding: 25px;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 20px;
      transition: transform 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-5px);
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 24px;
    }

    .stat-info h3 {
      margin: 0 0 5px 0;
      color: #333;
      font-size: 16px;
    }

    .stat-info p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .info-section {
      background: white;
      padding: 30px;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }

    .info-section h2 {
      margin: 0 0 20px 0;
      color: #333;
    }

    .info-section ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .info-section li {
      padding: 12px 0;
      color: #666;
      font-size: 16px;
      border-bottom: 1px solid #eee;
    }

    .info-section li:last-child {
      border-bottom: none;
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 20px;
        padding: 20px;
      }

      .user-info {
        width: 100%;
        justify-content: space-between;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .welcome-section h1 {
        font-size: 2em;
      }

      .dashboard-main {
        padding: 20px;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  menuCount = 0;

  constructor(
    private authService: AuthService,
    private menuService: MenuService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // Menü sayısını takip et
    this.menuService.menus$.subscribe(menus => {
      this.menuCount = menus.length;
    });

    // Login olduktan sonra menüleri yükle
    if (this.authService.isAuthenticated()) {
      this.menuService.getMenus().subscribe({
        next: () => {
          console.log('✅ Dashboard menus loaded');
        },
        error: (error) => {
          console.error('❌ Dashboard menu loading error:', error);
        }
      });
    }
  }
}
