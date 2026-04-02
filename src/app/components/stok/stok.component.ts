import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StokService } from '../../services/stok.service';
import { Stok, CreateStokDto, UpdateStokDto } from '../../models/stok.model';
import { SidebarComponent } from '../../sidebar/sidebar.component';

@Component({
  selector: 'app-stok',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './stok.component.html',
  styleUrls: ['./stok.component.css']
})
export class StokComponent implements OnInit {
  stoklar: Stok[] = [];
  selectedStok: Stok | null = null;
  isEditMode = false;
  showForm = false;
  loading = false;
  errorMessage = '';
  isActive = true; // For edit mode

  formData: CreateStokDto | UpdateStokDto = {
    stokKodu: '',
    stokAdi: '',
    birimi: 'Adet',
    birimFiyati: 0,
    mevcutAdet: 0,
    minimumStokAdedi: undefined,
    aciklama: ''
  };

  constructor(private stokService: StokService) {}

  ngOnInit(): void {
    this.loadStoklar();
  }

  loadStoklar(): void {
    this.loading = true;
    this.stokService.getAll().subscribe({
      next: (data) => {
        this.stoklar = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Stoklar yüklenirken hata:', error);
        this.errorMessage = 'Stoklar yüklenirken bir hata oluştu.';
        this.loading = false;
      }
    });
  }

  showAddForm(): void {
    this.isEditMode = false;
    this.showForm = true;
    this.resetForm();
  }

  showEditForm(stok: Stok): void {
    this.isEditMode = true;
    this.showForm = true;
    this.selectedStok = stok;
    this.formData = { ...stok };
    this.isActive = stok.isActive;
  }

  resetForm(): void {
    this.formData = {
      stokKodu: '',
      stokAdi: '',
      birimi: 'Adet',
      birimFiyati: 0,
      mevcutAdet: 0,
      minimumStokAdedi: undefined,
      aciklama: ''
    };
    this.isActive = true;
    this.selectedStok = null;
    this.errorMessage = '';
  }

  saveStok(): void {
    this.loading = true;
    this.errorMessage = '';

    if (this.isEditMode && this.selectedStok) {
      const updateDto: UpdateStokDto = {
        ...(this.formData as UpdateStokDto),
        isActive: this.isActive
      };
      this.stokService.update(this.selectedStok.id, updateDto).subscribe({
        next: () => {
          this.loadStoklar();
          this.closeForm();
        },
        error: (error) => {
          console.error('Stok güncellenirken hata:', error);
          this.errorMessage = error.error?.message || 'Stok güncellenirken bir hata oluştu.';
          this.loading = false;
        }
      });
    } else {
      const createDto = this.formData as CreateStokDto;
      this.stokService.create(createDto).subscribe({
        next: () => {
          this.loadStoklar();
          this.closeForm();
        },
        error: (error) => {
          console.error('Stok eklenirken hata:', error);
          this.errorMessage = error.error?.message || 'Stok eklenirken bir hata oluştu.';
          this.loading = false;
        }
      });
    }
  }

  deleteStok(stok: Stok): void {
    if (confirm(`${stok.stokAdi} stokunu silmek istediğinize emin misiniz?`)) {
      this.loading = true;
      this.stokService.delete(stok.id).subscribe({
        next: () => {
          this.loadStoklar();
        },
        error: (error) => {
          console.error('Stok silinirken hata:', error);
          this.errorMessage = 'Stok silinirken bir hata oluştu.';
          this.loading = false;
        }
      });
    }
  }

  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }
}
