import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Menu } from '../models/menu.model';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private apiUrl = environment.apiUrl;
  private currentLanguage = 'tr'; // Varsayılan dil
  
  private menusSubject = new BehaviorSubject<Menu[]>([]);
  public menus$ = this.menusSubject.asObservable();
  
  private rawMenusSubject = new BehaviorSubject<Menu[]>([]); // Ham veri için
  public rawMenus$ = this.rawMenusSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  private languageSubject = new BehaviorSubject<string>('tr');
  public language$ = this.languageSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Menüleri backend'den çek
   */
  getMenus(language: string = this.currentLanguage): Observable<Menu[]> {
    const url = `${this.apiUrl}/Menus`;
    const token = localStorage.getItem('auth_token');
    console.log('📋 Menu request URL:', url);
    console.log('🌍 LanguageCode parameter:', language);
    console.log('🔑 Current token:', token ? 'Token exists' : 'No token found');
    console.log('🔑 Token value:', token);
    
    this.loadingSubject.next(true);
    
    return this.http.get<Menu[]>(url, {
      params: { languageCode: language }
    }).pipe(
      tap(menus => {
        console.log('📥 Menus response:', menus);
        this.rawMenusSubject.next([...menus]); // Ham veriyi kaydet
        const processedMenus = this.processMenus(menus);
        this.menusSubject.next(processedMenus);
        this.loadingSubject.next(false);
        this.currentLanguage = language;
        this.languageSubject.next(language);
      }),
      map(menus => this.processMenus(menus)),
      catchError(error => {
        console.error('❌ Menu API Error:', error);
        console.error('📊 Error Status:', error.status);
        console.error('📋 Error Message:', error.message);
        console.error('🔍 Error Details:', error.error);
        if (error.status === 401) {
          console.error('🔥 UNAUTHORIZED! Token might be missing or invalid');
          console.error('🔑 Token in storage:', localStorage.getItem('auth_token'));
        }
        this.loadingSubject.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Menüleri ağaç yapısına dönüştür
   */
  private processMenus(menus: Menu[]): Menu[] {
    console.log('🔄 Processing raw menus from API:', menus);
    
    if (!menus || menus.length === 0) {
      console.log('❌ No menus received');
      return [];
    }

    // Önce API'nin zaten ağaç yapısında mı döndüğünü kontrol et
    const hasChildrenInAPI = menus.some(menu => menu.children && menu.children.length > 0);
    console.log('🔍 API already returns tree structure?', hasChildrenInAPI);

    if (hasChildrenInAPI) {
      // API zaten ağaç yapısında dönüyorsa, sadece aktif olanları filtrele
      console.log('✅ Using API tree structure directly');
      const activeMenus = this.filterActiveMenusRecursive(menus);
      console.log('🌳 Active menu tree:', activeMenus);
      return activeMenus;
    } else {
      // API flat liste dönüyorsa, ağaç yapısı oluştur
      console.log('🔄 Building tree structure from flat list');
      const activeMenus = menus.filter(menu => menu.isActive);
      activeMenus.sort((a, b) => a.order - b.order);
      const menuTree = this.buildMenuTree(activeMenus);
      console.log('🌳 Built menu tree:', menuTree);
      return menuTree;
    }
  }

  /**
   * Ağaç yapısındaki menülerden aktif olanları filtrele (recursive)
   */
  private filterActiveMenusRecursive(menus: Menu[]): Menu[] {
    return menus
      .filter(menu => menu.isActive)
      .map(menu => ({
        ...menu,
        children: menu.children ? this.filterActiveMenusRecursive(menu.children) : []
      }))
      .sort((a, b) => a.order - b.order);
  }

  /**
   * Menü ağacını oluştur
   */
  private buildMenuTree(menus: Menu[]): Menu[] {
    const menuMap = new Map<number, Menu>();
    const rootMenus: Menu[] = [];

    console.log('🏗️ Building menu tree from:', menus);

    // Tüm menüleri map'e ekle ve children array'ini initialize et
    menus.forEach(menu => {
      // Children array'ini her zaman yeni oluştur
      const menuWithChildren = { ...menu, children: [] };
      menuMap.set(menu.id, menuWithChildren);
      console.log(`📝 Added menu to map: ${menu.title} (ID: ${menu.id}, ParentID: ${menu.parentId})`);
    });

    // Parent-child ilişkilerini kur
    menus.forEach(menu => {
      const currentMenu = menuMap.get(menu.id);
      if (!currentMenu) return;

      if (menu.parentId === null || menu.parentId === undefined) {
        // Root menu
        rootMenus.push(currentMenu);
        console.log(`🌳 Added root menu: ${menu.title}`);
      } else {
        // Child menu
        const parent = menuMap.get(menu.parentId);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(currentMenu);
          console.log(`👶 Added child menu: ${menu.title} to parent: ${parent.title}`);
          console.log(`📊 Parent ${parent.title} now has ${parent.children.length} children`);
        } else {
          console.warn(`⚠️ Parent not found for menu: ${menu.title} (ParentID: ${menu.parentId})`);
        }
      }
    });

    // Children'ları da order'a göre sırala
    rootMenus.forEach(menu => this.sortMenuChildren(menu));

    console.log('🎯 Final menu tree:', rootMenus);
    
    // Settings menüsünü özel olarak kontrol et
    const settingsMenu = rootMenus.find(m => m.key === 'settings');
    if (settingsMenu) {
      console.log('🔍 Settings menu final check:', settingsMenu);
      console.log('🔍 Settings children count:', settingsMenu.children?.length || 0);
      console.log('🔍 Settings children:', settingsMenu.children);
    }
    
    return rootMenus;
  }

  /**
   * Menü children'larını sırala (recursive)
   */
  private sortMenuChildren(menu: Menu): void {
    if (menu.children && menu.children.length > 0) {
      menu.children.sort((a, b) => a.order - b.order);
      menu.children.forEach(child => this.sortMenuChildren(child));
    }
  }

  /**
   * Mevcut menüleri getir
   */
  getCurrentMenus(): Menu[] {
    return this.menusSubject.value;
  }

  /**
   * Dil değiştir ve menüleri yeniden yükle
   */
  changeLanguage(language: string): void {
    this.getMenus(language).subscribe({
      next: () => {
        console.log('✅ Language changed to:', language);
      },
      error: (error) => {
        console.error('❌ Error changing language:', error);
      }
    });
  }

  /**
   * Mevcut dili getir
   */
  getCurrentLanguage(): string {
    return this.currentLanguage;
  }

  /**
   * Menü cache'ini temizle
   */
  clearMenus(): void {
    this.menusSubject.next([]);
  }
}