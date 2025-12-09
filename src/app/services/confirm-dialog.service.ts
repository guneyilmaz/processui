import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ConfirmDialogData {
  id: string;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export interface ConfirmDialogResult {
  id: string;
  confirmed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmDialogService {
  private dialogs$ = new BehaviorSubject<ConfirmDialogData[]>([]);
  private results$ = new BehaviorSubject<ConfirmDialogResult[]>([]);
  
  public dialogs = this.dialogs$.asObservable();
  public results = this.results$.asObservable();

  constructor() {}

  /**
   * Onay dialog'ı göster
   */
  confirm(
    title: string, 
    message: string, 
    options?: {
      confirmText?: string;
      cancelText?: string;
      type?: 'danger' | 'warning' | 'info';
    }
  ): Observable<boolean> {
    const id = this.generateId();
    
    const dialogData: ConfirmDialogData = {
      id,
      title,
      message,
      confirmText: options?.confirmText || 'Evet',
      cancelText: options?.cancelText || 'İptal',
      type: options?.type || 'warning'
    };

    // Dialog'ı ekle
    const currentDialogs = this.dialogs$.value;
    this.dialogs$.next([...currentDialogs, dialogData]);

    // Sonucu dinle
    return new Observable<boolean>(observer => {
      const subscription = this.results.subscribe(results => {
        const result = results.find(r => r.id === id);
        if (result) {
          observer.next(result.confirmed);
          observer.complete();
          subscription.unsubscribe();
          
          // Sonucu ve dialog'ı temizle
          this.removeResult(id);
          this.removeDialog(id);
        }
      });
    });
  }

  /**
   * Dialog'a yanıt ver
   */
  respond(id: string, confirmed: boolean): void {
    const currentResults = this.results$.value;
    this.results$.next([...currentResults, { id, confirmed }]);
  }

  /**
   * Dialog'ı kaldır
   */
  removeDialog(id: string): void {
    const currentDialogs = this.dialogs$.value;
    const filteredDialogs = currentDialogs.filter(d => d.id !== id);
    this.dialogs$.next(filteredDialogs);
  }

  /**
   * Sonucu kaldır
   */
  private removeResult(id: string): void {
    const currentResults = this.results$.value;
    const filteredResults = currentResults.filter(r => r.id !== id);
    this.results$.next(filteredResults);
  }

  /**
   * Benzersiz ID oluştur
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}