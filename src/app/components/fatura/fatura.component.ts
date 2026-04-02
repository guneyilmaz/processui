import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FaturaService } from '../../services/fatura.service';
import { CariHesapService } from '../../services/cari-hesap.service';
import { StokService } from '../../services/stok.service';
import { Fatura, CreateFaturaDto, CreateFaturaKalemDto } from '../../models/fatura.model';
import { CariHesap } from '../../models/cari-hesap.model';
import { Stok } from '../../models/stok.model';
import { SidebarComponent } from '../../sidebar/sidebar.component';

@Component({
  selector: 'app-fatura',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './fatura.component.html',
  styleUrls: ['./fatura.component.css']
})
export class FaturaComponent implements OnInit {
  faturalar: Fatura[] = [];
  cariHesaplar: CariHesap[] = [];
  stoklar: Stok[] = [];
  
  selectedFatura: Fatura | null = null;
  showForm = false;
  showDetail = false;
  loading = false;
  errorMessage = '';

  formData: CreateFaturaDto = {
    faturaNo: '',
    faturaTarihi: new Date(),
    cariHesapId: 0,
    aciklama: '',
    faturaKalemleri: []
  };

  newKalem: CreateFaturaKalemDto = {
    stokId: 0,
    miktar: 1,
    birimFiyat: 0,
    kdvOrani: 20
  };

  constructor(
    private faturaService: FaturaService,
    private cariHesapService: CariHesapService,
    private stokService: StokService
  ) {}

  ngOnInit(): void {
    this.loadFaturalar();
    this.loadCariHesaplar();
    this.loadStoklar();
  }

  loadFaturalar(): void {
    this.loading = true;
    this.faturaService.getAll().subscribe({
      next: (data) => {
        this.faturalar = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Faturalar yüklenirken hata:', error);
        this.errorMessage = 'Faturalar yüklenirken bir hata oluştu.';
        this.loading = false;
      }
    });
  }

  loadCariHesaplar(): void {
    this.cariHesapService.getAll().subscribe({
      next: (data) => {
        this.cariHesaplar = data;
      },
      error: (error) => {
        console.error('Cari hesaplar yüklenirken hata:', error);
      }
    });
  }

  loadStoklar(): void {
    this.stokService.getAll().subscribe({
      next: (data) => {
        this.stoklar = data;
      },
      error: (error) => {
        console.error('Stoklar yüklenirken hata:', error);
      }
    });
  }

  showAddForm(): void {
    this.showForm = true;
    this.showDetail = false;
    this.generateFaturaNo();
    this.resetForm();
  }

  generateFaturaNo(): void {
    this.faturaService.generateNextFaturaNo().subscribe({
      next: (response) => {
        this.formData.faturaNo = response.faturaNo;
      },
      error: (error) => {
        console.error('Fatura no oluşturulurken hata:', error);
      }
    });
  }

  resetForm(): void {
    this.formData = {
      faturaNo: '',
      faturaTarihi: new Date(),
      cariHesapId: 0,
      aciklama: '',
      faturaKalemleri: []
    };
    this.resetNewKalem();
    this.errorMessage = '';
  }

  resetNewKalem(): void {
    this.newKalem = {
      stokId: 0,
      miktar: 1,
      birimFiyat: 0,
      kdvOrani: 20
    };
  }

  onStokSelect(): void {
    const selectedStok = this.stoklar.find(s => s.id === this.newKalem.stokId);
    if (selectedStok) {
      this.newKalem.birimFiyat = selectedStok.birimFiyati;
    }
  }

  addKalem(): void {
    if (this.newKalem.stokId === 0) {
      this.errorMessage = 'Lütfen stok seçiniz.';
      return;
    }
    if (this.newKalem.miktar <= 0) {
      this.errorMessage = 'Miktar 0\'dan büyük olmalıdır.';
      return;
    }

    this.formData.faturaKalemleri.push({ ...this.newKalem });
    this.resetNewKalem();
    this.errorMessage = '';
  }

  removeKalem(index: number): void {
    this.formData.faturaKalemleri.splice(index, 1);
  }

  getKalemStokAdi(stokId: number): string {
    return this.stoklar.find(s => s.id === stokId)?.stokAdi || '';
  }

  getKalemBirimi(stokId: number): string {
    return this.stoklar.find(s => s.id === stokId)?.birimi || '';
  }

  calculateKalemTotals(kalem: CreateFaturaKalemDto) {
    const araToplam = kalem.miktar * kalem.birimFiyat;
    const kdvTutari = araToplam * kalem.kdvOrani / 100;
    return {
      araToplam,
      kdvTutari,
      toplam: araToplam + kdvTutari
    };
  }

  getTotalAmounts() {
    let toplamTutar = 0;
    let kdvTutari = 0;

    for (const kalem of this.formData.faturaKalemleri) {
      const totals = this.calculateKalemTotals(kalem);
      toplamTutar += totals.araToplam;
      kdvTutari += totals.kdvTutari;
    }

    return {
      toplamTutar,
      kdvTutari,
      genelToplam: toplamTutar + kdvTutari
    };
  }

  saveFatura(): void {
    if (this.formData.cariHesapId === 0) {
      this.errorMessage = 'Lütfen cari hesap seçiniz.';
      return;
    }
    if (this.formData.faturaKalemleri.length === 0) {
      this.errorMessage = 'En az bir kalem eklenmelidir.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.faturaService.create(this.formData).subscribe({
      next: () => {
        this.loadFaturalar();
        this.closeForm();
      },
      error: (error) => {
        console.error('Fatura oluşturulurken hata:', error);
        this.errorMessage = error.error?.message || 'Fatura oluşturulurken bir hata oluştu.';
        this.loading = false;
      }
    });
  }

  viewFatura(fatura: Fatura): void {
    this.selectedFatura = fatura;
    this.showDetail = true;
    this.showForm = false;
  }

  deleteFatura(fatura: Fatura): void {
    if (confirm(`${fatura.faturaNo} numaralı faturayı silmek istediğinize emin misiniz?\n\nBu işlem stok ve cari hesap bakiyesini geri alacaktır.`)) {
      this.loading = true;
      this.faturaService.delete(fatura.id).subscribe({
        next: () => {
          this.loadFaturalar();
          this.loading = false;
        },
        error: (error) => {
          console.error('Fatura silinirken hata:', error);
          this.errorMessage = 'Fatura silinirken bir hata oluştu.';
          this.loading = false;
        }
      });
    }
  }

  downloadPdf(faturaId: number): void {
    this.faturaService.downloadPdf(faturaId).subscribe({
      next: (blob) => {
        // Blob'u indirilebilir dosya olarak kaydet
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Dosya adı için faturayı bul
        const fatura = this.faturalar.find(f => f.id === faturaId);
        const fileName = fatura 
          ? `Fatura_${fatura.faturaNo}_${new Date().toISOString().slice(0,10)}.pdf`
          : `Fatura_${faturaId}.pdf`;
        
        link.download = fileName;
        link.click();
        
        // Cleanup
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('PDF indirilirken hata:', error);
        this.errorMessage = 'PDF indirilirken bir hata oluştu.';
      }
    });
  }

  closeForm(): void {
    this.showForm = false;
    this.showDetail = false;
    this.resetForm();
  }
}
