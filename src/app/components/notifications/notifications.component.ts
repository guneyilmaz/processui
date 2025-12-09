import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService, NotificationMessage } from '../../services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-container">
      <div 
        *ngFor="let notification of notifications; trackBy: trackByNotificationId"
        class="notification"
        [class.success]="notification.type === 'success'"
        [class.error]="notification.type === 'error'"
        [class.warning]="notification.type === 'warning'"
        [class.info]="notification.type === 'info'"
        [@slideInOut]
      >
        <div class="notification-content">
          <div class="notification-icon">
            <i [class]="notification.icon"></i>
          </div>
          <div class="notification-text">
            <div class="notification-title">{{ notification.title }}</div>
            <div class="notification-message" *ngIf="notification.message">
              {{ notification.message }}
            </div>
          </div>
          <button 
            class="notification-close"
            (click)="removeNotification(notification.id)"
            title="Kapat"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="notification-progress" *ngIf="notification.duration">
          <div class="progress-bar" [style.animation-duration.ms]="notification.duration"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 99999;
      pointer-events: none;
      max-width: 400px;
    }

    .notification {
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
      margin-bottom: 12px;
      overflow: hidden;
      pointer-events: all;
      transform: translateX(100%);
      opacity: 0;
      animation: slideIn 0.3s ease-out forwards;
      position: relative;
    }

    @keyframes slideIn {
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .notification.success {
      border-left: 4px solid #28a745;
    }

    .notification.error {
      border-left: 4px solid #dc3545;
    }

    .notification.warning {
      border-left: 4px solid #ffc107;
    }

    .notification.info {
      border-left: 4px solid #17a2b8;
    }

    .notification-content {
      display: flex;
      align-items: flex-start;
      padding: 16px 20px;
      gap: 12px;
    }

    .notification-icon {
      flex-shrink: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .notification.success .notification-icon {
      color: #28a745;
    }

    .notification.error .notification-icon {
      color: #dc3545;
    }

    .notification.warning .notification-icon {
      color: #ffc107;
    }

    .notification.info .notification-icon {
      color: #17a2b8;
    }

    .notification-text {
      flex: 1;
      min-width: 0;
    }

    .notification-title {
      font-weight: 600;
      font-size: 14px;
      color: #333;
      margin-bottom: 4px;
      line-height: 1.4;
    }

    .notification-message {
      font-size: 13px;
      color: #666;
      line-height: 1.4;
      word-wrap: break-word;
    }

    .notification-close {
      flex-shrink: 0;
      background: none;
      border: none;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-radius: 6px;
      transition: background-color 0.2s;
      color: #999;
      font-size: 12px;
    }

    .notification-close:hover {
      background-color: #f8f9fa;
      color: #666;
    }

    .notification-progress {
      height: 3px;
      background: #f8f9fa;
      overflow: hidden;
    }

    .progress-bar {
      height: 100%;
      background: linear-gradient(90deg, rgba(0,0,0,0.1), rgba(0,0,0,0.2));
      animation: progressBar linear forwards;
      transform-origin: left;
    }

    .notification.success .progress-bar {
      background: linear-gradient(90deg, #28a745, #20c997);
    }

    .notification.error .progress-bar {
      background: linear-gradient(90deg, #dc3545, #e74c3c);
    }

    .notification.warning .progress-bar {
      background: linear-gradient(90deg, #ffc107, #fd7e14);
    }

    .notification.info .progress-bar {
      background: linear-gradient(90deg, #17a2b8, #20c997);
    }

    @keyframes progressBar {
      from {
        transform: scaleX(1);
      }
      to {
        transform: scaleX(0);
      }
    }

    /* Responsive */
    @media (max-width: 480px) {
      .notification-container {
        left: 20px;
        right: 20px;
        max-width: none;
      }

      .notification-content {
        padding: 14px 16px;
      }

      .notification-title {
        font-size: 13px;
      }

      .notification-message {
        font-size: 12px;
      }
    }
  `]
})
export class NotificationsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  notifications: NotificationMessage[] = [];

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.notifications
      .pipe(takeUntil(this.destroy$))
      .subscribe((notifications: NotificationMessage[]) => {
        this.notifications = notifications;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  removeNotification(id: string): void {
    this.notificationService.removeNotification(id);
  }

  trackByNotificationId(index: number, notification: NotificationMessage): string {
    return notification.id;
  }
}