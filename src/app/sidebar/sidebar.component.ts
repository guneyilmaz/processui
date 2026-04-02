import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { MenuService } from '../services/menu.service';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { ConfirmDialogService } from '../services/confirm-dialog.service';
import { Menu } from '../models/menu.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit, OnDestroy {
  menus: Menu[] = [];
  rawMenusForDebug: Menu[] = []; // Debug için
  loading = false;
  isCollapsed = false;
  currentUser: any = null;
  currentLanguage = 'tr';
  expandedMenus: Set<number> = new Set();
  
  private subscriptions = new Subscription();

  constructor(
    private menuService: MenuService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private confirmDialogService: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    // Kullanıcı bilgisini al
    this.subscriptions.add(
      this.authService.currentUser$.subscribe(user => {
        this.currentUser = user;
      })
    );

    // Loading durumunu takip et
    this.subscriptions.add(
      this.menuService.loading$.subscribe(loading => {
        this.loading = loading;
      })
    );

    // Menüleri takip et
    this.subscriptions.add(
      this.menuService.menus$.subscribe(menus => {
        this.menus = menus;
        console.log('🔍 Sidebar received menus:', menus);
        console.log('🔍 Settings menu children:', menus.find(m => m.key === 'settings')?.children);
        
        // Ayarlar menüsünü otomatik aç (alt menüleri görmek için)
        const settingsMenu = menus.find(m => m.key === 'settings');
        if (settingsMenu && this.hasChildren(settingsMenu)) {
          this.expandedMenus.add(settingsMenu.id);
          console.log('✅ Settings menu auto-expanded');
        }
      })
    );

    // Raw menüleri de takip et (debug için)
    this.subscriptions.add(
      this.menuService.rawMenus$.subscribe(rawMenus => {
        this.rawMenusForDebug = rawMenus;
        console.log('🔍 Sidebar received raw menus:', rawMenus);
      })
    );

    // Dil değişikliklerini takip et
    this.subscriptions.add(
      this.menuService.language$.subscribe(language => {
        this.currentLanguage = language;
      })
    );

    // Menüleri yükle
    this.loadMenus();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /**
   * Menüleri backend'den yükle
   */
  loadMenus(): void {
    this.menuService.getMenus(this.currentLanguage).subscribe({
      next: (menus) => {
        console.log('✅ Menus loaded successfully:', menus);
      },
      error: (error) => {
        console.error('❌ Error loading menus:', error);
      }
    });
  }

  /**
   * Dil değiştir
   */
  changeLanguage(language: string): void {
    if (language !== this.currentLanguage) {
      this.menuService.changeLanguage(language);
    }
  }

  /**
   * Sidebar'ı collapse/expand et
   */
  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  /**
   * Menü item'ının children'ı var mı kontrol et
   */
  hasChildren(menu: Menu): boolean {
    return menu.children && menu.children.length > 0;
  }

  /**
   * Menüyü genişlet/daralt
   */
  toggleMenu(menu: Menu, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (this.hasChildren(menu)) {
      if (this.expandedMenus.has(menu.id)) {
        this.expandedMenus.delete(menu.id);
      } else {
        this.expandedMenus.add(menu.id);
      }
    }
  }

  /**
   * Menü genişletilmiş mi kontrol et
   */
  isMenuExpanded(menu: Menu): boolean {
    return this.expandedMenus.has(menu.id);
  }

  /**
   * Parent menüye tıklandığında sadece genişletme/daraltma yap
   */
  onParentMenuClick(menu: Menu, event: Event): void {
    if (this.hasChildren(menu)) {
      event.preventDefault();
      this.toggleMenu(menu);
    }
  }

  /**
   * Logout işlemi
   */
  logout(): void {
    this.confirmDialogService.confirm(
      'Çıkış Yap',
      'Sistemden çıkış yapmak istediğinizden emin misiniz?',
      {
        confirmText: 'Çıkış Yap',
        cancelText: 'İptal',
        type: 'warning'
      }
    ).subscribe(confirmed => {
      if (confirmed) {
        this.authService.logout();
        this.notificationService.info(
          'Çıkış Yapıldı',
          'Başarıyla çıkış yaptınız. Güvenle görüşmek üzere!'
        );
      }
    });
  }
}