import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  icon?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications$ = new BehaviorSubject<NotificationMessage[]>([]);
  
  public notifications = this.notifications$.asObservable();

  constructor() {}

  /**
   * Başarı mesajı göster
   */
  success(title: string, message?: string, duration: number = 4000): void {
    this.addNotification({
      type: 'success',
      title,
      message,
      duration,
      icon: 'fas fa-check-circle'
    });
  }

  /**
   * Hata mesajı göster
   */
  error(title: string, message?: string, duration: number = 6000): void {
    this.addNotification({
      type: 'error',
      title,
      message,
      duration,
      icon: 'fas fa-exclamation-circle'
    });
  }

  /**
   * Uyarı mesajı göster
   */
  warning(title: string, message?: string, duration: number = 5000): void {
    this.addNotification({
      type: 'warning',
      title,
      message,
      duration,
      icon: 'fas fa-exclamation-triangle'
    });
  }

  /**
   * Bilgi mesajı göster
   */
  info(title: string, message?: string, duration: number = 4000): void {
    this.addNotification({
      type: 'info',
      title,
      message,
      duration,
      icon: 'fas fa-info-circle'
    });
  }

  /**
   * Yeni bildirim ekle
   */
  private addNotification(notification: Omit<NotificationMessage, 'id'>): void {
    const id = this.generateId();
    const newNotification: NotificationMessage = {
      id,
      ...notification
    };

    const currentNotifications = this.notifications$.value;
    this.notifications$.next([...currentNotifications, newNotification]);

    // Belirtilen süre sonra bildirimi otomatik kaldır
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        this.removeNotification(id);
      }, newNotification.duration);
    }
  }

  /**
   * Bildirimi kaldır
   */
  removeNotification(id: string): void {
    const currentNotifications = this.notifications$.value;
    const filteredNotifications = currentNotifications.filter(n => n.id !== id);
    this.notifications$.next(filteredNotifications);
  }

  /**
   * Tüm bildirimleri temizle
   */
  clearAll(): void {
    this.notifications$.next([]);
  }

  /**
   * Benzersiz ID oluştur
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}