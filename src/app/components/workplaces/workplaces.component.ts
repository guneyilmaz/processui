import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgGridModule } from 'ag-grid-angular';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { CompanyService } from '../../services/company.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { Company, Workplace, WorkplaceCreateRequest } from '../../models/company.model';
import { SidebarComponent } from '../../sidebar/sidebar.component';

@Component({
  selector: 'app-workplaces',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SidebarComponent, AgGridModule],
  templateUrl: './workplaces.component.html',
  styleUrls: ['./workplaces.component.css']
})
export class WorkplacesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private gridApi!: GridApi;
  
  workplaces: Workplace[] = [];
  companies: Company[] = [];
  isLoading = false;
  showModal = false;
  isEditMode = false;
  editingWorkplaceId: number | null = null;
  
  workplaceForm: FormGroup;

  // AG-Grid column definitions
  columnDefs: ColDef[] = [
    {
      headerName: 'ID',
      field: 'id',
      flex: 0.5,
      minWidth: 70,
      sortable: true,
      filter: true
    },
    {
      headerName: 'İşyeri Adı',
      field: 'name',
      flex: 2,
      minWidth: 180,
      sortable: true,
      filter: true,
      cellRenderer: (params: any) => {
        const workplace = params.data;
        let html = `<div class="workplace-cell">
          <strong>${workplace.name}</strong>`;
        if (workplace.description) {
          html += `<div class="workplace-description">${workplace.description}</div>`;
        }
        html += `</div>`;
        return html;
      }
    },
    {
      headerName: 'Firma',
      field: 'companyName',
      flex: 1.5,
      minWidth: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: any) => {
        return `<span class="company-badge">${params.value}</span>`;
      }
    },
    {
      headerName: 'Adres',
      field: 'address',
      flex: 1.5,
      minWidth: 150,
      sortable: true,
      filter: true,
      cellRenderer: (params: any) => params.value || '-'
    },
    {
      headerName: 'Telefon',
      field: 'phone',
      flex: 1,
      minWidth: 120,
      sortable: true,
      filter: true,
      cellRenderer: (params: any) => params.value || '-'
    },
    {
      headerName: 'Yönetici ID',
      field: 'managerId',
      flex: 0.8,
      minWidth: 100,
      sortable: true,
      filter: true,
      cellRenderer: (params: any) => params.value || '-'
    },
    {
      headerName: 'Durum',
      field: 'isActive',
      flex: 0.8,
      minWidth: 80,
      sortable: true,
      filter: true,
      cellRenderer: (params: any) => {
        const isActive = params.value;
        const statusClass = isActive ? 'active' : 'inactive';
        const statusText = isActive ? 'Aktif' : 'Pasif';
        return `<span class="status-badge ${statusClass}">${statusText}</span>`;
      }
    },
    {
      headerName: 'İşlemler',
      field: 'actions',
      flex: 0.8,
      minWidth: 100,
      sortable: false,
      filter: false,
      cellRenderer: (params: any) => {
        return `
          <div class="action-buttons">
            <button class="btn btn-sm btn-info edit-btn" title="Düzenle">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn btn-sm btn-danger delete-btn" title="Sil">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        `;
      },
      onCellClicked: (params: any) => {
        const target = params.event.target;
        if (target.closest('.edit-btn')) {
          this.openEditModal(params.data);
        } else if (target.closest('.delete-btn')) {
          this.deleteWorkplace(params.data);
        }
      }
    }
  ];

  // AG-Grid default settings
  defaultColDef: ColDef = {
    resizable: true,
    sortable: true,
    filter: true,
    floatingFilter: true
  };
  
  constructor(
    private companyService: CompanyService,
    private notificationService: NotificationService,
    private confirmDialogService: ConfirmDialogService,
    private fb: FormBuilder
  ) {
    this.workplaceForm = this.fb.group({
      companyId: ['', [Validators.required]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      address: [''],
      phone: [''],
      description: [''],
      managerId: [''],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    // Test için örnek veri ekleyelim
    this.workplaces = [
      {
        id: 1,
        name: 'Test İşyeri',
        companyId: 1,
        companyName: 'Test Firma',
        address: 'Test Adres',
        phone: '0212 123 45 67',
        description: 'Test açıklama',
        managerId: 1,
        isActive: true
      }
    ];
    
    this.loadData();
    
    // Loading state'i dinle
    this.companyService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.isLoading = loading;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * AG-Grid ready event
   */
  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
  }

  /**
   * AG-Grid first data rendered event
   */
  onFirstDataRendered(params: any): void {
    this.gridApi.sizeColumnsToFit();
  }

  /**
   * Verileri yükle
   */
  loadData(): void {
    // Önce firmaları yükle
    this.companyService.getCompanies()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (companies) => {
          this.companies = companies;
          // Sonra işyerlerini yükle
          this.loadWorkplaces();
        },
        error: (error) => {
          console.error('Firmalar yüklenirken hata:', error);
          this.notificationService.error('Hata', 'Firmalar yüklenirken bir hata oluştu!');
        }
      });
  }

  /**
   * İşyerlerini yükle
   */
  loadWorkplaces(): void {
    this.companyService.getWorkplaces()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (workplaces) => {
          // Company name'leri ekle
          this.workplaces = workplaces.map(workplace => ({
            ...workplace,
            companyName: this.getCompanyName(workplace.companyId)
          }));
        },
        error: (error) => {
          console.error('İşyerleri yüklenirken hata:', error);
          this.notificationService.error('Hata', 'İşyerleri yüklenirken bir hata oluştu!');
        }
      });
  }

  /**
   * Firma adını getir
   */
  getCompanyName(companyId: number): string {
    const company = this.companies.find(c => c.id === companyId);
    return company ? company.name : 'Bilinmeyen Firma';
  }

  /**
   * Yeni işyeri ekleme modalını aç
   */
  openAddModal(): void {
    this.isEditMode = false;
    this.editingWorkplaceId = null;
    this.resetForm();
    this.showModal = true;
  }

  /**
   * İşyeri düzenleme modalını aç
   */
  openEditModal(workplace: Workplace): void {
    this.isEditMode = true;
    this.editingWorkplaceId = workplace.id;
    
    this.workplaceForm.patchValue({
      companyId: workplace.companyId,
      name: workplace.name,
      address: workplace.address,
      phone: workplace.phone,
      description: workplace.description,
      managerId: workplace.managerId,
      isActive: workplace.isActive
    });
    
    this.showModal = true;
  }

  /**
   * Modalı kapat
   */
  closeModal(): void {
    this.showModal = false;
    this.resetForm();
  }

  /**
   * Formu sıfırla
   */
  resetForm(): void {
    this.workplaceForm.reset({
      isActive: true
    });
  }

  /**
   * İşyeri kaydet (Ekle/Güncelle)
   */
  saveWorkplace(): void {
    if (this.workplaceForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    const formValue = this.workplaceForm.value;
    const workplaceData: WorkplaceCreateRequest = {
      companyId: parseInt(formValue.companyId),
      name: formValue.name,
      address: formValue.address || '',
      phone: formValue.phone || '',
      description: formValue.description || '',
      managerId: formValue.managerId ? parseInt(formValue.managerId) : null,
      isActive: formValue.isActive
    };

    if (this.isEditMode && this.editingWorkplaceId) {
      // Güncelleme
      this.companyService.updateWorkplace(this.editingWorkplaceId, workplaceData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Başarılı', 'İşyeri başarıyla güncellendi!');
            this.closeModal();
          },
          error: (error) => {
            console.error('İşyeri güncellenirken hata:', error);
            this.notificationService.error('Hata', 'İşyeri güncellenirken bir hata oluştu!');
          }
        });
    } else {
      // Yeni ekleme
      this.companyService.createWorkplace(workplaceData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Başarılı', 'İşyeri başarıyla eklendi!');
            this.closeModal();
          },
          error: (error) => {
            console.error('İşyeri eklenirken hata:', error);
            this.notificationService.error('Hata', 'İşyeri eklenirken bir hata oluştu!');
          }
        });
    }
  }

  /**
   * İşyeri sil
   */
  deleteWorkplace(workplace: Workplace): void {
    this.confirmDialogService.confirm(
      'İşyeri Sil',
      `"${workplace.name}" işyerini silmek istediğinizden emin misiniz?`,
      {
        confirmText: 'Sil',
        cancelText: 'İptal',
        type: 'danger'
      }
    ).subscribe(confirmed => {
      if (confirmed) {
        this.companyService.deleteWorkplace(workplace.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.notificationService.success('Başarılı', 'İşyeri başarıyla silindi!');
            },
            error: (error) => {
              console.error('İşyeri silinirken hata:', error);
              this.notificationService.error('Hata', 'İşyeri silinirken bir hata oluştu!');
            }
          });
      }
    });
  }

  /**
   * Form hatalarını göster
   */
  private markFormGroupTouched(): void {
    Object.keys(this.workplaceForm.controls).forEach(key => {
      const control = this.workplaceForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Form field hata kontrolü
   */
  hasError(fieldName: string): boolean {
    const field = this.workplaceForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  /**
   * Form field hata mesajı
   */
  getErrorMessage(fieldName: string): string {
    const field = this.workplaceForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} zorunludur`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} en az ${field.errors['minlength'].requiredLength} karakter olmalıdır`;
      }
    }
    return '';
  }

  /**
   * Field görünen adları
   */
  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'companyId': 'Firma',
      'name': 'İşyeri Adı',
      'address': 'Adres',
      'phone': 'Telefon',
      'description': 'Açıklama',
      'managerId': 'Yönetici'
    };
    return displayNames[fieldName] || fieldName;
  }

  /**
   * TrackBy function for performance
   */
  trackByWorkplaceId(index: number, workplace: Workplace): number {
    return workplace.id;
  }

  trackByCompanyId(index: number, company: Company): number {
    return company.id;
  }
}