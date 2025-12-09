import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgGridModule } from 'ag-grid-angular';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import { CompanyService } from '../../services/company.service';
import { Company, CompanyCreateRequest } from '../../models/company.model';
import { SidebarComponent } from '../../sidebar/sidebar.component';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SidebarComponent, AgGridModule],
  templateUrl: './companies.component.html',
  styleUrls: ['./companies.component.css']
})
export class CompaniesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private gridApi!: GridApi;
  
  companies: Company[] = [];
  isLoading = false;
  showModal = false;
  isEditMode = false;
  editingCompanyId: number | null = null;
  
  companyForm: FormGroup;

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
      headerName: 'Firma Adı',
      field: 'name',
      flex: 2,
      minWidth: 180,
      sortable: true,
      filter: true
    },
    {
      headerName: 'Vergi No',
      field: 'taxNumber',
      flex: 1.2,
      minWidth: 120,
      sortable: true,
      filter: true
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
      headerName: 'E-posta',
      field: 'email',
      flex: 1.5,
      minWidth: 150,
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
          this.deleteCompany(params.data);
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
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private confirmDialogService: ConfirmDialogService
  ) {
    this.companyForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      taxNumber: ['', [Validators.required, Validators.minLength(10)]],
      address: [''],
      phone: [''],
      email: ['', [Validators.email]],
      website: [''],
      isActive: [true]
    });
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

  ngOnInit(): void {
    // Test için örnek veri ekleyelim
    this.companies = [
      {
        id: 1,
        name: 'Test Firma Ltd.',
        taxNumber: '1234567890',
        address: 'Test Mah. Test Sok. No:1',
        phone: '0212 123 45 67',
        email: 'test@testfirma.com',
        website: 'https://www.testfirma.com',
        isActive: true
      },
      {
        id: 2,
        name: 'Örnek Şirketi',
        taxNumber: '0987654321',
        address: 'Örnek Cad. No:25',
        phone: '0216 987 65 43',
        email: 'info@orneksirekti.com',
        website: '',
        isActive: false
      }
    ];
    
    this.loadCompanies();
    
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
   * Firmaları yükle
   */
  loadCompanies(): void {
    this.companyService.getCompanies()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (companies) => {
          this.companies = companies;
        },
        error: (error) => {
          this.notificationService.error(
            'Yükleme Hatası',
            'Firmalar yüklenirken bir hata oluştu. Lütfen tekrar deneyin.'
          );
        }
      });
  }

  /**
   * Yeni firma ekleme modalını aç
   */
  openAddModal(): void {
    this.isEditMode = false;
    this.editingCompanyId = null;
    this.resetForm();
    this.showModal = true;
  }

  /**
   * Firma düzenleme modalını aç
   */
  openEditModal(company: Company): void {
    this.isEditMode = true;
    this.editingCompanyId = company.id;
    
    this.companyForm.patchValue({
      name: company.name,
      taxNumber: company.taxNumber,
      address: company.address,
      phone: company.phone,
      email: company.email,
      website: company.website,
      isActive: company.isActive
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
    this.companyForm.reset({
      isActive: true
    });
  }

  /**
   * Firma kaydet (Ekle/Güncelle)
   */
  saveCompany(): void {
    debugger;
    if (this.companyForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    const formValue = this.companyForm.value;
    const companyData: CompanyCreateRequest = {
      name: formValue.name,
      taxNumber: formValue.taxNumber,
      address: formValue.address || '',
      phone: formValue.phone || '',
      email: formValue.email || '',
      website: formValue.website || '',
      isActive: formValue.isActive
    };

    if (this.isEditMode && this.editingCompanyId) {
      // Güncelleme
      this.companyService.updateCompany(this.editingCompanyId, companyData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success(
              'Başarılı!',
              'Firma başarıyla güncellendi.'
            );
            this.closeModal();
          },
          error: (error) => {
            this.notificationService.error(
              'Güncelleme Hatası',
              'Firma güncellenirken bir hata oluştu. Lütfen tekrar deneyin.'
            );
          }
        });
    } else {
      // Yeni ekleme
      this.companyService.createCompany(companyData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success(
              'Başarılı!',
              'Firma başarıyla eklendi.'
            );
            this.closeModal();
          },
          error: (error) => {
            this.notificationService.error(
              'Ekleme Hatası',
              'Firma eklenirken bir hata oluştu. Lütfen tekrar deneyin.'
            );
          }
        });
    }
  }

  /**
   * Firma sil
   */
  deleteCompany(company: Company): void {
    this.confirmDialogService.confirm(
      'Firma Sil',
      `"${company.name}" firmasını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
      {
        confirmText: 'Sil',
        cancelText: 'İptal',
        type: 'danger'
      }
    ).subscribe(confirmed => {
      if (confirmed) {
        this.companyService.deleteCompany(company.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.notificationService.success(
                'Başarılı!',
                'Firma başarıyla silindi.'
              );
            },
            error: (error) => {
              this.notificationService.error(
                'Silme Hatası',
                'Firma silinirken bir hata oluştu. Lütfen tekrar deneyin.'
              );
            }
          });
      }
    });
  }

  /**
   * Form hatalarını göster
   */
  private markFormGroupTouched(): void {
    Object.keys(this.companyForm.controls).forEach(key => {
      const control = this.companyForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Form field hata kontrolü
   */
  hasError(fieldName: string): boolean {
    const field = this.companyForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  /**
   * Form field hata mesajı
   */
  getErrorMessage(fieldName: string): string {
    const field = this.companyForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} zorunludur`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} en az ${field.errors['minlength'].requiredLength} karakter olmalıdır`;
      }
      if (field.errors['email']) {
        return 'Geçerli bir e-posta adresi giriniz';
      }
    }
    return '';
  }

  /**
   * Field görünen adları
   */
  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'name': 'Firma Adı',
      'taxNumber': 'Vergi Numarası',
      'address': 'Adres',
      'phone': 'Telefon',
      'email': 'E-posta',
      'website': 'Web Sitesi'
    };
    return displayNames[fieldName] || fieldName;
  }

  /**
   * TrackBy function for performance
   */
  trackByCompanyId(index: number, company: Company): number {
    return company.id;
  }
}