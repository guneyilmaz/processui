import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ConfirmDialogService, ConfirmDialogData } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialogs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngFor="let dialog of dialogs; trackBy: trackByDialogId">
      <div class="confirm-overlay" (click)="onCancel(dialog.id)">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <div class="confirm-header">
            <div class="confirm-icon" [class]="'icon-' + dialog.type">
              <i class="fas" 
                 [class.fa-exclamation-triangle]="dialog.type === 'warning'"
                 [class.fa-trash-alt]="dialog.type === 'danger'"
                 [class.fa-info-circle]="dialog.type === 'info'">
              </i>
            </div>
            <h3 class="confirm-title">{{ dialog.title }}</h3>
          </div>
          
          <div class="confirm-body">
            <p class="confirm-message">{{ dialog.message }}</p>
          </div>
          
          <div class="confirm-footer">
            <button 
              class="btn btn-secondary" 
              (click)="onCancel(dialog.id)"
            >
              {{ dialog.cancelText }}
            </button>
            <button 
              class="btn" 
              [class]="'btn-' + dialog.type"
              (click)="onConfirm(dialog.id)"
            >
              {{ dialog.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99998;
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .confirm-dialog {
      background: white;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      max-width: 480px;
      width: 90%;
      max-height: 90vh;
      overflow: hidden;
      animation: slideUp 0.3s ease-out;
    }

    @keyframes slideUp {
      from {
        transform: translateY(30px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .confirm-header {
      padding: 24px 24px 0;
      text-align: center;
    }

    .confirm-icon {
      width: 64px;
      height: 64px;
      margin: 0 auto 16px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      color: white;
    }

    .confirm-icon.icon-warning {
      background: linear-gradient(135deg, #ffc107, #ff8f00);
    }

    .confirm-icon.icon-danger {
      background: linear-gradient(135deg, #dc3545, #c82333);
    }

    .confirm-icon.icon-info {
      background: linear-gradient(135deg, #17a2b8, #117a8b);
    }

    .confirm-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }

    .confirm-body {
      padding: 16px 24px;
    }

    .confirm-message {
      margin: 0;
      font-size: 14px;
      line-height: 1.5;
      color: #666;
      text-align: center;
    }

    .confirm-footer {
      padding: 0 24px 24px;
      display: flex;
      gap: 12px;
      justify-content: center;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
      min-width: 100px;
    }

    .btn-secondary {
      background: #f8f9fa;
      color: #6c757d;
      border: 1px solid #dee2e6;
    }

    .btn-secondary:hover {
      background: #e9ecef;
      color: #495057;
    }

    .btn-warning {
      background: #ffc107;
      color: #212529;
    }

    .btn-warning:hover {
      background: #e0a800;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .btn-danger:hover {
      background: #c82333;
    }

    .btn-info {
      background: #17a2b8;
      color: white;
    }

    .btn-info:hover {
      background: #117a8b;
    }

    /* Responsive */
    @media (max-width: 480px) {
      .confirm-dialog {
        width: 95%;
        margin: 20px;
      }

      .confirm-header {
        padding: 20px 20px 0;
      }

      .confirm-body {
        padding: 12px 20px;
      }

      .confirm-footer {
        padding: 0 20px 20px;
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }
    }
  `]
})
export class ConfirmDialogsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  dialogs: ConfirmDialogData[] = [];

  constructor(private confirmDialogService: ConfirmDialogService) {}

  ngOnInit(): void {
    this.confirmDialogService.dialogs
      .pipe(takeUntil(this.destroy$))
      .subscribe((dialogs: ConfirmDialogData[]) => {
        this.dialogs = dialogs;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onConfirm(id: string): void {
    this.confirmDialogService.respond(id, true);
  }

  onCancel(id: string): void {
    this.confirmDialogService.respond(id, false);
  }

  trackByDialogId(index: number, dialog: ConfirmDialogData): string {
    return dialog.id;
  }
}