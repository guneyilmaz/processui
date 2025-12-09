import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-security',
  imports: [CommonModule, SidebarComponent],
  template: `
    <app-sidebar></app-sidebar>
    <div class="main-content">
      <div class="page-container">
        <header class="page-header">
          <div class="header-content">
            <div class="page-title">
              <h1><i class="fa fa-shield-alt"></i> Güvenlik İşlemleri</h1>
              <p>Güvenlik ve yetkilendirme</p>
            </div>
          </div>
        </header>
        <main class="page-main">
          <div class="content-card">
            <h2>Güvenlik Ayarları</h2>
            <p>Bu sayfada güvenlik ve yetkilendirme işlemleri yapılacak...</p>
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

    .page-container {
      min-height: 100vh;
    }

    .page-header {
      background: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      padding: 25px 30px;
    }

    .page-title h1 {
      margin: 0 0 5px 0;
      color: #333;
      font-size: 28px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .page-title p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .page-main {
      padding: 30px;
    }

    .content-card {
      background: white;
      padding: 30px;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }

    .content-card h2 {
      margin: 0 0 15px 0;
      color: #333;
    }

    .content-card p {
      margin: 0;
      color: #666;
    }

    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
      }
    }
  `]
})
export class SecurityComponent {

}