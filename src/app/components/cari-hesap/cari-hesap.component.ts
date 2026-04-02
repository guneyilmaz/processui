import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CariHesapService } from '../../services/cari-hesap.service';
import { CariHesap, CreateCariHesapDto, UpdateCariHesapDto } from '../../models/cari-hesap.model';
import { SidebarComponent } from '../../sidebar/sidebar.component';

@Component({
  selector: 'app-cari-hesap',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './cari-hesap.component.html',
  styleUrls: ['./cari-hesap.component.css']
})
export class CariHesapComponent implements OnInit {
  cariHesaplar: CariHesap[] = [];
  selectedCari: CariHesap | null = null;
  isEditMode = false;
  showForm = false;
  loading = false;
  errorMessage = '';
  isActive = true; // For edit mode

  formData: CreateCariHesapDto | UpdateCariHesapDto = {
    cariKodu: '',
    cariAdi: '',
    vergiNumarasi: '',
    vergiDairesi: '',
    adres: '',
    telefon: '',
    email: '',
    yetkiliKisi: ''
  };

  constructor(private cariHesapService: CariHesapService) {}

  ngOnInit(): void {
    this.loadCariHesaplar();
  }

  loadCariHesaplar(): void {
    this.loading = true;
    this.cariHesapService.getAll().subscribe({
      next: (data) => {
        this.cariHesaplar = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Cari hesaplar yüklenirken hata:', error);
        this.errorMessage = 'Cari hesaplar yüklenirken bir hata oluştu.';
        this.loading = false;
      }
    });
  }

  showAddForm(): void {
    this.isEditMode = false;
    this.showForm = true;
    this.resetForm();
  }

  showEditForm(cari: CariHesap): void {
    this.isEditMode = true;
    this.showForm = true;
    this.selectedCari = cari;
    this.formData = { ...cari };
    this.isActive = cari.isActive;
  }

  resetForm(): void {
    this.formData = {
      cariKodu: '',
      cariAdi: '',
      vergiNumarasi: '',
      vergiDairesi: '',
      adres: '',
      telefon: '',
      email: '',
      yetkiliKisi: ''
    };
    this.isActive = true;
    this.selectedCari = null;
    this.errorMessage = '';
  }

  saveCariHesap(): void {
    this.loading = true;
    this.errorMessage = '';

    if (this.isEditMode && this.selectedCari) {
      const updateDto: UpdateCariHesapDto = {
        ...(this.formData as UpdateCariHesapDto),
        isActive: this.isActive
      };
      this.cariHesapService.update(this.selectedCari.id, updateDto).subscribe({
        next: () => {
          this.loadCariHesaplar();
          this.closeForm();
        },
        error: (error) => {
          console.error('Cari hesap güncellenirken hata:', error);
          this.errorMessage = error.error?.message || 'Cari hesap güncellenirken bir hata oluştu.';
          this.loading = false;
        }
      });
    } else {
      const createDto = this.formData as CreateCariHesapDto;
      this.cariHesapService.create(createDto).subscribe({
        next: () => {
          this.loadCariHesaplar();
          this.closeForm();
        },
        error: (error) => {
          console.error('Cari hesap eklenirken hata:', error);
          this.errorMessage = error.error?.message || 'Cari hesap eklenirken bir hata oluştu.';
          this.loading = false;
        }
      });
    }
  }

  deleteCariHesap(cari: CariHesap): void {
    if (confirm(`${cari.cariAdi} cari hesabını silmek istediğinize emin misiniz?`)) {
      this.loading = true;
      this.cariHesapService.delete(cari.id).subscribe({
        next: () => {
          this.loadCariHesaplar();
        },
        error: (error) => {
          console.error('Cari hesap silinirken hata:', error);
          this.errorMessage = 'Cari hesap silinirken bir hata oluştu.';
          this.loading = false;
        }
      });
    }
  }

  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  getBakiyeClass(bakiye: number): string {
    if (bakiye > 0) return 'text-danger'; // Borç
    if (bakiye < 0) return 'text-success'; // Alacak
    return '';
  }

  getBakiyeText(bakiye: number): string {
    if (bakiye > 0) return `${bakiye.toFixed(2)} TL (Borç)`;
    if (bakiye < 0) return `${Math.abs(bakiye).toFixed(2)} TL (Alacak)`;
    return '0.00 TL';
  }
}
