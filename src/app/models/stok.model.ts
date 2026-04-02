export interface Stok {
  id: number;
  stokKodu: string;
  stokAdi: string;
  birimi: string;
  birimFiyati: number;
  mevcutAdet: number;
  minimumStokAdedi?: number;
  aciklama?: string;
  isActive: boolean;
}

export interface CreateStokDto {
  stokKodu: string;
  stokAdi: string;
  birimi: string;
  birimFiyati: number;
  mevcutAdet: number;
  minimumStokAdedi?: number;
  aciklama?: string;
}

export interface UpdateStokDto {
  id: number;
  stokKodu: string;
  stokAdi: string;
  birimi: string;
  birimFiyati: number;
  mevcutAdet: number;
  minimumStokAdedi?: number;
  aciklama?: string;
  isActive: boolean;
}
